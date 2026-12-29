import sys,base64,os,time,threading,functools,http.server
from playwright.sync_api import sync_playwright
os.makedirs('frames',exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='web'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:m.type=='error' and print(m.text))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.wait_for_function('window.ready',timeout=60000)
    t0=time.time();n=0
    for f in [int(x) for x in sys.argv[1].split(',')] if ',' in sys.argv[1] else range(*map(int,sys.argv[1].split('-'))):
        if os.path.exists(f'frames/f{f:04d}.jpg'): continue
        if time.time()-t0>270: print('stopped at',f);break
        d=g.evaluate(f"(()=>{{renderFrame({f});return document.getElementById('c').toDataURL('image/jpeg',0.93)}})()")
        open(f'frames/f{f:04d}.jpg','wb').write(base64.b64decode(d.split(',')[1]));n+=1
    print(n,'frames',(time.time()-t0)/max(n,1),'s/frame')
