import http.server,os
class H(http.server.SimpleHTTPRequestHandler):
  def translate_path(s,p):
    p=p.split('?')[0]
    from urllib.parse import unquote
    p=unquote(p);return '/tmp/up'+p if p.startswith('/w/') else '/home/user/the-games-room/site'+p
  def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',8124),H).serve_forever()
