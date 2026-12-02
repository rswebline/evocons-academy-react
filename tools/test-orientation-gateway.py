#!/usr/bin/env python3
"""Exercise the standalone Academy gateway with a synthetic upstream and optional TEST."""
import argparse
from contextlib import contextmanager
import gzip
import http.client
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import itertools
import os
import re
import secrets
from pathlib import Path
import socket
import subprocess
import tempfile
import threading
import time

PUBLIC = "/api/academy/orientation/"
DIRECTUS = "/academy-orientation/public/"
JSON_HEADERS = {"Content-Type": "application/json"}
PAYLOAD = b'{"version_id":1,"history":[]}'


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


class Fixture(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *_):
        pass

    def do_GET(self):
        self.respond()

    def do_POST(self):
        self.respond()

    def respond(self):
        length = self.headers.get("Content-Length")
        if self.headers.get("Transfer-Encoding") == "chunked":
            chunks = []
            while size := int(self.rfile.readline().strip(), 16):
                chunks.append(self.rfile.read(size))
                self.rfile.read(2)
            self.rfile.readline()
            body = b"".join(chunks)
        else:
            body = self.rfile.read(int(length or "0"))
        self.server.requests.append((self.command, self.path, dict(self.headers.items()), body))
        status = {b'{"case":"redirect"}': 302, b'{"case":"error"}': 400,
                  b'{"case":"quota"}': 429}.get(body, 200)
        if body == b'{"case":"timeout"}':
            time.sleep(6)
        payload = b'{"data":{"mode":"published"}}' if status == 200 else b'{"error":"fixture"}'
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Set-Cookie", "fixture-cookie=discard")
            self.send_header("Refresh", "0; url=/items/quizzes")
            self.send_header("X-Accel-Redirect", "/items/quizzes")
            if status == 302:
                self.send_header("Location", "/items/quizzes")
            if status == 429:
                self.send_header("Retry-After", "17")
            self.end_headers()
            self.wfile.write(payload)
        except (BrokenPipeError, ConnectionResetError):
            pass


@contextmanager
def nginx_instance(nginx, text, port, gateway_key=None):
    with tempfile.TemporaryDirectory(prefix="academy-orientation-nginx-") as directory:
        prefix = Path(directory)
        conf = prefix / "nginx.conf"
        conf.write_text(text)
        if gateway_key is not None:
            if not re.fullmatch(r"[a-f0-9]{64}", gateway_key):
                raise ValueError("Credenziale gateway non valida.")
            auth = prefix / "gateway-auth"
            auth.mkdir(mode=0o700)
            with open(auth / "private.conf", "x", opener=lambda path, flags: os.open(path, flags, 0o600)) as stream:
                stream.write(f"proxy_set_header X-Academy-Orientation-Gateway-Key {gateway_key};\n")
        env = dict(os.environ)
        env.pop("ACADEMY_ORIENTATION_GATEWAY_SECRET", None)
        command = [nginx, "-p", directory + "/", "-c", str(conf), "-e", str(prefix / "startup.log")]
        subprocess.run([*command, "-t"], check=True, env=env)
        process = subprocess.Popen([*command, "-g", "daemon off;"], env=env)
        try:
            for _ in range(50):
                if process.poll() is not None:
                    raise RuntimeError("Il processo Nginx isolato si è arrestato durante l’avvio.")
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=.2):
                        break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError("Listener Nginx isolato non disponibile.")
            yield
        finally:
            process.terminate()
            try:
                process.wait(timeout=8)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


class Client:
    def __init__(self, port):
        self.port = port
        self.addresses = itertools.count(2)

    def call(self, method, path, body=None, headers=None, source=None, chunked=False):
        source = source or "127.0.1." + str(next(self.addresses))
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=9, source_address=(source, 0))
        try:
            conn.request(method, path, body=body, headers=headers or {}, encode_chunked=chunked)
            response = conn.getresponse()
            return response.status, dict(response.getheaders()), response.read()
        finally:
            conn.close()

    def raw(self, method, path, headers="", body=b"", protocol="HTTP/1.1"):
        source = "127.0.1." + str(next(self.addresses))
        with socket.create_connection(("127.0.0.1", self.port), timeout=9, source_address=(source, 0)) as conn:
            conn.sendall(f"{method} {path} {protocol}\r\nHost: localhost\r\nConnection: close\r\n{headers}\r\n".encode() + body)
            response = http.client.HTTPResponse(conn)
            response.begin()
            return response.status, dict(response.getheaders()), response.read()


def expect(response, status):
    assert response[0] == status, (response[0], status)
    return response[1], response[2]


def synthetic_suite(client, upstream):
    def no_forward(response, status, count):
        expect(response, status)
        assert len(upstream.requests) == count, "Richiesta rifiutata arrivata all’upstream"

    headers = {"Authorization": "Bearer synthetic", "Cookie": "fixture=discard",
               "Forwarded": "for=192.0.2.1", "X-Forwarded-For": "192.0.2.1",
               "X-Academy-Orientation-Gateway-Key": "caller-supplied"}
    for route, method in (("quiz", "GET"), ("next", "POST"), ("result", "POST")):
        body = PAYLOAD if method == "POST" else None
        received, result = expect(client.call(method, PUBLIC + route, body, headers | JSON_HEADERS), 200)
        assert b'"data"' in result and received["Cache-Control"] == "no-store"
        assert not {"location", "refresh", "set-cookie", "x-accel-redirect"} & {k.lower() for k in received}
        forwarded_method, path, forwarded_headers, data = upstream.requests[-1]
        assert (forwarded_method, path, data) == (method, DIRECTUS + route, body or b"")
        assert not {"authorization", "cookie", "forwarded", "x-forwarded-for", "x-academy-orientation-gateway-key"} & {k.lower() for k in forwarded_headers}
        if method == "POST":
            assert forwarded_headers["Content-Type"] == "application/json"

    count = len(upstream.requests)
    for path in ("/academy-orientation/quiz", "/items/quizzes", "/admin", "/api/academy/courses",
                 PUBLIC + "quiz?x=1", PUBLIC + "quiz?", PUBLIC + "quiz/", PUBLIC + "%71uiz",
                 PUBLIC + "Quiz", PUBLIC + "../orientation/quiz", PUBLIC + "/quiz",
                 "http://localhost" + PUBLIC + "quiz"):
        no_forward(client.raw("GET", path), 404, count)
    for method, route, allowed in (("HEAD", "quiz", "GET"), ("POST", "quiz", "GET"),
                                   ("GET", "next", "POST"), ("OPTIONS", "result", "POST")):
        received, _ = expect(client.call(method, PUBLIC + route), 405)
        assert received["Allow"] == allowed
    assert len(upstream.requests) == count
    no_forward(client.call("GET", PUBLIC + "quiz", b"x"), 400, count)
    no_forward(client.call("GET", PUBLIC + "quiz", headers={"Host": "example.invalid"}), 421, count)
    no_forward(client.raw("POST", PUBLIC + "next"), 411, count)
    no_forward(client.raw("POST", PUBLIC + "next", "Content-Type: application/json\r\n", PAYLOAD, "HTTP/1.0"), 411, count)
    no_forward(client.call("POST", PUBLIC + "next", PAYLOAD, JSON_HEADERS | {"Content-Encoding": "gzip"}), 415, count)

    at_limit = PAYLOAD.ljust(8192)
    over_limit = PAYLOAD.ljust(8193)
    expect(client.call("POST", PUBLIC + "next", at_limit, JSON_HEADERS), 200)
    assert upstream.requests[-1][-1] == at_limit
    expect(client.call("POST", PUBLIC + "result", [at_limit[:4000], at_limit[4000:]], JSON_HEADERS, chunked=True), 200)
    assert upstream.requests[-1][-1] == at_limit
    count = len(upstream.requests)
    no_forward(client.call("POST", PUBLIC + "next", over_limit, JSON_HEADERS), 413, count)
    no_forward(client.call("POST", PUBLIC + "result", [over_limit[:4000], over_limit[4000:8000], over_limit[8000:]],
                           JSON_HEADERS, chunked=True), 413, count)
    no_forward(client.raw("POST", PUBLIC + "next", "Transfer-Encoding: chunked\r\n", b"Z\r\n"), 400, count)

    for name, status in (("redirect", 502), ("error", 400), ("quota", 429), ("timeout", 504)):
        response, _ = expect(client.call("POST", PUBLIC + "result", ('{"case":"' + name + '"}').encode(), JSON_HEADERS), status)
        assert "Location" not in response
        if status == 429:
            assert response["Retry-After"] == "17"

    count = len(upstream.requests)
    for index in range(7):
        response = client.call("GET", PUBLIC + "quiz", headers={"X-Forwarded-For": f"192.0.2.{index}"}, source="127.0.0.90")
        headers, _ = expect(response, 200 if index < 5 else 429)
        if index >= 5:
            assert headers["Retry-After"] == "2"
    assert len(upstream.requests) == count + 5
    expect(client.call("GET", PUBLIC + "quiz", headers={"X-Forwarded-For": "192.0.2.1"}, source="127.0.0.91"), 200)
    print("Fixture Nginx: routing, metodi, URI grezzo, header, 8 KiB, framing, redirect, errori, timeout e quota per peer verificati.")


def recovery_suite(client, upstream):
    address = "127.0.0.90"
    for _ in range(5):
        expect(client.call("GET", PUBLIC + "quiz", source=address), 200)
    count = len(upstream.requests)
    headers, _ = expect(client.call("GET", PUBLIC + "quiz", source=address), 429)
    retry = int(headers["Retry-After"])
    assert retry == 2 and len(upstream.requests) == count
    expect(client.call("GET", PUBLIC + "quiz", source="127.0.0.91"), 200)
    time.sleep(retry + .15)
    expect(client.call("GET", PUBLIC + "quiz", source=address), 200)
    assert len(upstream.requests) == count + 2
    print("Recupero quota Nginx: HTTP 429 con Retry-After 2, secondo peer indipendente, primo peer riammesso dopo l’attesa.")


def published_suite(client):
    accepted = 0

    def send(method, route, body=None, headers=None, source=None, chunked=False):
        nonlocal accepted
        response = client.call(method, PUBLIC + route, body, headers, source, chunked)
        accepted += response[0] == 200
        return response

    _, output = expect(send("GET", "quiz"), 200)
    quiz = json.loads(output)["data"]
    assert quiz["mode"] == "published" and quiz["question"]["text"] == "Fixture 3.5a.04"
    q = quiz["question"]
    payload = json.dumps({"version_id": quiz["version_id"],
                          "history": [{"question_id": q["id"], "answer_ids": [q["answers"][0]["id"]]}]}).encode()
    _, next_body = expect(send("POST", "next", payload, JSON_HEADERS), 200)
    assert json.loads(next_body)["data"] == {"completed": True, "question": None}
    _, result = expect(send("POST", "result", payload, JSON_HEADERS), 200)
    data = json.loads(result)["data"]
    assert data["mode"] == "published" and [row["code"] for row in data["profiles"]] == ["LIT"]
    assert any(row["slug"] == "ai-per-il-lavoro" for row in data["recommendations"])
    print("E2E: quiz, next e result, punteggio e raccomandazioni sintetiche verificati.")

    exact = payload.ljust(8192)
    extra = payload.ljust(8193)
    expect(send("POST", "next", exact, JSON_HEADERS), 200)
    expect(send("POST", "next", [exact[:4096], exact[4096:]], JSON_HEADERS, chunked=True), 200)
    expect(send("POST", "next", extra, JSON_HEADERS), 413)
    expect(send("POST", "next", [extra[:4096], extra[4096:]], JSON_HEADERS, chunked=True), 413)
    expect(client.raw("POST", PUBLIC + "next"), 411)
    compressed = gzip.compress(extra)
    assert len(compressed) < 8192
    expect(send("POST", "next", compressed, JSON_HEADERS | {"Content-Encoding": "gzip"}), 415)
    expect(send("POST", "next", [compressed], JSON_HEADERS | {"Content-Encoding": "gzip"}, chunked=True), 415)
    expect(send("GET", "quiz?query=1"), 404)
    expect(client.call("GET", "/academy-orientation/quiz"), 404)
    expect(client.call("GET", "/items/quizzes"), 404)
    print("E2E: 8 KiB esatti accettati nei due framing, eccedenze respinte, gzip 415, POST senza framing 411.")

    source = "127.0.0.90"
    for index in range(6):
        headers, _ = expect(send("GET", "quiz", headers={"X-Forwarded-For": f"192.0.2.{index}"},
                                 source=source), 200 if index < 5 else 429)
        if index == 5:
            assert headers["Retry-After"] == "2"
    expect(send("GET", "quiz", source="127.0.0.91"), 200)
    assert accepted < 120
    while accepted < 120:
        expect(send("GET", "quiz"), 200)
    # Each remaining request has a new TCP source IP and is below its Nginx quota.
    headers, _ = expect(send("GET", "quiz"), 429)
    retry = int(headers["Retry-After"])
    assert 1 <= retry <= 60
    expect(send("GET", "quiz"), 429)
    print(f"Quote combinate: il gateway distingue i client, Directus supera la quota peer e applica il blocco globale dopo {accepted} successi via Nginx (Retry-After {retry}s).")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nginx", default="nginx")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--live-test", action="store_true", help="aggiunge il collaudo con flag spento su Academy TEST")
    mode.add_argument("--recovery-test", action="store_true", help="esegue solo la prova del recupero quota con fixture")
    mode.add_argument("--published-test", action="store_true", help="verifica la fixture già pubblicata in Academy TEST")
    args = parser.parse_args()
    if not __debug__:
        parser.error("Eseguire con le asserzioni Python abilitate.")
    conf = Path(__file__).resolve().parents[1] / "infrastructure/nginx/orientation-test/nginx.conf"
    text = conf.read_text()
    if args.published_test:
        key = os.environ.get("ACADEMY_ORIENTATION_GATEWAY_SECRET")
        if not key:
            parser.error("Credenziale privata del collaudo gateway assente.")
        with nginx_instance(args.nginx, text, 18056, gateway_key=key):
            published_suite(Client(18056))
        print("Istanza Nginx temporanea arrestata.")
        return
    port = free_port()
    with ThreadingHTTPServer(("127.0.0.1", 0), Fixture) as upstream:
        upstream.requests = []
        thread = threading.Thread(target=upstream.serve_forever, daemon=True)
        thread.start()
        stubbed = text.replace("server 127.0.0.1:8056;", f"server 127.0.0.1:{upstream.server_port};")
        stubbed = stubbed.replace("listen 127.0.0.1:18056;", f"listen 127.0.0.1:{port};")
        try:
            with nginx_instance(args.nginx, stubbed, port):
                if args.recovery_test:
                    recovery_suite(Client(port), upstream)
                else:
                    synthetic_suite(Client(port), upstream)
            if args.recovery_test:
                return
            key = secrets.token_hex(32)
            with nginx_instance(args.nginx, stubbed, port, gateway_key=key):
                client = Client(port)
                expect(client.call("GET", PUBLIC + "quiz", headers={
                    "X-Academy-Orientation-Gateway-Key": "caller-supplied",
                    "Authorization": "Bearer synthetic",
                    "Cookie": "fixture=discard"
                }), 200)
                received = {name.lower(): value for name, value in upstream.requests[-1][2].items()}
                if received.get("x-academy-orientation-gateway-key") != key:
                    raise AssertionError("Il gateway non ha sostituito la credenziale del client.")
                assert "authorization" not in received and "cookie" not in received
                print("Fixture Nginx: credenziale privata sostituisce un header contraffatto.")
        finally:
            upstream.shutdown()
            thread.join()
    if args.live_test:
        # Send only negative checks. If the public flag is unexpectedly active, stop before POST.
        with nginx_instance(args.nginx, text, 18056):
            client = Client(18056)
            direct = Client(8056)
            expect(direct.call("GET", "/server/ping"), 200)
            expect(direct.call("GET", DIRECTUS + "quiz"), 404)
            expect(client.call("GET", PUBLIC + "quiz"), 404)
            for route in ("next", "result"):
                expect(client.call("POST", PUBLIC + route, PAYLOAD, JSON_HEADERS), 404)
            expect(client.call("GET", "/academy-orientation/quiz"), 404)
            expect(client.call("GET", "/items/quizzes"), 404)
        print("Academy TEST: tre route chiuse a flag spento. Istanza Nginx temporanea arrestata.")


if __name__ == "__main__":
    main()
