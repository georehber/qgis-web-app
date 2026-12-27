import base64
import hashlib
import json
import time
from urllib.parse import quote

API = "https://api.github.com"
BLOB_LIMIT = 90 * 1024 * 1024
README = {"README.md", "LICENSE", ".gitignore", ".gitattributes"}


class Problem(Exception):
    def __init__(self, text, status=None):
        super().__init__(text)
        self.status = status


def blob_sha(data):
    return hashlib.sha1(b"blob %d\0" % len(data) + data, usedforsecurity=False).hexdigest()


def explain(status, message):
    if status == 0:
        return "GitHub'a ulaşılamadı. İnternet bağlantısını denetle."
    if status == 401:
        return "GitHub anahtarı geçersiz ya da süresi dolmuş. Hesabı yeniden bağla."
    if status in (403, 429) and "rate limit" in message.lower():
        return "GitHub çok sık istek yapıldığını bildirdi. Birkaç dakika sonra yeniden dene."
    if status == 403:
        return "GitHub anahtarının izni yetmiyor. Contents, Pages ve Administration izinleri yazma olmalı."
    if status >= 500:
        return "GitHub şu anda yanıt vermiyor. Biraz sonra yeniden dene."
    return f"GitHub isteği kabul etmedi ({status}): {message}"


class GitHub:
    def __init__(self, send, token, base=API):
        self.send = send
        self.token = token
        self.base = base

    def call(self, method, path, body=None, ok=()):
        headers = {"Authorization": "Bearer " + self.token, "Accept": "application/vnd.github+json",
                   "X-GitHub-Api-Version": "2026-03-10"}
        data = None
        if body is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(body).encode("utf-8")
        status, answer = self.send(method, self.base + path, headers, data)
        try:
            answer = json.loads(answer.decode("utf-8")) if answer else {}
        except ValueError:
            answer = {}
        if 200 <= status < 300 or status in ok:
            return status, answer
        message = str(answer.get("message", "")) if isinstance(answer, dict) else ""
        raise Problem(explain(status, message), status)

    def user(self):
        return self.call("GET", "/user")[1]["login"]

    def repo(self, owner, name):
        status, answer = self.call("GET", f"/repos/{owner}/{quote(name)}", ok=(404,))
        return None if status == 404 else answer

    def create(self, name, private, text):
        return self.call("POST", "/user/repos", {"name": name, "private": private, "description": text,
                                                 "auto_init": True, "has_issues": False, "has_wiki": False,
                                                 "has_projects": False})[1]

    def set_private(self, owner, name, private):
        self.call("PATCH", f"/repos/{owner}/{name}", {"private": private})

    def head(self, owner, name, branch):
        for _ in range(5):
            status, answer = self.call("GET", f"/repos/{owner}/{name}/git/ref/heads/{quote(branch)}", ok=(404, 409))
            if status == 200:
                return answer["object"]["sha"]
            if status == 409:
                break
            time.sleep(1)
        return None

    def files(self, owner, name, commit):
        tree = self.call("GET", f"/repos/{owner}/{name}/git/commits/{commit}")[1]["tree"]["sha"]
        answer = self.call("GET", f"/repos/{owner}/{name}/git/trees/{tree}?recursive=1")[1]
        if answer.get("truncated"):
            raise Problem("Depoda çok fazla dosya var.")
        return {x["path"]: x["sha"] for x in answer["tree"] if x["type"] == "blob"}

    def blob(self, owner, name, sha):
        answer = self.call("GET", f"/repos/{owner}/{name}/git/blobs/{sha}")[1]
        return base64.b64decode(answer["content"])

    def push(self, owner, name, branch, head, old, new, text, step=None):
        for path, data in new.items():
            if len(data) > BLOB_LIMIT:
                raise Problem(f"{path} çok büyük ({len(data) // 1048576} MB). Katmanın ayrıntısını azalt.")
        want = {path: blob_sha(data) for path, data in new.items()}
        if want == old:
            return head, 0
        known = set(old.values())
        todo = [p for p in new if want[p] not in known]
        for i, path in enumerate(todo):
            if step:
                step(i, len(todo))
            answer = self.call("POST", f"/repos/{owner}/{name}/git/blobs",
                               {"content": base64.b64encode(new[path]).decode("ascii"), "encoding": "base64"})[1]
            want[path] = answer["sha"]
        tree = self.call("POST", f"/repos/{owner}/{name}/git/trees", {"tree": [
            {"path": p, "mode": "100644", "type": "blob", "sha": s} for p, s in sorted(want.items())]})[1]["sha"]
        commit = self.call("POST", f"/repos/{owner}/{name}/git/commits",
                           {"message": text, "tree": tree, "parents": [head]})[1]["sha"]
        status, _ = self.call("PATCH", f"/repos/{owner}/{name}/git/refs/heads/{quote(branch)}",
                              {"sha": commit, "force": False}, ok=(409, 422))
        if status != 200:
            raise Problem("Depo bu sırada başka yerden değişti. Yeniden dene.")
        return commit, sum(1 for p in set(want) | set(old) if want.get(p) != old.get(p))

    def first_file(self, owner, name, path, data, text):
        answer = self.call("PUT", f"/repos/{owner}/{name}/contents/{quote(path)}",
                           {"message": text, "content": base64.b64encode(data).decode("ascii")})[1]
        return answer["commit"]["sha"]

    def pages(self, owner, name):
        status, answer = self.call("GET", f"/repos/{owner}/{name}/pages", ok=(404,))
        return None if status == 404 else answer

    def open_pages(self, owner, name, branch):
        found = self.pages(owner, name)
        source = {"branch": branch, "path": "/"}
        if found is None:
            status, _ = self.call("POST", f"/repos/{owner}/{name}/pages", {"source": source}, ok=(409,))
            found = self.pages(owner, name) or {}
        elif found.get("build_type") != "workflow" and found.get("source") != source:
            self.call("PUT", f"/repos/{owner}/{name}/pages", {"source": source})
        return found.get("html_url") or f"https://{owner.lower()}.github.io/{name}/"

    def close_pages(self, owner, name):
        self.call("DELETE", f"/repos/{owner}/{name}/pages", ok=(404,))

    def build(self, owner, name):
        status, answer = self.call("GET", f"/repos/{owner}/{name}/pages/builds/latest", ok=(404,))
        return {} if status == 404 else answer
