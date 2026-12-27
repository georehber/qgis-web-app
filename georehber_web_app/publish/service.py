import io
import json
import os
import re
import threading
import time
import zipfile
from datetime import datetime

from ..core import store
from . import account
from .github import API, README, GitHub, Problem, blob_sha

MARK = "web-uygulama.json"
BACKUP = "web-widget-yedek"
SHARED = "web-widget-paylasim"
BUILD_WAIT = 240
MAX_SITE = 900 * 1024 * 1024


def check_id(key):
    if not re.fullmatch(r"[a-z0-9]{2,40}", key or ""):
        raise Problem("Uygulama kimliği geçersiz.")
    return key


def check_repo(name):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,99}", name or "") or name.lower().endswith(".git"):
        raise Problem("Depo adında yalnızca İngilizce harf, rakam, nokta ve tire olabilir.")
    return name


def read_zip(data):
    out, total = {}, 0
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        for info in z.infolist():
            parts = info.filename.split("/")
            if info.is_dir() or "" in parts or "." in parts or ".." in parts or "\\" in info.filename:
                raise Problem("Yayın dosyaları okunamadı.")
            total += info.file_size
            if total > MAX_SITE:
                raise Problem("Site 900 MB'tan büyük. Katmanların ayrıntısını azalt.")
            out[info.filename] = z.read(info)
    if "index.html" not in out:
        raise Problem("Yayın dosyaları okunamadı.")
    return out


def mark(kind, key=""):
    return json.dumps({"bicim": 1, "tur": kind, "id": key}, separators=(",", ":")).encode("ascii")


class Publisher:
    def __init__(self, bridge, folder, widgets, say=str):
        self.say = say
        self.bridge = bridge
        self.folder = folder
        self.widgets = widgets
        self.base = API
        self.send = account.Sender(bridge)
        self.token = None
        self.login = ""
        self.kept = False
        self.busy = threading.Lock()
        self.state = {}
        self.stopped = False

    def close(self):
        self.stopped = True

    def _path(self, *names):
        if not self.folder:
            raise Problem("Eklentinin kayıt klasörü bulunamadı.")
        return os.path.join(self.folder, *names)

    def _read(self, name, default):
        try:
            with open(self._path(name), encoding="utf-8") as f:
                value = json.load(f)
            return value if isinstance(value, type(default)) else default
        except (OSError, ValueError, Problem):
            return default

    def _write(self, name, value):
        path = self._path(name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        store.write_file(path, json.dumps(value, ensure_ascii=False).encode("utf-8"))

    def _git(self):
        if self.token is None:
            self.token = self.bridge.ask(account.load_token)
            self.kept = bool(self.token)
        if not self.token:
            raise Problem("Önce GitHub hesabını bağla.")
        git = GitHub(self.send, self.token, self.base)
        if not self.login:
            self.login = git.user()
        return git

    def _step(self, text, part=0.0):
        self.state = {"yazi": self.say(text), "oran": round(part, 3)}

    def _run(self, work):
        if not self.busy.acquire(blocking=False):
            raise Problem("GitHub'a gönderim sürüyor, bitmesini bekle.")
        try:
            return work()
        finally:
            self.state = {}
            self.busy.release()

    def status(self, quick=False):
        known = self._read("hesap.json", {})
        out = {"bagli": False, "ad": known.get("ad", ""), "saklandi": False, "yedek": bool(known.get("yedek")),
               "paylasilan": known.get("paylasilan", {}), "hata": ""}
        if quick or self.token is None and not known:
            return out
        if self.token is None:
            self.token = self.bridge.ask(account.load_token)
            self.kept = bool(self.token)
        if not self.token:
            self.token = None
            return out
        try:
            self._git()
        except Problem as e:
            if e.status != 401:
                raise
            out["hata"] = self.say(str(e))
            return out
        return dict(out, bagli=True, ad=self.login, saklandi=self.kept)

    def connect(self, token):
        token = token.strip()
        if not re.fullmatch(r"[A-Za-z0-9_]{20,300}", token):
            raise Problem("Bu bir GitHub anahtarına benzemiyor. Anahtar github_pat_ ya da ghp_ ile başlar.")
        login = GitHub(self.send, token, self.base).user()
        self.token, self.login = token, login
        self.kept = self.bridge.ask(lambda: account.save_token(token))
        known = self._read("hesap.json", {})
        same = known.get("ad") == login
        self._write("hesap.json", {"ad": login, "yedek": bool(known.get("yedek")) and same,
                                   "paylasilan": known.get("paylasilan", {}) if same else {}})
        return self.status()

    def disconnect(self):
        self.bridge.ask(account.drop_token)
        self.token, self.login, self.kept = None, "", False
        path = self._path("hesap.json")
        if os.path.exists(path):
            os.unlink(path)

    def info(self, key):
        return self._read("yayin.json", {}).get(check_id(key))

    def _note(self, key, value):
        known = self._read("yayin.json", {})
        known[key] = value
        self._write("yayin.json", known)

    def _marker(self, git, owner, name, files):
        if MARK not in files:
            return None
        try:
            found = json.loads(git.blob(owner, name, files[MARK]).decode("utf-8"))
        except ValueError:
            return {}
        return found if isinstance(found, dict) else {}

    def _prepare(self, git, name, kind, key, private, text):
        owner = self.login
        want = json.loads(mark(kind, key))
        repo = git.repo(owner, name)
        if repo is None:
            self._step("Depo açılıyor", 0.02)
            repo = git.create(name, private, self.say(text))
            made = True
        else:
            made = False
            if repo["owner"]["login"].lower() != owner.lower():
                raise Problem(f"{name} adlı depo bu hesaba ait değil.")
        branch = repo.get("default_branch") or "main"
        head = git.head(owner, name, branch)
        if head is None:
            head = git.first_file(owner, name, MARK, mark(kind, key), "Başlangıç")
        files = git.files(owner, name, head)
        found = self._marker(git, owner, name, files)
        if found is None and not made and set(files) - README:
            raise Problem(f"{name} adlı depoda başka dosyalar var. Üzerine yazmamak için durduruldu, başka bir ad seç.")
        if found is not None and (found.get("tur"), found.get("id")) != (want["tur"], want["id"]):
            raise Problem(f"{name} adlı depo başka bir uygulamaya ait. Başka bir ad seç.")
        if bool(repo.get("private")) != private:
            if found is None:
                raise Problem(f"{name} adlı depo {'gizli' if repo.get('private') else 'herkese açık'}. "
                              "GitHub'da görünürlüğünü değiştir ya da başka bir ad seç.")
            git.set_private(owner, name, private)
        return owner, branch, head, files

    def publish(self, key, name, data):
        check_id(key)
        check_repo(name)
        return self._run(lambda: self._publish(key, name, read_zip(data)))

    def _publish(self, key, name, files):
        self._step("GitHub'a bağlanılıyor")
        git = self._git()
        files[MARK] = mark("site", key)
        owner, branch, head, old = self._prepare(git, name, "site", key, False, "QGIS web uygulaması")
        before = self.info(key)
        commit, changed = git.push(
            owner, name, branch, head, old, files, "Güncelleme" if before else "Yayın",
            lambda i, n: self._step(f"Dosyalar gönderiliyor ({i + 1}/{n})", 0.1 + 0.6 * i / n))
        self._step("GitHub Pages açılıyor", 0.72)
        url = git.open_pages(owner, name, branch)
        note = {"sahip": owner, "depo": name, "adres": url, "zaman": time.time() * 1000, "acik": True}
        self._note(key, note)
        ready = self._wait(git, owner, name, commit)
        return dict(note, degisen=changed, hazir=ready)

    def _wait(self, git, owner, name, commit):
        start = time.monotonic()
        while not self.stopped and time.monotonic() - start < BUILD_WAIT:
            last = git.build(owner, name)
            if last.get("commit") == commit:
                if last.get("status") == "built":
                    return True
                if last.get("status") == "errored":
                    why = (last.get("error") or {}).get("message") or ""
                    raise Problem("Dosyalar gitti ama GitHub Pages sayfayı açamadı. " + why)
            gone = time.monotonic() - start
            self._step("Sayfanın açılması bekleniyor", 0.75 + 0.24 * gone / BUILD_WAIT)
            time.sleep(3 if self.base == API else 0.05)
        return False

    def unpublish(self, key):
        return self._run(lambda: self._unpublish(key))

    def _unpublish(self, key):
        known = self.info(key)
        if not known:
            raise Problem("Bu uygulama bu bilgisayardan yayınlanmamış.")
        git = self._git()
        owner, name = known["sahip"], known["depo"]
        if owner.lower() != self.login.lower():
            raise Problem(f"Uygulama {owner} hesabında yayında. O hesabı bağla.")
        repo = git.repo(owner, name)
        if repo is not None:
            head = git.head(owner, name, repo.get("default_branch") or "main")
            found = self._marker(git, owner, name, git.files(owner, name, head)) if head else None
            if not found or found.get("id") != key:
                raise Problem(f"{name} adlı depo bu uygulamaya ait görünmüyor, değiştirilmedi.")
            git.close_pages(owner, name)
            if not repo.get("private"):
                git.set_private(owner, name, True)
        known["acik"] = False
        self._note(key, known)
        return known

    def draft(self, key, data=None):
        path = self._path("yayin", check_id(key) + store.EXT)
        if data is None:
            if not os.path.isfile(path):
                return None
            with open(path, "rb") as f:
                return f.read()
        store.read_app(data)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        store.write_file(path, data)
        return b"{}"

    def share(self, key, data):
        store.widget_path("x", key)
        if len(data) > store.WIDGET_BYTES or json.loads(data.decode("utf-8")).get("geowidget") != 1:
            raise Problem("Widget okunamadı.")
        return self._run(lambda: self._share(key, data))

    def _share(self, key, data):
        git = self._git()
        owner, branch, head, old = self._prepare(git, SHARED, "paylasim", "", False, "Paylaşılan harita widget'ları")
        path = key + ".geowidget"
        extra = {MARK: mark("paylasim"), path: data}
        self._merge(git, owner, SHARED, branch, head, old, {k: v for k, v in extra.items() if v is not None},
                    {path} if data is None else set(), "Widget paylaşımı")
        url = "" if data is None else f"https://raw.githubusercontent.com/{owner}/{SHARED}/{branch}/{path}"
        known = self._read("hesap.json", {})
        shared = known.setdefault("paylasilan", {})
        shared.pop(key, None)
        if url:
            shared[key] = url
        self._write("hesap.json", known)
        return {"adres": url}

    def unshare(self, key):
        store.widget_path("x", key)
        return self._run(lambda: self._share(key, None))

    def _merge(self, git, owner, name, branch, head, old, put, drop, text):
        changes = [{"path": p, "mode": "100644", "type": "blob", "content": d.decode("utf-8")}
                   for p, d in put.items() if old.get(p) != blob_sha(d)]
        changes += [{"path": p, "mode": "100644", "type": "blob", "sha": None} for p in drop if p in old]
        if not changes:
            return
        base = git.call("GET", f"/repos/{owner}/{name}/git/commits/{head}")[1]["tree"]["sha"]
        tree = git.call("POST", f"/repos/{owner}/{name}/git/trees", {"base_tree": base, "tree": changes})[1]["sha"]
        commit = git.call("POST", f"/repos/{owner}/{name}/git/commits",
                          {"message": text, "tree": tree, "parents": [head]})[1]["sha"]
        status, _ = git.call("PATCH", f"/repos/{owner}/{name}/git/refs/heads/{branch}",
                             {"sha": commit, "force": False}, ok=(409, 422))
        if status != 200:
            raise Problem("Depo bu sırada başka yerden değişti. Yeniden dene.")

    def backup_on(self, on):
        known = self._read("hesap.json", {})
        if not known:
            raise Problem("Önce GitHub hesabını bağla.")
        known["yedek"] = on
        self._write("hesap.json", known)
        return self.status()

    def sync(self, choice=None):
        return self._run(lambda: self._sync(choice or {}))

    def _sync(self, choice):
        if not self._read("hesap.json", {}).get("yedek"):
            raise Problem("GitHub yedeği kapalı.")
        self._step("Widget'lar yedekleniyor", 0.1)
        git = self._git()
        fresh = git.repo(self.login, BACKUP) is None
        owner, branch, head, old = self._prepare(git, BACKUP, "yedek", "", True, "Kendi widget'larımın yedeği")
        memo = self._read("yedek.json", {})
        base = {} if fresh or MARK not in old or memo.get("sahip") != owner else memo.get("sha", {})
        remote = {os.path.basename(p)[:-5]: s for p, s in old.items()
                  if re.fullmatch(r"widgetlar/[a-z0-9]{3,40}\.json", p)}
        local = {}
        for item in store.list_widgets(self.widgets):
            key = item.get("id")
            try:
                with open(store.widget_path(self.widgets, key), "rb") as f:
                    local[key] = f.read()
            except (OSError, ValueError, TypeError):
                continue
        put, drop, clash, done = {MARK: mark("yedek")}, set(), [], dict(base)
        got = gone = sent = 0
        for key in sorted(set(local) | set(remote) | set(base)):
            mine = blob_sha(local[key]) if key in local else None
            theirs, was = remote.get(key), base.get(key)
            if mine == theirs:
                if mine:
                    done[key] = mine
                else:
                    done.pop(key, None)
                continue
            side = choice.get(key)
            if side is None:
                side = "uzak" if mine == was else "yerel" if theirs == was else None
            if side is None:
                other = json.loads(git.blob(owner, BACKUP, theirs).decode("utf-8")) if theirs else {}
                here = json.loads(local[key].decode("utf-8")) if mine else {}
                clash.append({"id": key, "ad": here.get("ad") or other.get("ad") or key,
                              "yerel": bool(mine), "uzak": bool(theirs)})
                continue
            path = f"widgetlar/{key}.json"
            if side == "yerel":
                sent += 1
                if mine:
                    put[path], done[key] = local[key], mine
                else:
                    drop.add(path)
                    done.pop(key, None)
            elif theirs:
                store.save_widget(self.widgets, key, git.blob(owner, BACKUP, theirs))
                done[key] = theirs
                got += 1
            else:
                store.retire_widget(self.widgets, key)
                done.pop(key, None)
                gone += 1
        self._merge(git, owner, BACKUP, branch, head, old, put, drop,
                    "Widget yedeği " + datetime.now().strftime("%Y-%m-%d %H:%M"))
        self._write("yedek.json", {"sahip": owner, "sha": done})
        return {"giden": sent, "gelen": got, "silinen": gone, "catisma": clash, "depo": f"{owner}/{BACKUP}"}
