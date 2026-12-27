import base64
import hashlib
import json
import mimetypes
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKENS = {"github_pat_deneme0123456789abcdef": "Kisi", "github_pat_izinsiz0123456789abc": "Izinsiz"}


def sha(kind, data):
    return hashlib.sha1(kind.encode() + b" %d\0" % len(data) + data).hexdigest()


class Fake:
    def __init__(self):
        self.repos, self.blobs, self.trees, self.commits = {}, {}, {}, {}
        self.log = []

    def put(self, data):
        key = sha("blob", data)
        self.blobs[key] = data
        return key

    def commit(self, repo, files, text, parent=None):
        tree = sha("tree", json.dumps(sorted(files.items())).encode())
        self.trees[tree] = dict(files)
        key = sha("commit", f"{tree}{parent}{text}{len(self.commits)}".encode())
        self.commits[key] = {"tree": tree, "parent": parent, "text": text}
        return key

    def handle(self, method, path, token, body):
        self.log.append((method, path))
        login = TOKENS.get(token)
        if not login:
            return 401, {"message": "Bad credentials"}
        path = path.split("?")[0]
        if path == "/user":
            return 200, {"login": login}
        if path == "/user/repos":
            if login == "Izinsiz":
                return 403, {"message": "Resource not accessible by personal access token"}
            name = body["name"]
            r = self.repos[(login, name)] = {"private": body["private"], "head": None, "pages": None}
            r["head"] = self.commit(r, {"README.md": self.put(b"# x")}, "Initial")
            return 201, self.show(login, name)
        m = re.fullmatch(r"/repos/([^/]+)/([^/]+)(/.*)?", path)
        owner, name, rest = m[1], m[2], m[3] or ""
        r = self.repos.get((owner, name))
        if r is None:
            return 404, {"message": "Not Found"}
        if not rest:
            if method == "PATCH":
                r["private"] = body["private"]
                if r["private"]:
                    r["pages"] = None
            return 200, self.show(owner, name)
        if rest == "/git/ref/heads/main":
            return (200, {"object": {"sha": r["head"]}}) if r["head"] else (409, {"message": "Git Repository is empty."})
        if rest == "/git/refs/heads/main":
            if self.commits[body["sha"]]["parent"] != r["head"]:
                return 422, {"message": "Update is not a fast forward"}
            r["head"] = body["sha"]
            return 200, {}
        if rest.startswith("/git/commits/"):
            return 200, {"tree": {"sha": self.commits[rest[13:]]["tree"]}}
        if rest == "/git/commits":
            c = {"tree": body["tree"], "parent": body["parents"][0], "text": body["message"]}
            key = sha("commit", json.dumps(c).encode() + str(len(self.commits)).encode())
            self.commits[key] = c
            return 201, {"sha": key}
        if rest.startswith("/git/trees/"):
            files = self.trees[rest[11:]]
            return 200, {"truncated": False, "tree": [{"path": p, "type": "blob", "sha": s} for p, s in files.items()]}
        if rest == "/git/trees":
            files = dict(self.trees[body["base_tree"]]) if "base_tree" in body else {}
            for x in body["tree"]:
                if "content" in x:
                    files[x["path"]] = self.put(x["content"].encode())
                elif x["sha"] is None:
                    del files[x["path"]]
                elif x["sha"] not in self.blobs:
                    return 422, {"message": "tree.sha is not a valid blob"}
                else:
                    files[x["path"]] = x["sha"]
            tree = sha("tree", json.dumps(sorted(files.items())).encode())
            self.trees[tree] = files
            return 201, {"sha": tree}
        if rest == "/git/blobs":
            return 201, {"sha": self.put(base64.b64decode(body["content"]))}
        if rest.startswith("/git/blobs/"):
            return 200, {"content": base64.encodebytes(self.blobs[rest[11:]]).decode(), "encoding": "base64"}
        if rest == "/pages":
            if method == "GET":
                return (200, r["pages"]) if r["pages"] else (404, {"message": "Not Found"})
            if method == "DELETE":
                r["pages"] = None
                return 204, None
            r["pages"] = {"html_url": f"http://127.0.0.1:8796/site/{owner}/{name}/", "source": body["source"],
                          "build_type": "legacy"}
            return 201, r["pages"]
        if rest == "/pages/builds/latest":
            return 200, {"status": "built", "commit": r["head"]}
        return 404, {"message": "Not Found"}

    def show(self, owner, name):
        r = self.repos[(owner, name)]
        return {"name": name, "owner": {"login": owner}, "private": r["private"], "default_branch": "main"}

    def files(self, owner, name):
        return self.trees[self.commits[self.repos[(owner, name)]["head"]]["tree"]]


class Web(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass

    def answer(self, code, data, kind="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def run(self):
        fake = self.server.fake
        n = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(n)) if n else None
        m = re.match(r"/site/([^/]+)/([^/]+)/([^?]*)", self.path)
        if m:
            r = fake.repos.get((m[1], m[2]))
            files = fake.files(m[1], m[2]) if r and r["pages"] else {}
            path = m[3] or "index.html"
            if path not in files:
                return self.answer(404, b"yok", "text/plain")
            kind = "text/javascript" if path.endswith((".js", ".mjs")) else mimetypes.guess_type(path)[0] or "text/plain"
            return self.answer(200, fake.blobs[files[path]], kind)
        code, out = fake.handle(self.command, self.path, self.headers.get("Authorization", "")[7:], body)
        self.answer(code, b"" if out is None else json.dumps(out).encode())

    do_GET = do_POST = do_PATCH = do_PUT = do_DELETE = run


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8796), Web)
    server.fake = Fake()
    print("HAZIR", flush=True)
    server.serve_forever()
