#!/usr/bin/env bash
# Authorized Academy TEST only. System Nginx is observed, never reloaded.
set +x
set -euo pipefail
umask 077

if [[ $# != 3 || ! "$2" =~ ^[0-9a-f-]{36}$ ]]; then
  echo 'Uso: validate-orientation-gateway-test.sh OVERRIDE_LIVENESS UUID_MYSQL_TEST ENTRY_POINT_CANDIDATO' >&2
  exit 2
fi
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
liveness="$(realpath -- "$1")"
[[ -r "$liveness" ]]
expected_uuid=$2
candidate="$(realpath -e -- "$3")"
[[ -f "$candidate" ]]
node --input-type=module --check < "$candidate"
exec 8>"$HOME/.academy-test-orientation.lock"
flock -n 8
run="$(mktemp -d "$HOME/academy-gateway-3.5a.05-result.XXXXXX")"
echo "Evidenze gateway TEST: $run"
exec > >(tee "$run/summary.log") 2>&1

baseline() {
  local pid
  systemctl is-active nginx directus.service
  systemctl show nginx -p MainPID -p ExecMainStartTimestamp
  pid="$(systemctl show nginx -p MainPID --value)"
  ps --ppid "$pid" -o pid= -o lstart= | sort
  sha256sum /etc/nginx/sites-enabled/academy.evocons.it \
    /etc/nginx/sites-enabled/preview.academy.evocons.it /etc/nginx/conf.d/academy-rate-limit.conf
}
baseline > "$run/nginx-before.txt"
[[ -z "$(ss -H -ltn 'sport = :18056')" ]]
sudo -v
dc() {
  sudo -n docker compose --env-file /opt/academy-test/.env --project-directory /opt/academy-test \
    -p academy-test -f /opt/academy-test/compose.yaml -f "$liveness" "$@"
}
dc config --format json 2>/dev/null | python3 -c '
import json, os, sys
c = json.load(sys.stdin)
d = c["services"]["directus-test"]
m = c["services"]["mysql-test"]
p, = d["ports"]
assert c["name"] == "academy-test"
assert p["host_ip"] == "127.0.0.1" and str(p["published"]) == "8056" and p["target"] == 8055
assert d["image"] == "directus/directus:12.5.0" and m["image"] == "mysql:8.0.46"
assert d["environment"]["DB_DATABASE"] == "academy_test" and d["environment"]["DB_HOST"] == "mysql-test"
assert d["environment"].get("ACADEMY_ORIENTATION_PUBLIC_ENABLED", "false") in ("false", False)
assert not d["environment"].get("ACADEMY_ORIENTATION_GATEWAY_PEER") and not d["environment"].get("ACADEMY_ORIENTATION_GATEWAY_SECRET")
assert not m.get("ports") and not m.get("network_mode") and not d.get("network_mode")
assert m["networks"] and all(c["networks"][n].get("internal") and not c["networks"][n].get("external") for n in m["networks"])
mount, = (v for v in d["volumes"] if v["target"] == "/directus/extensions")
assert mount["type"] == "bind" and mount["read_only"]
assert os.path.realpath(mount["source"]) == "/opt/academy-test/extensions"
' 2>/dev/null || { echo 'Preflight Compose TEST fallito.'; exit 2; }
uuid="$(dc exec -T mysql-test sh -c '
  test "$MYSQL_DATABASE" = academy_test || exit 2
  export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  exec mysql --no-defaults --protocol=socket -uroot -NB academy_test -e "SELECT @@server_uuid"
' 2>/dev/null)"
[[ "$uuid" == "$expected_uuid" ]]
[[ "$(dc port directus-test 8055)" == '127.0.0.1:8056' ]]
entrypoint=/opt/academy-test/extensions/directus-extension-academy-orientation/dist/index.js
[[ "$(sudo -n realpath -e -- "$entrypoint")" == "$entrypoint" ]]
sudo -n cat "$entrypoint" > "$run/orientation-previous.js"
container="$(dc ps -q directus-test)"
peer="$(sudo -n docker inspect --format '{{with index .NetworkSettings.Networks "academy-test_ingress"}}{{.Gateway}}{{end}}' "$container")"
python3 -c 'from ipaddress import IPv4Address; import sys; IPv4Address(sys.argv[1])' "$peer" 2>/dev/null ||
  { echo 'Gateway IPv4 del bridge ingress TEST non verificato.'; exit 2; }
echo 'Destinazione TEST e peer del bridge ingress verificati.'

fixture() {
  dc exec -T directus-test node --input-type=module - "$1" <<'JS'
import assert from 'node:assert/strict';
const url = 'http://127.0.0.1:8055';
async function call(path, body, method = 'GET', token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch(url + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(10_000) });
  assert.ok(r.ok, 'API TEST ' + method + ' HTTP ' + r.status);
  return (await r.json()).data;
}
try {
  const mode = process.argv[2];
  const session = await call('/auth/login', {
    email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD
  }, 'POST');
  assert.ok(session?.access_token);
  const api = (path, body, method) => call(path, body, method, session.access_token);
  async function items(collection, filter, fields) {
    return api('/items/' + collection + '?' + new URLSearchParams({filter: JSON.stringify(filter), fields, limit: 100}));
  }
  const eq = value => ({ _eq: value });
  const quizzes = await items('quizzes', { code: eq('career-orientation') }, 'id,status');
  assert.equal(quizzes.length, 1, 'Quiz sintetico non univoco');
  const [quiz] = quizzes;
  const versions = await items('quiz_versions', { quiz_id: eq(quiz.id) }, 'id,version,status,start_question_id');
  const target = versions.find(v => v.version === '1.2');
  assert.ok(target && versions.some(v => v.version === '1.1'));
  assert.ok(versions.filter(v => v.id !== target.id).every(v => v.status === 'draft'));
  const questions = await items('quiz_questions', { quiz_version_id: eq(target.id) }, 'id,code,question_text');
  assert.equal(questions.length, 1);
  assert.ok(questions[0].id === target.start_question_id && questions[0].code === 'Q_SYN'
    && questions[0].question_text === 'Fixture 3.5a.04', 'Versione non identificata come fixture sintetica');
  const profiles = await items('learning_profiles', { code: eq('LIT') }, 'id,status');
  assert.equal(profiles.length, 1);
  const entries = [['learning_profiles', profiles[0]], ['quiz_versions', target], ['quizzes', quiz]];
  if (mode === 'check' || mode === 'publish') assert.ok(entries.every(([,row]) => row.status === 'draft'));
  if (mode === 'publish' || mode === 'demote') {
    const status = mode === 'publish' ? 'published' : 'draft';
    for (const [collection, row] of mode === 'publish' ? entries : entries.slice().reverse()) {
      if (row.status !== status) {
        const updated = await api('/items/' + collection + '/' + encodeURIComponent(row.id), {status}, 'PATCH');
        assert.equal(updated.status, status);
      }
    }
  }
  console.log('Fixture sintetica TEST: ' + ({check:'draft verificato',publish:'pubblicata',demote:'ripristinata a draft'})[mode]);
} catch (error) {
  console.error(error.message.split('\n')[0]);
  process.exitCode = 1;
}
JS
}

probe() {
  local suffix=$1
  shift
  curl -sS --noproxy '*' --max-time 8 -o /dev/null -w '%{http_code}' "$@" "http://127.0.0.1:8056/academy-orientation/public/$suffix"
}
closed() {
  [[ "$(probe quiz)" == 404 ]] &&
  [[ "$(probe next -H 'Content-Type: application/json' --data '{"version_id":1,"history":[]}')" == 404 ]] &&
  [[ "$(probe result -H 'Content-Type: application/json' --data '{"version_id":1,"history":[]}')" == 404 ]]
}
closed
fixture check
secret="$(openssl rand -hex 32)"
printf '%s\n' 'services:' '  directus-test:' '    environment:' \
  '      ACADEMY_ORIENTATION_PUBLIC_ENABLED: "true"' \
  "      ACADEMY_ORIENTATION_GATEWAY_PEER: \"$peer\"" \
  "      ACADEMY_ORIENTATION_GATEWAY_SECRET: \"$secret\"" > "$run/compose.public.yaml"

touched=0
enabled=0
installed=0
cleanup() {
  local status=$?
  trap - EXIT INT TERM
  set +e
  if (( enabled )); then
    if dc stop directus-test; then
      if (( installed && status != 0 )); then
        sudo -n install -m 0644 "$run/orientation-previous.js" "$entrypoint" || status=2
      fi
      if ! dc up -d --no-deps --force-recreate --wait --wait-timeout 120 directus-test; then
        dc stop directus-test
        status=2
      fi
    else
      status=2
    fi
  fi
  if (( touched )); then
    fixture demote && fixture check || status=2
  fi
  rm -f -- "$run/compose.public.yaml"
  unset secret
  if closed; then
    echo 'Flag spento: 404 su quiz, next e result.'
  else
    echo 'Verifica flag spento fallita. Verificare lo stato di Directus TEST.' >&2
    status=2
  fi
  if [[ -z "$(ss -H -ltn 'sport = :18056')" ]]; then
    echo 'Listener Nginx TEST arrestato.'
  else
    status=2
  fi
  if baseline > "$run/nginx-after.txt" && cmp -s "$run/nginx-before.txt" "$run/nginx-after.txt"; then
    echo 'Nginx operativo, worker e file PROD/preview invariati; Directus PROD attivo.'
  else
    echo 'Baseline operativa variata durante la verifica.' >&2
    status=2
  fi
  printf 'Esito gateway TEST: %s\n' "$status"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
touched=1
fixture publish
enabled=1
dc stop directus-test
installed=1
sudo -n install -m 0644 "$candidate" "$entrypoint"
dc -f "$run/compose.public.yaml" up -d --no-deps --force-recreate --wait --wait-timeout 120 directus-test
ACADEMY_ORIENTATION_GATEWAY_SECRET="$secret" PYTHONUNBUFFERED=1 python3 "$root/tools/test-orientation-gateway.py" --nginx /usr/sbin/nginx --published-test
