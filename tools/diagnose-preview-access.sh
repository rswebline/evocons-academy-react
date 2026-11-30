#!/usr/bin/env bash
# Read-only diagnostics for a proposed preview deployment account.
set -euo pipefail
export LC_ALL=C

usage() {
  printf '%s\n' 'Uso: bash diagnose-preview-access.sh /radice-preview /radice-produzione [account-candidato]' \
    'Passare percorsi assoluti. Per verificare i permessi effettivi, eseguire anche come account candidato.'
}

if [[ ${1:-} == --help ]]; then
  usage
  exit 0
fi
if (( $# < 2 || $# > 3 )) || [[ $1 != /* || $2 != /* || $1 == / || $2 == / ]]; then
  usage >&2
  exit 2
fi

preview=$1
production=$2
account=${3:-}

canonical_directory() {
  (cd -P -- "$1" 2>/dev/null && pwd -P)
}

report_directory() {
  local label=$1 path=$2 physical
  if [[ ! -d $path ]]; then
    printf '%s: directory assente o non visibile\n' "$label"
    return
  fi
  if ! physical=$(canonical_directory "$path"); then
    printf '%s: percorso non risolvibile con questa identità\n' "$label"
    return
  fi

  printf '%s: directory presente\n' "$label"
  if [[ $path != "$physical" ]]; then
    printf '%s: percorso testuale e percorso fisico differiscono\n' "$label"
  fi
  if [[ -w $path && -x $path ]]; then
    printf '%s: scrittura e attraversamento consentiti al chiamante\n' "$label"
  else
    printf '%s: scrittura e attraversamento non entrambi consentiti al chiamante\n' "$label"
  fi
}

printf '%s\n' '=== Diagnostica locale preview ==='
for prerequisite in sshd nginx df; do
  if command -v "$prerequisite" >/dev/null 2>&1; then
    printf '%s: disponibile nel PATH\n' "$prerequisite"
  else
    printf '%s: non rilevato nel PATH\n' "$prerequisite"
  fi
done

if [[ -n $account ]]; then
  if id -- "$account" >/dev/null 2>&1; then
    printf '%s\n' 'Account candidato: presente'
    if [[ $(id -u) == "$(id -u -- "$account" 2>/dev/null)" ]]; then
      printf '%s\n' 'Identità della prova: account candidato'
    else
      printf '%s\n' 'Identità della prova: diversa dall’account candidato'
    fi
  else
    printf '%s\n' 'Account candidato: non rilevato'
  fi
else
  printf '%s\n' 'Identità della prova: account candidato non indicato'
fi

report_directory Preview "$preview"
report_directory Produzione "$production"
if preview_root=$(canonical_directory "$preview") &&
   production_root=$(canonical_directory "$production"); then
  if [[ $preview_root == / || $production_root == / ||
        $preview_root == "$production_root" ||
        $preview_root == "$production_root/"* ||
        $production_root == "$preview_root/"* ]]; then
    printf '%s\n' 'Separazione dei percorsi fisici: da correggere'
  else
    printf '%s\n' 'Separazione dei percorsi fisici: radici distinte e non annidate'
  fi
else
  printf '%s\n' 'Separazione dei percorsi fisici: non verificata'
fi

if [[ -d $preview ]]; then
  # Pass only the numeric available-block field to stdout.
  available=$(df -Pk "$preview" 2>/dev/null | awk 'NR == 2 && $4 ~ /^[0-9]+$/ { print $4 }') || available=
  if [[ -n $available ]]; then
    printf 'Spazio disponibile sul filesystem preview: %s KiB\n' "$available"
  else
    printf '%s\n' 'Spazio disponibile sul filesystem preview: non rilevato'
  fi
fi

printf '%s\n' 'Per concludere verificare manualmente ACL, bind mount, regole SSH e confini dei servizi.'
