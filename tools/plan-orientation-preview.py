#!/usr/bin/env python3
"""Render a review-only candidate from the exact live preview vhost."""
import argparse
import hashlib
import os
from pathlib import Path
import re
import shutil
import sys

LIVE = Path("/etc/nginx/sites-enabled/preview.academy.evocons.it")
EXPECTED = "4bd7ab61a660305b8f888a54701644eec1856590ffa75b2cdc6601edbbd00107"
INCLUDE_DIR = "/etc/nginx/academy-preview/orientation-3.5b.04"
MAP = b"map $request_uri $academy_preview_api_path {"
TLS = b"    include /etc/nginx/academy-preview/tls.conf;"


def render(original, expected=EXPECTED):
    if hashlib.sha256(original).hexdigest() != expected:
        raise ValueError("Configurazione preview cambiata. Riesaminare il diff operativo.")
    if original.count(MAP) != 1 or original.count(TLS) != 1 or INCLUDE_DIR.encode() in original:
        raise ValueError("Ancoraggi del virtual host non univoci.")
    # Copy the exact existing security headers for locations that declare additional headers.
    tls_server = original.split(TLS, 1)[1]
    server_prefix = tls_server.split(b"    location ", 1)[0]
    headers = re.findall(rb"^    (add_header [^\r\n]+;)[ \t]*$", server_prefix, re.M)
    if {line.split()[1] for line in headers} != {b"X-Robots-Tag", b"Content-Security-Policy"} or len(headers) != 2:
        raise ValueError("Header del server HTTPS diversi dalle evidenze attese.")
    if b'auth_basic "' not in server_prefix or b"auth_basic_user_file " not in server_prefix:
        raise ValueError("Basic Auth non ereditabile dal server HTTPS.")
    patch_http = f"include {INCLUDE_DIR}/http.conf;\n".encode()
    patch_tls = f"\n    include {INCLUDE_DIR}/server.conf;".encode()
    candidate = original.replace(MAP, patch_http + MAP, 1).replace(TLS, TLS + patch_tls, 1)
    if candidate.replace(patch_http, b"", 1).replace(patch_tls, b"", 1) != original:
        raise ValueError("Il candidato modifica direttive operative preesistenti.")
    return candidate, b"\n".join(headers) + b'\nadd_header Cache-Control "no-store" always;\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="directory privata nuova per il candidato e i frammenti")
    args = parser.parse_args()
    original = LIVE.read_bytes()
    candidate, headers = render(original)
    if args.out:
        args.out.mkdir(mode=0o700)
        directory = Path(__file__).resolve().parents[1] / "infrastructure/nginx/orientation-preview"
        with (args.out / "preview.conf").open("xb") as stream:
            stream.write(candidate)
        with (args.out / "headers.conf").open("xb") as stream:
            stream.write(headers)
        for name in ("http.conf", "server.conf", "proxy.conf", "post.conf"):
            shutil.copyfile(directory / name, args.out / name)
    print("Baseline preview verificata. Candidato con due soli include aggiunti.")
    print("SHA-256 candidato:", hashlib.sha256(candidate).hexdigest())
    print("Nessuna credenziale generata, configurazione installata o reload eseguito.")


if __name__ == "__main__":
    try:
        # Keep review artifacts private even if the caller has a permissive umask.
        os.umask(0o077)
        main()
    except (OSError, ValueError) as error:
        print(str(error) if isinstance(error, ValueError) else "Lettura o predisposizione del candidato non riuscita.",
              file=sys.stderr)
        sys.exit(2)
