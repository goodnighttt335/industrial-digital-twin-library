"""Refresh committed directory thumbnails with FFmpeg after changing station covers."""
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
process = root / 'web/process'
routes = json.loads((process / 'routes.js').read_text('utf8').split('processBook=')[1])['routes']
keys = {'22a-04', '36a-06', '16a-04'}
for code, route in routes.items():
    keys.add(f"{code}-{(len(route['steps']) + 1) // 2:02}")
folder = process / 'thumbs'
folder.mkdir(exist_ok=True)
for key in sorted(keys):
    name = key + '.webp'
    data = subprocess.check_output([
        'ffmpeg', '-loglevel', 'error', '-i', str(process / 'stations' / name),
        '-vf', 'scale=160:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '75',
        '-frames:v', '1', '-f', 'webp', 'pipe:1',
    ])
    (folder / name).write_bytes(data)
