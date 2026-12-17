from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,re
os.chdir('dist')
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path.startswith('/api/'):
   self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers()
   self.wfile.write(b'{"data":[]}')
  elif self.path.startswith('/assets/'): super().do_GET()
  else:
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers()
   self.wfile.write(re.sub(rb'<script[^>]+cloudflareinsights[^>]*></script>', b'', open('index.html','rb').read()).replace(b'<head>',b'<head><script>'+open('../tools/sprint-404/check.js','rb').read()+b'</script>'))
ThreadingHTTPServer(('127.0.0.1',48704),Handler).serve_forever()
