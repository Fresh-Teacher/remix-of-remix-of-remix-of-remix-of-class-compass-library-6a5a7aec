"""Extract only validated individual YouTube lessons from the Beta resources."""
import glob
import json
import re
from pathlib import Path
from urllib.parse import urlparse, parse_qs

root = Path(__file__).resolve().parent.parent
videos = {}
for filename in sorted(glob.glob(str(root / 'src/data/new-documents/*.json'))):
    if filename.endswith('/index.json'):
        continue
    category = Path(filename).stem
    for item in json.loads(Path(filename).read_text()):
        url = urlparse(item.get('pdfUrl', ''))
        if url.scheme != 'https' or url.username or url.password or url.port:
            continue
        host = url.hostname
        key = url.path[1:] if host == 'youtu.be' else (parse_qs(url.query).get('v', [''])[0] if url.path == '/watch' else '') if host in ['youtube.com', 'www.youtube.com', 'm.youtube.com'] else ''
        if not re.fullmatch(r'[\w-]{11}', key):
            continue
        title = re.sub(r'^\s*(?:\[VIDEO\]|VIDEO:)\s*', '', item.get('title', ''), flags=re.I).strip()
        video = videos.setdefault(key, {'id': key, 'title': '', 'categories': [], 'description': item.get('description', '')})
        if title and not video['title']:
            video['title'] = title
        if category not in video['categories']:
            video['categories'].append(category)
for index, video in enumerate(videos.values(), 1):
    if not video['title']:
        video['title'] = f"{video['description'] or 'Educational video'} — Lesson {index}"
out = root / 'src/data/freshflix/educational-videos.json'
out.write_text(json.dumps(list(videos.values()), ensure_ascii=False, indent=2) + '\n')
print(f'Extracted {len(videos)} unique lessons')
