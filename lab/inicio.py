import time
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def pag(u):
        g=b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605 Safari/604').new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.goto(u); return g
    a=pag('http://localhost:4321/'); a.fill('#gn','Los del bar'); a.click('#cr'); a.wait_for_selector('#no'); a.fill('#no','Pol'); a.fill('#pi','1234'); a.click('#en'); a.click('#ok'); a.wait_for_selector('.tabs'); u=a.url
    a.click('#ini'); a.wait_for_selector('text=Ya está, ir al juego'); time.sleep(2.5); a.screenshot(path='/tmp/a.png'); con=a.url; print('con llave','yo=' in con)
    s=pag(con); s.wait_for_selector('#ok'); print('Safari entra como',s.evaluate('__p.L.jug[__p.L.yo].n')); s.click('#ok'); s.wait_for_selector('.tabs'); print('url limpia',s.url==u); s.reload(); s.wait_for_selector('.tabs'); print('sigue dentro')
    n=pag(u); n.wait_for_selector('#no'); time.sleep(2.5); n.screenshot(path='/tmp/b.png'); n.click('.ya button'); time.sleep(.6); n.screenshot(path='/tmp/c.png'); n.fill('#pi','1234'); n.click('#en'); n.click('#ok'); n.wait_for_selector('.tabs'); print('PIN entra como',n.evaluate('__p.L.jug[__p.L.yo].n'),'jugadores',n.evaluate('Object.keys(__p.L.jug).length'))
    m=pag(u+'?yo='+'x'*24); m.wait_for_selector('#no'); print('llave mala pide entrar',m.url==u); b.close()
im=Image.new('RGB',(1170,844)); [im.paste(Image.open(f'/tmp/{k}.png'),(i*390,0)) for i,k in enumerate('abc')]; im.save('/tmp/i.png')
