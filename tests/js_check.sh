#!/bin/sh
cd "$(dirname "$0")/../georehber_web_app/editor" || exit 1
t="${TMPDIR:-/tmp}/geoweb_check"
mkdir -p "$t"
cat $(grep -o 'editor/[a-z]*\.js' index.html | grep -v basla | cut -d/ -f2) > "$t/duzenleyici.js"
cat $(grep -o 'const KODLAR=\[[^]]*\]' yayin.js | grep -o '"[a-z]*"' | tr -d '"' | sed 's/$/.js/') > "$t/site.js"
for f in duzenleyici site; do node --check "$t/$f.js" && echo "$f tamam"; done
py=$(command -v python3 || command -v python)
"$py" -c "import json,sys;sys.path.insert(0,'../core');from english import translate_page as t;w=json.load(open('en.json',encoding='utf-8'));[open(f'$t/{n}_en.js','w',encoding='utf-8').write(t(open(f'$t/{n}.js',encoding='utf-8').read(),w)) for n in ('duzenleyici','site')]"
for f in duzenleyici_en site_en; do node --check "$t/$f.js" && echo "$f tamam"; done
