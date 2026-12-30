import time
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':1200,'height':630}); g.on('pageerror',lambda e:print('ERR',e)); g.goto('http://localhost:4321/'); time.sleep(3); g.screenshot(path='/tmp/pc.png')
    g.evaluate("()=>{document.querySelector('.hoja').style.display='none';document.querySelector('.logo').style.cssText='font-size:190px;top:150px';const M=__p.M;__p.modo='x';}")
    g.add_style_tag(content='.logo small{font-size:34px!important}'); time.sleep(.6); g.screenshot(path='public/og.jpg',type='jpeg',quality=86)
    c=b.new_page(viewport={'width':512,'height':512}); c.goto('http://localhost:4321/'); time.sleep(2); c.click('#li') if c.locator('#li').count() else 0; time.sleep(1); c.goto('http://localhost:4321/'); time.sleep(1)
    c.evaluate("()=>{document.querySelector('#ui').style.display='none';const M=__p.M,H=__p.H;const f=M.cuadro.bind(M);M.cuadro=(t,d)=>{const q=__p.mia.g.position;__p.mia.cara.rotation.y=.15;M.obj.set(q.x,.24,q.z);M.dist=1.25;M.inc=.3;M.yaw=.0;f(t,d)}}"); time.sleep(1); c.screenshot(path='/tmp/ic.png'); Image.open('/tmp/ic.png').resize((192,192)).save('public/icono.png')
    v=b.new_page(viewport={'width':300,'height':420}); v.goto('http://localhost:4321/'); time.sleep(2); v.evaluate("()=>{document.querySelector('#ui').style.display='none';__p.modo='x'}")
    im=Image.new('RGB',(1500,1260))
    for i in range(15):
        v.evaluate("""i=>{const M=__p.M,h=__p.H[i*16+3];M.monta(h,[],['pinar','playa','cocina','nieve','verbena'][i%5]);__p.mia.g.visible=false;M.yaw=.25;M.inc=1.05;M.dist=8+h.g.length*1.0;M.obj.set(h.g[0].length/2,0,h.g.length/2)}""",i); time.sleep(.5); v.screenshot(path='/tmp/v.png'); im.paste(Image.open('/tmp/v.png'),((i%5)*300,(i//5)*420))
    im.save('/tmp/hs.png'); b.close()
a=Image.new('RGB',(1200,1460)); a.paste(Image.open('/tmp/pc.png'),(0,0)); a.paste(Image.open('public/og.jpg'),(0,630)); a.paste(Image.open('public/icono.png'),(0,1262)); a.save('/tmp/ar.png')
