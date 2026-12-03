#!/usr/bin/env bash
# Review-only preflight. This script never modifies system Nginx or Academy TEST.
set -euo pipefail
umask 077
if [[ $# != 2 || ! "$2" =~ ^[0-9a-f-]{36}$ ]]; then
  echo 'Uso: preflight-orientation-preview.sh OVERRIDE_LIVENESS UUID_MYSQL_TEST' >&2
  exit 2
fi
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
liveness="$(realpath -e -- "$1")"
run="$(mktemp -d "$HOME/academy-orientation-preview-plan.XXXXXX")"
sudo -v
sudo -n /usr/sbin/nginx -t -q
python3 "$root/tools/plan-orientation-preview.py" --out "$run/candidate"
dc() {
  sudo -n docker compose --env-file /opt/academy-test/.env --project-directory /opt/academy-test \
    -p academy-test -f /opt/academy-test/compose.yaml -f "$liveness" "$@"
}
test "$(dc port directus-test 8055)" = '127.0.0.1:8056'
test "$(dc exec -T mysql-test sh -c '
  test "$MYSQL_DATABASE" = academy_test || exit 2
  export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  exec mysql --no-defaults --protocol=socket -uroot -NB academy_test -e "SELECT @@server_uuid"
' 2>/dev/null)" = "$2"
dc exec -T directus-test sh -c '
  test "$DB_DATABASE" = academy_test &&
  case "${ACADEMY_ORIENTATION_PUBLIC_ENABLED:-false}" in false) true;; *) false;; esac &&
  test -z "${ACADEMY_ORIENTATION_GATEWAY_SECRET:-}"
'
dc exec -T mysql-test sh -c '
  test "$MYSQL_DATABASE" = academy_test || exit 2
  export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"
  exec mysql --no-defaults --protocol=socket -uroot --batch --raw --skip-column-names academy_test
' 2>/dev/null <<'SQL' | python3 -c '
import json, sys
rows = [json.loads(line) for line in sys.stdin]
expected = [["1.1", "draft", 30, 158, 47, 239], ["1.3", "draft", 30, 158, 47, 239]]
if rows != expected:
    sys.exit("Versioni TEST o conteggi della candidata non conformi.")
print("Versioni 1.1 e 1.3 entrambe draft con conteggi attesi.")
'
START TRANSACTION READ ONLY;
SELECT JSON_ARRAY(v.version, v.status,
 (SELECT COUNT(*) FROM quiz_questions q WHERE q.quiz_version_id=v.id),
 (SELECT COUNT(*) FROM quiz_answers a JOIN quiz_questions q ON q.id=a.question_id WHERE q.quiz_version_id=v.id),
 (SELECT COUNT(*) FROM quiz_transitions t JOIN quiz_questions q ON q.id=t.from_question_id WHERE q.quiz_version_id=v.id),
 (SELECT COUNT(*) FROM answer_profile_weights w JOIN quiz_answers a ON a.id=w.answer_id
 JOIN quiz_questions q ON q.id=a.question_id WHERE q.quiz_version_id=v.id))
FROM quiz_versions v JOIN quizzes q ON q.id=v.quiz_id
WHERE q.code='career-orientation' AND v.version IN ('1.1','1.3')
ORDER BY v.version;
ROLLBACK;
SQL
printf '%s\n' 'UUID, listener, flag e assenza credenziale Directus TEST verificati.'
printf 'Candidato privato: %s\n' "$run/candidate"
