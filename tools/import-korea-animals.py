"""Cuts GPT's Korean animal sheets (gpt-art, static/korea-animals-v1) into static/korea-v1/<name>.png and lists them in final.txt.
Run: git fetch origin gpt-art:refs/remotes/origin/gpt-art && python3 tools/import-korea-animals.py, then build-korea-placeholders.py (leaders copy the animals),
build-korea-art.py, build-dex-shadows.py and node tools/check-korea.cjs. The three story animals are left out until their stories exist."""
import io, json, re, subprocess
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
show = lambda path: subprocess.check_output(['git', 'show', f'origin/gpt-art:{path}'], cwd=root)
made = json.loads(show('static/korea-animals-v1/manifest.json'))
sheets = [Image.open(io.BytesIO(show(s))).convert('RGBA') for s in made['sheets']]
files = dict(re.findall(r"'([^']+)': 'korea-v1/([a-z]+\.png)'", (root / 'static/korea-v1/korea.js').read_text(encoding='utf8')))
final = root / 'static/korea-v1/final.txt'
done = set(final.read_text(encoding='utf8').split()) if final.exists() else set()
for a in made['animals']:
    if a['name'] not in files: print('skipped', a['name']); continue
    x, y, w, h = a['rect']; i = sheets[a['sheet']].crop((x, y, x + w, y + h))
    i.putalpha(i.getchannel('A').point(lambda v: 0 if v < 48 else v))      # the sheets carry a faint haze around each animal
    i.quantize(128, method=Image.Quantize.FASTOCTREE).save(root / 'static/korea-v1' / files[a['name']], optimize=True); done.add(files[a['name']])
assert done >= set(files.values()), set(files.values()) - done
final.write_text('\n'.join(sorted(done)) + '\n', encoding='utf8')
