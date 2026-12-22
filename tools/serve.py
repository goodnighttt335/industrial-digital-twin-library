from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from functools import partial
class Preview(ThreadingHTTPServer):
 allow_reuse_address=False
class Local(SimpleHTTPRequestHandler):
 def list_directory(self,path): self.send_error(404)
 def end_headers(self):
  self.send_header('Cache-Control','no-store')
  super().end_headers()
if __name__=='__main__':
 import sys, webbrowser, urllib.request
 root=Path(__file__).resolve().parents[1]/'web'
 entry='http://127.0.0.1:4727/library.html'
 launch='--open' in sys.argv
 try:
  server=Preview(('127.0.0.1',4727),partial(Local,directory=str(root)))
 except OSError:
  if not launch:raise
  try:
   with urllib.request.urlopen(entry,timeout=1.5) as res:
    if res.read(65536)!=(root/'library.html').read_bytes():raise ValueError()
  except (OSError,ValueError):
   entry=(root/'library.html').as_uri()
  webbrowser.open(entry)
  sys.exit(0)
 print(entry,flush=True)
 if launch:webbrowser.open(entry)
 with server:
  try:server.serve_forever()
  except KeyboardInterrupt:pass
