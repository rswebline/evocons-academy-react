#!/usr/bin/env python3
"""Activate only the approved preview gateway and synthetic Academy TEST 1.3."""
import argparse
import base64
import fcntl
import gzip
import hashlib
import http.client
from getpass import getpass
import importlib.util
import itertools
import json
import os
from pathlib import Path
import re
import secrets
import signal
import socket
import ssl
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
CANDIDATE_SHA = "e6b074984ba45dacb2dd3ff0b0fc1ec2502ee28ae0759ce5a40cabd52ef82da0"
LOADER_SHA = "b05ebc3969b5ebfe00f98d94efe9096351fda260ef59e66d70b26f12106f3775"
SITE = Path("/etc/nginx/sites-available/preview.academy.evocons.it")
ENABLED = Path("/etc/nginx/sites-enabled/preview.academy.evocons.it")
INCLUDES = Path("/etc/nginx/academy-preview/orientation-3.5b.04")
OVERRIDE = Path("/opt/academy-test/compose.orientation-preview.yaml")
HOST = "preview.academy.evocons.it"
PUBLIC = "/api/academy/orientation/"
FRAGMENTS = ("http.conf", "server.conf", "proxy.conf", "post.conf", "headers.conf")
FRAGMENT_SHA = {
    "http.conf": "6a6b808c0639f91f0cc4ad8005e609a2a80a3924c25e89cbe549301e43b9ebd1",
    "post.conf": "680310f7172e7d0ae5986660e670ca02817587b70ad388890bcfb2b418c31be9",
    "proxy.conf": "0f87531831e685e0d657a432deb9fdb466f472cf37e955bc9b20f8e74fb9a03b",
    "server.conf": "f5645e2d9838b100f721be9ff66f84f2bbcd59bdac2bdad86d72e7e0e39ee931",
    "headers.conf": "7de9e135c39e451eacf06e5abebcfae16b58fb70c1607e8cfc1536f3c3457021",
}
CODES = ("AUT", "BTR", "COM", "CYB", "DAT", "DEV", "LIT", "PRD")


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def command(*args, label, timeout=120, data=None):
    try:
        return subprocess.run(args, input=data, capture_output=True, timeout=timeout, check=True).stdout
    except (OSError, subprocess.SubprocessError):
        raise RuntimeError(f"Operazione non riuscita: {label}.") from None


def private_write(path, data):
    with open(path, "xb", opener=lambda name, flags: os.open(name, flags, 0o600)) as stream:
        stream.write(data)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def runcopy(source, destination, mode):
    command("sudo", "-n", "install", "-o", "root", "-g", "root", "-m", mode,
            str(source), str(destination), label="installazione file preview o TEST")


def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class LoopbackHTTPS(http.client.HTTPSConnection):
    def connect(self):
        raw = socket.create_connection(("127.0.0.1", self.port), self.timeout, self.source_address)
        self.sock = self._context.wrap_socket(raw, server_hostname=self.host)


class Probe:
    def __init__(self, authorization):
        self.authorization = authorization
        self.peers = itertools.count(2)
        self.context = ssl.create_default_context()

    def call(self, method, uri, *, authenticated=False, host=HOST, body=None, headers=None, source=None, chunked=False):
        origin = source or f"127.0.2.{next(self.peers)}"
        actual = dict(headers or {})
        if authenticated:
            actual["Authorization"] = self.authorization
        conn = LoopbackHTTPS(host, timeout=10, context=self.context, source_address=(origin, 0))
        try:
            conn.request(method, uri, body=body, headers=actual, encode_chunked=chunked)
            response = conn.getresponse()
            return response.status, {key.lower(): val for key, val in response.getheaders()}, response.read()
        finally:
            conn.close()


def expect(response, status, label):
    require(response[0] == status, f"{label}: HTTP {response[0]}, atteso {status}.")
    return response[1], response[2]


def paths(probe):
    samples = [
        ("HEAD", "/", False, HOST, 401),
        ("HEAD", "/", True, HOST, 200),
        ("GET", "/api/academy/courses", True, HOST, 200),
        ("GET", "/api/academy/job-families", True, HOST, 200),
        ("GET", "/api/academy/job-roles", True, HOST, 200),
        ("HEAD", "/", False, "academy.evocons.it", 200),
    ]
    baseline = []
    for method, uri, auth, host, status in samples:
        response = probe.call(method, uri, authenticated=auth, host=host)
        headers, body = expect(response, status, f"{host} {method} {uri}")
        if host == HOST and uri.startswith("/api/"):
            values = json.loads(body)["data"]
            require(isinstance(values, list), "Contratto catalogo preview inatteso.")
            fingerprint = hashlib.sha256(json.dumps(values, sort_keys=True).encode()).hexdigest()
        else:
            fingerprint = None
        baseline.append((status, headers.get("content-security-policy"), headers.get("x-robots-tag"), fingerprint))
    return baseline


def live_state(audit, compose, uuid):
    db = audit.Session(compose)
    try:
        audit.target_guard(db, uuid)
        db.query("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY", "audit preview")
        metadata = audit.metadata(db)
        source, _ = audit.read_audit(db, metadata, "1.1")
        candidate, _ = audit.read_audit(db, metadata, "1.3")
        require(audit.normalized(source, "1.1") == audit.normalized(candidate, "1.3"),
                "Candidata non equivalente alla sorgente.")
        versions = {row["version"]: row for row in source["version"]}
        profiles = {row["code"]: row for row in source["profile"]}
        require(set(versions) == {"1.0", "1.1", "1.2", "1.3"}
                and all(row["status"] == "draft" for row in versions.values())
                and set(profiles) == set(CODES) and all(row["status"] == "draft" for row in profiles.values()),
                "Stati editoriali iniziali inattesi.")
        audit.run_model(source, "1.1")
        audit.run_model(candidate, "1.3")
        return {
            "quiz": source["quiz"][0]["id"],
            "versions": {key: row["id"] for key, row in versions.items()},
            "profiles": {key: row["id"] for key, row in profiles.items()},
        }, candidate
    finally:
        db.close()


def change_states(audit, compose, uuid, state, *, publish):
    db = audit.Session(compose)
    try:
        audit.target_guard(db, uuid)
        db.query("START TRANSACTION", "transazione stati TEST")
        require(db.query("SELECT JSON_ARRAY(GET_LOCK('academy_test.orientation_copy_1_3',0))", "lock TEST") == [[1]],
                "Operazione TEST concorrente.")
        quiz_id = audit.integer(state["quiz"])
        version_ids = {name: audit.integer(value) for name, value in state["versions"].items()}
        profiles = ",".join(audit.integer(state["profiles"][code]) for code in CODES)
        before_quiz = db.query(f"SELECT JSON_ARRAY(status) FROM quizzes WHERE id={quiz_id} "
                               "AND code='career-orientation' FOR UPDATE", "quiz TEST")
        locked_vers = db.query(f"SELECT JSON_ARRAY(version,id,status) FROM quiz_versions WHERE quiz_id={quiz_id} "
                              "FOR UPDATE", "versioni TEST")
        locked_prof = db.query(f"SELECT JSON_ARRAY(code,id,status) FROM learning_profiles WHERE id IN ({profiles}) "
                              "FOR UPDATE", "profili TEST")
        require({name: row_id for name, row_id, _ in locked_vers} == state["versions"]
                and {name: row_id for name, row_id, _ in locked_prof} == state["profiles"],
                "Identificativi delle fixture variati.")
        before_vers = {name: status for name, _, status in locked_vers}
        before_prof = {name: status for name, _, status in locked_prof}
        statuses = {"draft"} if publish else {"draft", "published"}
        require(len(before_quiz) == 1 and before_quiz[0][0] in statuses
                and set(before_vers) == set(version_ids) and before_vers["1.3"] in statuses
                and all(before_vers[key] == "draft" for key in ("1.0", "1.1", "1.2"))
                and set(before_prof) == set(CODES) and set(before_prof.values()) <= statuses,
                "Stati TEST cambiati o fuori perimetro.")
        target = "published" if publish else "draft"
        changes = (
            (f"UPDATE quizzes SET status='{target}' WHERE id={quiz_id} AND code='career-orientation'",
             int(before_quiz[0][0] != target)),
            (f"UPDATE quiz_versions SET status='{target}' WHERE id={version_ids['1.3']} AND quiz_id={quiz_id} AND version='1.3'",
             int(before_vers["1.3"] != target)),
            (f"UPDATE learning_profiles SET status='{target}' WHERE id IN ({profiles})",
             sum(status != target for status in before_prof.values())),
        )
        for statement, count in changes:
            require(db.query(statement + "; SELECT JSON_ARRAY(ROW_COUNT())", "stati sintetici TEST") == [[count]],
                    "Numero di righe aggiornate inatteso.")
        db.query("COMMIT", "commit stati sintetici TEST")
        print("Stati sintetici TEST:", target, "· v1.1 draft preservata.")
    finally:
        db.close()


def anonymous_responses(probe):
    for suffix in ("quiz", "next", "result"):
        method = "GET" if suffix == "quiz" else "POST"
        body = None if suffix == "quiz" else b'{"version_id":1,"history":[]}'
        yield suffix, probe.call(method, PUBLIC + suffix, body=body, headers={"Content-Type": "application/json"})


def verify_preview_auth(probe, challenge):
    for suffix, response in anonymous_responses(probe):
        headers, _ = expect(response, 401, f"Orientamento anonimo {suffix}")
        require(headers.get("www-authenticate") == challenge, f"Challenge Basic inattesa su {suffix}.")


def wait_preview_ready(probe, challenge, expected_pid, previous_workers, *, timeout=15):
    deadline = time.monotonic() + timeout
    last = "nuova generazione dei worker non osservata"
    while time.monotonic() < deadline:
        require(main_pid() == expected_pid, "Il master Nginx è cambiato durante l’attesa del reload.")
        if nginx_workers(expected_pid) - previous_workers:
            try:
                verify_preview_auth(probe, challenge)
            except (OSError, http.client.HTTPException, RuntimeError) as error:
                last = str(error) if type(error) is RuntimeError else "preview non raggiungibile"
            else:
                print("Nuovi worker Nginx verificati: Basic Auth HTTP 401 su quiz, next e result.")
                return
        time.sleep(0.25)
    raise RuntimeError(f"Reload non confermato entro {timeout}s: {last}.")


def test_public(probe, data, state, challenge):
    verify_preview_auth(probe, challenge)
    headers, quiz_response = expect(probe.call("GET", PUBLIC + "quiz", authenticated=True,
             headers={"X-Academy-Orientation-Gateway-Key": "caller-supplied", "X-Forwarded-For": "192.0.2.10"}),
             200, "Quiz pubblico TEST via preview")
    require("content-security-policy" in headers and headers.get("x-robots-tag") == "noindex, nofollow"
            and headers.get("cache-control") == "no-store" and not headers.get("set-cookie"),
            "Header di sicurezza preview inattesi.")
    quiz = json.loads(quiz_response)["data"]
    require(quiz["mode"] == "published" and quiz["version_id"] == state["versions"]["1.3"],
            "Il gateway non restituisce la candidata TEST 1.3.")
    choices = {"Q1": "freelance", "Q2_PRO": "exploration", "Q3_EXP": "understand", "Q4_EXP": "potential",
               "Q5": "literacy", "Q6": "beginner", "Q7": "user", "Q8": "base", "Q9": "short_term"}
    question = quiz["question"]
    history = []
    for _ in range(9):
        require(bool(question), "Percorso sintetico interrotto.")
        code = choices[question["code"]]
        answer = next(row["id"] for row in data["answer"] if row["question_id"] == question["id"] and row["code"] == code)
        require(answer in {item["id"] for item in question["answers"]}, "Risposta prevista non esposta.")
        history.append({"question_id": question["id"], "answer_ids": [answer]})
        body = json.dumps({"version_id": quiz["version_id"], "history": history}).encode()
        _, output = expect(probe.call("POST", PUBLIC + "next", authenticated=True, body=body,
                           headers={"Content-Type": "application/json"}), 200, "Passo orientamento HTTPS")
        step = json.loads(output)["data"]
        question = step["question"]
        require(step["completed"] == (len(history) == 9) and (question is None) == step["completed"],
                "Esito di avanzamento inatteso.")
    json_headers = {"Content-Type": "application/json"}
    _, output = expect(probe.call("POST", PUBLIC + "result", authenticated=True, body=body,
                       headers=json_headers), 200, "Risultato orientamento HTTPS")
    result = json.loads(output)["data"]
    require(result["mode"] == "published" and result["profiles"][0]["code"] == "LIT"
            and result["profiles"][0]["score"] == 100
            and result["recommendations"][0]["slug"] == "ai-per-il-lavoro"
            and result["recommendations"][0]["matching_score"] == 100,
            "Scoring o raccomandazione sintetica inattesi.")
    invalid = json.dumps({"version_id": state["versions"]["1.1"], "history": []}).encode()
    expect(probe.call("POST", PUBLIC + "next", authenticated=True, body=invalid, headers=json_headers), 400,
           "Versione draft dal ramo pubblico")
    expect(probe.call("GET", "/items/quiz_versions", authenticated=True), 404, "Collezioni riservate")
    expect(probe.call("GET", PUBLIC + "quiz?x=1", authenticated=True), 404, "Query non canonica")
    expect(probe.call("GET", PUBLIC + "next", authenticated=True), 405, "Metodo non ammesso")
    exact = body.ljust(8192)
    expect(probe.call("POST", PUBLIC + "result", authenticated=True, body=[exact], chunked=True, headers=json_headers),
           200, "Chunked 8 KiB")
    expect(probe.call("POST", PUBLIC + "result", authenticated=True, body=[exact, b"x"], chunked=True, headers=json_headers),
           413, "Chunked oltre 8 KiB")
    expect(probe.call("POST", PUBLIC + "result", authenticated=True, body=gzip.compress(exact + b"x"),
                      headers={**json_headers, "Content-Encoding": "gzip"}), 415, "Corpo compresso")

    # Confirm that distinct peers exceed the backend's old common-peer ceiling.
    for _ in range(33):
        expect(probe.call("GET", PUBLIC + "quiz", authenticated=True), 200, "Peer HTTPS distinto")
    peer = "127.0.3.90"
    for _ in range(5):
        expect(probe.call("GET", PUBLIC + "quiz", authenticated=True, source=peer), 200, "Burst peer preview")
    limited, _ = expect(probe.call("GET", PUBLIC + "quiz", authenticated=True, source=peer), 429, "Quota per peer")
    require(limited.get("retry-after") == "2", "Retry-After per peer inatteso.")
    time.sleep(2.2)
    expect(probe.call("GET", PUBLIC + "quiz", authenticated=True, source=peer), 200, "Recupero quota peer")
    print("HTTPS preview: Basic Auth, CSP, candidato 1.3, scoring/matching, framing e quota per peer verificati.")

ADMIN_CHECK = """
const base = 'http://127.0.0.1:8055';
async function request(path, options) {
  return fetch(base + path, { ...options, signal: AbortSignal.timeout(10000) });
}
try {
  const r = await request('/auth/login', {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD})
  });
  const result = await r.json();
  if (!r.ok || !result?.data?.access_token) process.exit(1);
  const auth = {headers: {Authorization:'Bearer ' + result.data.access_token}};
  const draft = await request('/academy-orientation/quiz', auth);
  const v = (await draft.json()).data;
  if (!draft.ok || v.mode !== 'draft' || !Number.isSafeInteger(v.version_id)) process.exit(1);
  const version = await request('/items/quiz_versions/' + v.version_id, auth);
  const row = (await version.json()).data;
  if (!version.ok || row.version !== '1.1' || row.status !== 'draft') process.exit(1);
} catch { process.exit(1); }
"""


def nginx_test():
    command("sudo", "-n", "/usr/sbin/nginx", "-t", "-q", label="validazione Nginx globale")


def main_pid():
    return command("systemctl", "show", "nginx.service", "-p", "MainPID", "--value",
                   label="PID del master Nginx").strip()


def nginx_workers(master):
    rows = command("ps", "--ppid", master.decode(), "-o", "pid=,args=", label="generazione worker Nginx")
    return {match[1] for line in rows.splitlines()
            if (match := re.match(rb"^\s*([0-9]+)\s+nginx: worker process", line))}


def reload_preview(expected_pid):
    nginx_test()
    command("sudo", "-n", "systemctl", "reload", "nginx.service", label="reload del master Nginx")
    require(main_pid() == expected_pid, "Il master Nginx è cambiato durante il reload.")


def other_fingerprints():
    files = [Path("/etc/nginx/nginx.conf")]
    files += [file for file in Path("/etc/nginx/sites-enabled").iterdir()
              if file.is_file() and file != ENABLED]
    files += [file for file in Path("/etc/nginx/conf.d").glob("*.conf") if file.is_file()]
    files += [Path("/etc/nginx/academy-preview/tls.conf")]
    return {str(file): sha(file) for file in files}


def install_site(src, suffix):
    temporary = SITE.with_name("." + SITE.name + "." + suffix)
    try:
        runcopy(src, temporary, "0644")
        command("sudo", "-n", "mv", "-T", "--", str(temporary), str(SITE), label="sostituzione atomica del vhost preview")
    finally:
        if temporary.exists():
            command("sudo", "-n", "rm", "-f", "--", str(temporary), label="rimozione file transitorio")


def unaffected_containers():
    data = command("sudo", "-n", "docker", "ps", "--format", "{{.ID}} {{.Names}} {{.State}}",
                   label="stato container preesistenti").decode()
    return sorted(line for line in data.splitlines() if not re.search(r"\bacademy-test-directus-test-1\b", line))


def current_status():
    for service in ("nginx.service", "directus.service"):
        command("systemctl", "is-active", "--quiet", service, label=f"stato {service}")


def approved_interactive():
    require(sys.stdin.isatty(), "Serve una sessione SSH interattiva del Product Owner.")
    print("Questo comando pubblica solo la fixture 1.3 in Academy TEST e ricarica il master Nginx condiviso.")
    key = input("Product Owner, per autorizzare il reload e il rollback digita AUTORIZZO RELOAD PREVIEW: ")
    require(key.strip() == "AUTORIZZO RELOAD PREVIEW", "Reload condiviso non autorizzato. Nessuna modifica.")
    username = input("Utente Basic Auth preview: ")
    password = getpass("Password Basic Auth preview: ")
    require(bool(username and password) and ":" not in username, "Credenziali Basic Auth incomplete.")
    return "Basic " + base64.b64encode(f"{username}:{password}".encode()).decode()


def compose_config(compose):
    data = command(*compose, "config", "--format", "json", label="configurazione Compose TEST")
    cfg = json.loads(data)
    services = cfg["services"]
    api, db = services["directus-test"], services["mysql-test"]
    [port] = api["ports"]
    environment = api["environment"]
    require(cfg["name"] == "academy-test" and api["image"] == "directus/directus:12.5.0"
            and db["image"] == "mysql:8.0.46" and environment["DB_HOST"] == "mysql-test"
            and environment["DB_DATABASE"] == "academy_test"
            and environment.get("ACADEMY_ORIENTATION_PUBLIC_ENABLED", "false") in ("false", False)
            and not environment.get("ACADEMY_ORIENTATION_GATEWAY_PEER")
            and not environment.get("ACADEMY_ORIENTATION_GATEWAY_SECRET")
            and port["host_ip"] == "127.0.0.1" and str(port["published"]) == "8056" and port["target"] == 8055
            and not db.get("ports") and not api.get("network_mode") and not db.get("network_mode")
            and db["networks"] and all(cfg["networks"][n].get("internal") and not cfg["networks"][n].get("external")
                                       for n in db["networks"]),
            "Configurazione TEST fuori perimetro.")


def execute(args, approved):
    planner = load_module("academy_preview_planner", ROOT / "tools/plan-orientation-preview.py")
    probe = Probe(approved)
    # This is the only sudo prompt. Subsequent commands fail closed if sudo lapses.
    subprocess.run(["sudo", "-v"], check=True)
    require(ENABLED.is_symlink() and ENABLED.resolve() == SITE and SITE.stat().st_uid == 0
            and SITE.stat().st_gid == 0 and SITE.stat().st_mode & 0o777 == 0o644,
            "Percorso, owner o permessi del vhost preview inattesi.")
    require(not os.path.lexists(INCLUDES) and not os.path.lexists(OVERRIDE),
            "Esiste già una configurazione di attivazione.")
    original = SITE.read_bytes()
    proposed, headers = planner.render(original)
    require(hashlib.sha256(proposed).hexdigest() == CANDIDATE_SHA, "Impronta del candidato diversa da quella approvata.")
    require(sha(Path("/opt/academy-test/extensions/directus-extension-academy-orientation/dist/index.js")) == LOADER_SHA,
            "Loader TEST diverso dalla revisione 3.5b.03.")
    require(not command("ss", "-H", "-ltn", "sport = :18056", label="assenza listener temporaneo").strip(),
            "Listener gateway TEST temporaneo ancora attivo.")
    sources = ROOT / "infrastructure/nginx/orientation-preview"
    for name in FRAGMENTS[:-1]:
        require(sha(sources / name) == FRAGMENT_SHA[name], "Frammento gateway diverso dal pacchetto esaminato.")
    require(hashlib.sha256(headers).hexdigest() == FRAGMENT_SHA["headers.conf"], "Header HTTPS inattesi.")
    before = other_fingerprints()
    real_ip = re.compile(rb"^\s*(?:set_real_ip_from|real_ip_header|real_ip_recursive)\s", re.M)
    require(not any(real_ip.search(Path(file).read_bytes()) for file in [str(SITE), *before]),
            "Direttive Real IP operative richiedono revisione.")
    nginx_test()
    current_status()
    pid = main_pid()
    require(bool(re.fullmatch(rb"[1-9][0-9]*", pid)), "Master Nginx non disponibile.")
    baseline = paths(probe)
    initial, _ = expect(probe.call("HEAD", "/"), 401, "Challenge iniziale preview")
    challenge = initial.get("www-authenticate", "")
    require(challenge.startswith('Basic realm="'), "Basic Auth iniziale preview non verificata.")
    for suffix, response in anonymous_responses(probe):
        expect(response, 404, f"Route {suffix} assente nella configurazione iniziale")
    containers = unaffected_containers()

    compose = ["sudo", "-n", "docker", "compose", "--env-file", "/opt/academy-test/.env",
               "--project-directory", "/opt/academy-test", "-p", "academy-test",
               "-f", "/opt/academy-test/compose.yaml", "-f", str(args.liveness.resolve(strict=True))]
    compose_config(compose)
    require(command(*compose, "port", "directus-test", "8055", label="listener TEST").strip() == b"127.0.0.1:8056",
            "Listener operative TEST inatteso.")
    command(*compose, "exec", "-T", "directus-test", "sh", "-c",
            'test "$DB_DATABASE" = academy_test && test "${ACADEMY_ORIENTATION_PUBLIC_ENABLED:-false}" = false '
            '&& test -z "${ACADEMY_ORIENTATION_GATEWAY_SECRET:-}"',
            label="flag e credenziale in Directus TEST")
    container = command(*compose, "ps", "-q", "directus-test", label="container TEST").decode().strip()
    require(bool(re.fullmatch(r"[a-f0-9]{12,64}", container)), "Container TEST non univoco.")
    peer = command("sudo", "-n", "docker", "inspect", "--format",
                   '{{with index .NetworkSettings.Networks "academy-test_ingress"}}{{.Gateway}}{{end}}',
                   container, label="peer bridge TEST").decode().strip()
    socket.inet_pton(socket.AF_INET, peer)
    audit = load_module("academy_test_audit", ROOT / "backend/tools/audit-orientation-copy-test.py")
    audit.verify_closed()
    state, model = live_state(audit, compose, args.uuid_test)

    run = Path(tempfile.mkdtemp(prefix="academy-orientation-3.5b.04-result.", dir=Path.home()))
    print("Evidenze e backup configurazione:", run)
    private_write(run / "preview.before.conf", original)
    private_write(run / "tls.before.conf", Path("/etc/nginx/academy-preview/tls.conf").read_bytes())
    private_write(run / "preview.candidate.conf", proposed)
    private_write(run / "states.before.json", json.dumps(state).encode())
    private_write(run / "vhosts.before.json", json.dumps(before).encode())
    private_write(run / "headers.conf", headers)
    audit.backup(compose)
    require(SITE.read_bytes() == original and before == other_fingerprints(), "Configurazioni cambiate durante il preflight.")

    changed_states = False
    changed_container = False
    changed_site = False
    reloaded = False
    includes_exists = False
    override_exists = False
    secret = secrets.token_hex(32)
    try:
        command("sudo", "-n", "mkdir", "-m", "0750", "--", str(INCLUDES), label="directory include dedicata")
        includes_exists = True
        for name in FRAGMENTS:
            runcopy(run / name if name == "headers.conf" else sources / name, INCLUDES / name, "0644")
        with tempfile.TemporaryDirectory(prefix="orientation-key-", dir=run) as staging:
            directory = Path(staging)
            private_write(directory / "key", f"proxy_set_header X-Academy-Orientation-Gateway-Key {secret};\n".encode())
            private_write(directory / "override",
                          ("services:\n  directus-test:\n    environment:\n"
                           '      ACADEMY_ORIENTATION_PUBLIC_ENABLED: "true"\n'
                           f'      ACADEMY_ORIENTATION_GATEWAY_PEER: "{peer}"\n'
                           f'      ACADEMY_ORIENTATION_GATEWAY_SECRET: "{secret}"\n').encode())
            runcopy(directory / "key", INCLUDES / "gateway-key.conf", "0600")
            override_exists = True
            runcopy(directory / "override", OVERRIDE, "0600")
        for file in (INCLUDES / "gateway-key.conf", OVERRIDE):
            mode = command("sudo", "-n", "stat", "-c", "%u:%a", str(file), label="permessi chiave interna")
            require(mode.strip() == b"0:600", "Permessi credenziale interna inattesi.")
        changed_states = True
        change_states(audit, compose, args.uuid_test, state, publish=True)
        changed_container = True
        command(*compose, "-f", str(OVERRIDE), "up", "-d", "--no-deps", "--force-recreate",
                "--wait", "--wait-timeout", "120", "directus-test", label="avvio esclusivo TEST", timeout=140)
        command(*compose, "exec", "-T", "directus-test", "node", "--input-type=module", "-",
                data=ADMIN_CHECK.encode(), label="accesso amministrativo v1.1 dopo pubblicazione padre")
        print("Accesso amministrativo alla v1.1 draft confermato.")
        require(SITE.read_bytes() == original and before == other_fingerprints(), "Baseline operativa variata.")
        changed_site = True
        install_site(run / "preview.candidate.conf", run.name)
        # Mark the reload as attempted before calling systemctl, so rollback is safe on partial failure.
        nginx_test()
        previous_workers = nginx_workers(pid)
        require(bool(previous_workers), "Worker della baseline Nginx non rilevati.")
        reloaded = True
        reload_preview(pid)
        wait_preview_ready(probe, challenge, pid, previous_workers)
        test_public(probe, model, state, challenge)
        current_status()
        require(paths(probe) == baseline and other_fingerprints() == before
                and sha(SITE) == CANDIDATE_SHA and main_pid() == pid and containers == unaffected_containers(),
                "Baseline servizi o file operativi variata.")
        print("Esito 0. Integrazione backend attiva nella preview protetta, v1.3 solo in TEST.")
    except BaseException as error:
        print(str(error) if type(error) is RuntimeError else "Attivazione interrotta. Avvio rollback.",
              file=sys.stderr)
        failures = []

        def rollback(label, action):
            try:
                action()
                return True
            except Exception:
                failures.append(label)
                return False

        if changed_container:
            rollback("arresto Directus TEST con flag attivo", lambda: command(
                *compose, "stop", "directus-test", label="arresto TEST"))
        site_restored = not changed_site or rollback(
            "ripristino file preview", lambda: install_site(run / "preview.before.conf", run.name))
        reload_restored = site_restored and (not reloaded or rollback(
            "reload della baseline operativa", lambda: reload_preview(pid)))
        if changed_states:
            rollback("ripristino stati sintetici", lambda: change_states(audit, compose, args.uuid_test, state, publish=False))
        if changed_container:
            rollback("avvio TEST con flag spento", lambda: command(
                *compose, "up", "-d", "--no-deps", "--force-recreate", "--wait",
                "--wait-timeout", "120", "directus-test", label="riavvio TEST a flag spento", timeout=140))
        if includes_exists and reload_restored:
            for name in (*FRAGMENTS, "gateway-key.conf"):
                rollback("rimozione include " + name, lambda name=name: command(
                    "sudo", "-n", "rm", "-f", "--", str(INCLUDES / name), label="rimozione include dedicato"))
            rollback("rimozione directory include", lambda: command(
                "sudo", "-n", "rmdir", "--", str(INCLUDES), label="rimozione directory dedicata"))
        if override_exists:
            rollback("rimozione override TEST", lambda: command(
                "sudo", "-n", "rm", "-f", "--", str(OVERRIDE), label="rimozione override TEST"))

        def check_rollback():
            audit.verify_closed()
            current_status()
            deadline = time.monotonic() + 15
            while True:
                previous = list(anonymous_responses(probe))
                if all(response[0] == 404 for _, response in previous):
                    break
                require(time.monotonic() < deadline, "La baseline preview non restituisce i tre 404.")
                time.sleep(0.25)
            restored_state, _ = live_state(audit, compose, args.uuid_test)
            require(restored_state == state and paths(probe) == baseline and SITE.read_bytes() == original
                    and other_fingerprints() == before and containers == unaffected_containers()
                    and not INCLUDES.exists() and not OVERRIDE.exists(),
                    "Baseline non ripristinata.")
        rollback("verifica delle condizioni iniziali", check_rollback)
        if failures:
            print("Rollback da completare: " + ", ".join(failures), file=sys.stderr)
            return 2
        print("Rollback verificato: preview iniziale, fixture draft, flag spento e credenziale rimossa.")
        return 1
    return 0


def main():
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("liveness", type=Path)
    parser.add_argument("uuid_test")
    args = parser.parse_args()
    require(bool(re.fullmatch(r"[a-f0-9-]{36}", args.uuid_test)), "UUID TEST non valido.")
    def interrupt(*_):
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, interrupt)
    approved = approved_interactive()
    with (Path.home() / ".academy-test-orientation.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise RuntimeError("Un’altra operazione Academy TEST è in corso.") from None
        return execute(args, approved)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (Exception, KeyboardInterrupt) as error:
        print(str(error) if type(error) is RuntimeError else "Preflight interrotto. Nessuna attivazione avviata.",
              file=sys.stderr)
        sys.exit(2)
