#!/usr/bin/env python3
"""Reproduce the reload handoff with an isolated Nginx master and synthetic HTTP upstream."""
import argparse
import base64
import hashlib
import os
from pathlib import Path
import runpy
import signal
import socket
import subprocess
import tempfile
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
CHALLENGE = 'Basic realm="Academy preview"'
INCLUDES = "/etc/nginx/academy-preview/orientation-3.5b.04/"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nginx", default="nginx")
    args = parser.parse_args()
    suite = runpy.run_path(str(ROOT / "tools/test-orientation-gateway.py"))
    activate = runpy.run_path(str(ROOT / "tools/activate-orientation-preview.py"))
    wait_ready = activate["wait_preview_ready"]
    anonymous = activate["anonymous_responses"]
    port = suite["free_port"]()
    with tempfile.TemporaryDirectory(prefix="academy-preview-readiness-") as work, \
            suite["ThreadingHTTPServer"](("127.0.0.1", 0), suite["Fixture"]) as upstream:
        upstream.requests = []
        server_thread = threading.Thread(target=upstream.serve_forever, daemon=True)
        server_thread.start()
        folder = Path(work)
        credentials = folder / "fixture.htpasswd"
        password = "synthetic-readiness"
        credentials.write_text("fixture:{SHA}" + base64.b64encode(hashlib.sha1(password.encode()).digest()).decode() + "\n")
        authorization = "Basic " + base64.b64encode(("fixture:" + password).encode()).decode()
        source = ROOT / "infrastructure/nginx/orientation-preview"
        fragments = {path.name: path.read_text() for path in source.glob("*.conf")}
        fragments["gateway-key.conf"] = "proxy_set_header X-Academy-Orientation-Gateway-Key synthetic-in-process;"
        fragments["headers.conf"] = 'add_header X-Robots-Tag "noindex, nofollow" always;'
        routes = fragments["server.conf"]
        for _ in range(3):
            for name, value in fragments.items():
                routes = routes.replace(f"include {INCLUDES}{name};", value)
        routes = routes.replace("http://127.0.0.1:8056/", f"http://127.0.0.1:{upstream.server_port}/")
        conf = folder / "nginx.conf"

        def config(enabled):
            return f"""
worker_processes 1;
pid nginx.pid;
error_log error.log warn;
events {{ worker_connections 128; }}
http {{
    access_log off;
    client_body_temp_path client-body;
    proxy_temp_path proxy-body;
    {fragments["http.conf"] if enabled else ""}
    server {{
        listen 127.0.0.1:{port};
        auth_basic "Academy preview";
        auth_basic_user_file {credentials};
        {routes if enabled else ""}
        location ^~ /api/ {{ return 404; }}
    }}
}}
"""

        class Probe:
            def __init__(self):
                self.client = suite["Client"](port)

            def call(self, method, uri, *, body=None, headers=None, authenticated=False):
                headers = dict(headers or {})
                if authenticated:
                    headers["Authorization"] = authorization
                status, received, content = self.client.call(method, uri, body=body, headers=headers)
                return status, {key.lower(): val for key, val in received.items()}, content

        conf.write_text(config(False))
        command = [args.nginx, "-p", work + "/", "-c", str(conf), "-e", str(folder / "startup.log")]
        subprocess.run([*command, "-t"], check=True)
        worker = subprocess.Popen([*command, "-g", "daemon off;"])
        paused = False
        try:
            for _ in range(50):
                if worker.poll() is not None:
                    raise RuntimeError("Master Nginx di prova arrestato.")
                try:
                    with socket.create_connection(("127.0.0.1", port), timeout=.2):
                        break
                except OSError:
                    time.sleep(.1)
            else:
                raise RuntimeError("Listener sintetico non pronto.")

            probe = Probe()
            pid = str(worker.pid).encode()
            wait_ready.__globals__["main_pid"] = lambda: pid
            workers = activate["nginx_workers"](pid)
            assert workers
            assert [response[0] for _, response in anonymous(probe)] == [404, 404, 404]
            conf.write_text(config(True))
            subprocess.run([*command, "-t"], check=True)
            # Delay only the temporary master, creating a reproducible handoff window.
            os.kill(worker.pid, signal.SIGSTOP)
            paused = True
            os.kill(worker.pid, signal.SIGHUP)
            assert [response[0] for _, response in anonymous(probe)] == [404, 404, 404]
            try:
                wait_ready(probe, CHALLENGE, pid, workers, timeout=0.1)
            except RuntimeError as error:
                assert "Reload non confermato" in str(error)
            else:
                raise AssertionError("Il 404 della baseline è stato accettato.")
            os.kill(worker.pid, signal.SIGCONT)
            paused = False
            wait_ready(probe, CHALLENGE, pid, workers)
            assert [(r[0], r[1].get("www-authenticate")) for _, r in anonymous(probe)] == [(401, CHALLENGE)] * 3
            assert not upstream.requests
            assert probe.call("GET", "/api/academy/orientation/quiz", authenticated=True)[0] == 200
            assert len(upstream.requests) == 1
            assert not any(key.lower() == "authorization" for key in upstream.requests[0][2])
            print("Riprodotto 404 dai worker precedenti. Dopo il reload: tre 401 Basic, richiesta autenticata inoltrata.")
        finally:
            if paused:
                os.kill(worker.pid, signal.SIGCONT)
            worker.terminate()
            try:
                worker.wait(timeout=8)
            except subprocess.TimeoutExpired:
                worker.kill()
                worker.wait()
            upstream.shutdown()
            server_thread.join()


if __name__ == "__main__":
    main()
