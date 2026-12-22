"""Refresh committed directory thumbnails with FFmpeg after changing station covers."""
from concurrent.futures import ThreadPoolExecutor
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
process = root / 'web/process'
routes = json.loads((process / 'routes.js').read_text('utf8').split('processBook=')[1])['routes']
keys = {'22a-04', '36a-06', '16a-04'}
for code, route in routes.items():
    keys.add(f"{code}-{(len(route['steps']) + 1) // 2:02}")
stations = {f"{code}-{i:02}" for code, route in routes.items()
            for i in range(1, len(route['steps']) + 1)}

def render(job):
    key, directory, width = job
    name = key + '.webp'
    data = subprocess.check_output([
        'ffmpeg', '-loglevel', 'error', '-threads', '1', '-i', str((root / 'web' if '/' in key else process / 'stations') / name),
        '-vf', f'scale={width}:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '75',
        '-frames:v', '1', '-f', 'webp', 'pipe:1',
    ])
    target = process / directory / name
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists() or target.read_bytes() != data:
        target.write_bytes(data)

jobs = []
for directory, width, codes in [('thumbs', 160, keys), ('cards', 288, stations)]:
    (process / directory).mkdir(exist_ok=True)
    jobs.extend((key, directory, width) for key in sorted(codes))
for key in ['v03/hero', 'v03/assembly', 'art/0angle', 'art/1angle', 'art/line',
            *(f'v03/{i}cover' for i in range(7))]:
    jobs.append((key, 'cards', 480 if key.startswith('v03/') and not key.endswith('cover') else 288))
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(render, jobs))
