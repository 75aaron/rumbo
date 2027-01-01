#!/bin/bash
# Publica la app en https://75aaron.github.io/rumbo/ : pasa las pruebas, compila, sube el resultado a la rama «gh-pages»
# y espera a que el enlace sirva la versión nueva. No toca los archivos de trabajo.
set -euo pipefail
cd "$(dirname "$0")/.."
URL=https://75aaron.github.io/rumbo REPO=75aaron/rumbo T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ -z "$(git status --porcelain)" ] || { echo "Hay cambios sin guardar en git. Haz commit antes de publicar."; git status --short; exit 1; }
git() { command git -c credential.helper= -c credential.helper='!gh auth git-credential' "$@"; }

# el repositorio es público: ni correos personales en los commits ni planes personales en los archivos
case "$(command git config user.email)$(command git log -1 --format=%ae%ce)" in *@[!u]*|"") echo "El autor de git no usa el correo anónimo de GitHub (…@users.noreply.github.com). Cámbialo con git config user.email antes de publicar."; exit 1;; esac
if command git grep -lE 'R1\.[A-Za-z0-9_-]{60,}' >"$T/plan"; then echo "Hay un código de plan personal en: $(cat "$T/plan"). Quítalo antes de publicar."; exit 1; fi

# lo personal viaja cifrado en entrada.bin; el código que lo abre tampoco puede estar en el repositorio
P="../Mi plan (privado)"
if [ -f "$P/entrada.json" ]; then COD=$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).codigo' "$P/entrada.json")
  if command git grep -qiF "$COD" || command git log --format=%B | grep -qiF "$COD"; then echo "Tu código de entrada aparece en el repositorio. Quítalo antes de publicar."; exit 1; fi; fi
node herramientas/entrada.mjs "$P"

echo "1. Pruebas"
npm test >"$T/pruebas" 2>&1 || { grep -A12 "^not ok" "$T/pruebas" | head -40; exit 1; }

echo "2. Compilar"
npx vite build >"$T/build" 2>&1 || { tail -20 "$T/build"; exit 1; }
touch dist/.nojekyll; V=$(cat dist/version.json)

echo "3. Subir"
git push -q origin HEAD
export GIT_INDEX_FILE="$T/indice"; PADRE=()
if git fetch -q origin gh-pages 2>/dev/null; then PADRE=(-p FETCH_HEAD); fi
G=$PWD/.git; (cd dist && git --git-dir="$G" --work-tree=. add -A -f .); ARBOL=$(git write-tree); unset GIT_INDEX_FILE
C=$(git commit-tree "$ARBOL" ${PADRE[@]+"${PADRE[@]}"} -m "Versión $(date '+%Y-%m-%d %H:%M'), desde $(git rev-parse --short HEAD)")
git push -q origin "$C:refs/heads/gh-pages"
gh api "repos/$REPO/pages" >/dev/null 2>&1 || gh api -X POST "repos/$REPO/pages" -f 'source[branch]=gh-pages' -f 'source[path]=/' >/dev/null

echo "4. Esperar a que salga"
for _ in $(seq 60); do [ "$(curl -fs "$URL/version.json?$RANDOM" || true)" = "$V" ] && { echo "Publicado: $URL/"; exit 0; }; sleep 5; done
echo "Subido, pero el enlace todavía sirve la versión anterior. Mira https://github.com/$REPO/deployments"; exit 1
