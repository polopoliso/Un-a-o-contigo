import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True); g=c.new_page(); g.on('console',lambda m: m.type in('error','warning') and 'GPU stall' not in m.text and print(m.text[:300])); g.on('pageerror',lambda e:print('ERR',e))
    s=lambda n:g.screenshot(path=f'/tmp/{n}.png')
    g.goto('http://localhost:4321/'); time.sleep(4); s('1'); g.fill('#gn','Los del bar'); g.click('#cr'); g.wait_for_selector('#no'); time.sleep(4); s('2'); g.fill('#no','Pol'); g.fill('#pi','1234'); g.click('#en'); g.wait_for_selector('#ok'); g.click('#ok'); time.sleep(3); s('3'); g.click('#ju'); time.sleep(5); s('4')
    g.mouse.move(200,500); g.mouse.down(); g.mouse.move(190,640,steps=5); time.sleep(1); s('5'); g.mouse.up(); time.sleep(1.5); s('6'); b.close()
from PIL import Image
a=Image.new('RGB',(1170,1688));[a.paste(Image.open(f'/tmp/{i+1}.png'),((i%3)*390,(i//3)*844)) for i in range(6)];a.save('/tmp/m.png')
