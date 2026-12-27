import io
import json
import os
import re
import tempfile
import time
import zipfile

from .names import safe_file

EXT = ".geoapp"
MAX_BYTES = 200 * 1024 * 1024
WIDGET_BYTES = 10 * 1024 * 1024


class Conflict(Exception):
    pass


def read_app(data):
    with zipfile.ZipFile(io.BytesIO(data) if isinstance(data, bytes) else data) as z:
        info = z.getinfo("app.json")
        if info.file_size > MAX_BYTES:
            raise ValueError("app.json")
        app = json.loads(z.read(info).decode("utf-8"))
    if not isinstance(app, dict) or not isinstance(app.get("sayfalar"), list) or not app["sayfalar"]:
        raise ValueError("app.json")
    return app


def list_apps(folder, known=()):
    out, seen = [], set()
    paths = [os.path.join(folder, n) for n in os.listdir(folder)] if folder and os.path.isdir(folder) else []
    for path in paths + list(known):
        mark = os.path.normcase(os.path.abspath(path))
        if mark in seen or not path.lower().endswith(EXT) or not os.path.isfile(path):
            continue
        seen.add(mark)
        name = os.path.basename(path)
        try:
            app = read_app(path)
            out.append({"dosya": name, "klasor": os.path.dirname(path), "yol": path, "id": app.get("id"),
                        "ad": str(app.get("ad") or name), "zaman": os.path.getmtime(path) * 1000})
        except (OSError, ValueError, KeyError, zipfile.BadZipFile):
            continue
    return sorted(out, key=lambda x: -x["zaman"])


def path_for(folder, name):
    name = safe_file(name[:-len(EXT)] if name.lower().endswith(EXT) else name)
    return os.path.join(folder, name + EXT)


def save_app(folder, name, data, force=False):
    app = read_app(data)
    path = path_for(folder, name)
    if os.path.exists(path) and not force:
        try:
            same = read_app(path).get("id") == app.get("id")
        except (OSError, ValueError, KeyError, zipfile.BadZipFile):
            same = False
        if not same:
            raise Conflict(os.path.basename(path))
    os.makedirs(folder, exist_ok=True)
    write_file(path, data)
    return os.path.basename(path)


def write_file(path, data):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path), suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
        for wait in (0.1, 0.3, 0):
            try:
                os.replace(tmp, path)
                return
            except PermissionError:
                if not wait:
                    raise
                time.sleep(wait)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def app_path(path):
    path = os.path.normpath(path)
    if not os.path.isabs(path) or not path.lower().endswith(EXT):
        raise ValueError("geoapp")
    return path


def read_known(path):
    try:
        with open(path, encoding="utf-8") as f:
            found = json.load(f)
    except (OSError, ValueError):
        return []
    return [x for x in found if isinstance(x, str) and os.path.isabs(x)] if isinstance(found, list) else []


def note_known(path, app, keep=True):
    same = os.path.normcase(app)
    out = [x for x in read_known(path) if os.path.normcase(x) != same]
    out = ([app] if keep else []) + out[:199]
    os.makedirs(os.path.dirname(path), exist_ok=True)
    write_file(path, json.dumps(out, ensure_ascii=False).encode("utf-8"))


def _hidden(entry):
    try:
        return entry.name.startswith((".", "$")) or bool(getattr(entry.stat(), "st_file_attributes", 0) & 2)
    except OSError:
        return True


def list_folders(folder):
    out = []
    with os.scandir(folder) as found:
        for x in found:
            try:
                if x.is_dir() and not _hidden(x):
                    out.append(x.name)
            except OSError:
                continue
    return sorted(out, key=str.casefold)


def make_folder(folder, name):
    path = os.path.join(folder, safe_file(name))
    os.makedirs(path, exist_ok=True)
    return path


def widget_path(folder, key):
    if not folder or not re.fullmatch(r"[a-z0-9]{3,40}", key):
        raise ValueError("widget")
    return os.path.join(folder, "w_" + key + ".json")


def list_widgets(folder):
    out = []
    if not folder or not os.path.isdir(folder):
        return out
    for name in sorted(os.listdir(folder)):
        if not re.fullmatch(r"w_[a-z0-9]{3,40}\.json", name):
            continue
        try:
            with open(os.path.join(folder, name), encoding="utf-8") as f:
                item = json.load(f)
        except (OSError, ValueError):
            continue
        if isinstance(item, dict):
            out.append(item)
    return out


def save_widget(folder, key, data):
    path = widget_path(folder, key)
    if len(data) > WIDGET_BYTES or not isinstance(json.loads(data.decode("utf-8")), dict):
        raise ValueError("widget")
    os.makedirs(folder, exist_ok=True)
    write_file(path, data)


def delete_widget(folder, key):
    path = widget_path(folder, key)
    if os.path.exists(path):
        os.unlink(path)


def retire_widget(folder, key):
    path = widget_path(folder, key)
    if os.path.exists(path):
        away = os.path.join(folder, "silinen")
        os.makedirs(away, exist_ok=True)
        os.replace(path, os.path.join(away, os.path.basename(path)))
