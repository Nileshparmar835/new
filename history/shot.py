import threading,functools,http.server,base64
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory='web'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(f'http://127.0.0.1:{srv.server_port}/sheet.html');g.wait_for_function('window.ready',timeout=30000)
    d=g.evaluate("document.getElementById('c').toDataURL()");open('/mnt/user-data/outputs/long_beard_characters.png','wb').write(base64.b64decode(d.split(',')[1]))
