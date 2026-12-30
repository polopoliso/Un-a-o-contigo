import sys,time
from playwright.sync_api import sync_playwright
from PIL import Image
ROB='''()=>{const p=__p,J=p.J;if(!J||J.est!=='listo')return 0;const m=J.m,s=(J.tr||[]).filter(q=>['muelle','topo','barrera','desague'].includes(q.t)),D=p.mapaDist(m,s);let best=null;for(let i=0;i<40;i++)for(const f of [.2,.35,.5,.7,1]){const a=i*.157,r=p.tiro(m,J.b.x,J.b.y,a,f,0);const d=r.e==='dentro'?-1:r.e==='quieta'?D(r.x,r.y):99;if(!best||d<best[0])best=[d,a,f];}p.dispara(best[1],best[2]);return 1}'''
n=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def pag(url,w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:m.type=='error' and '404' not in m.text and print('CON',m.text[:200])); g.goto(url); return g
    shots=[]
    def s(g,t):
        g.screenshot(path=f'/tmp/s{len(shots)}.png'); shots.append(t)
    def entra(g,nom,sel=0):
        g.wait_for_selector('#no'); g.fill('#no',nom); g.fill('#pi','1234'); 
        if sel: g.click(f'[data-g="{sel}"]')
        g.click('#en'); g.wait_for_selector('#ok'); g.click('#ok'); g.wait_for_selector('.tabs')
    def hoyo(g,cap=None):
        for i in range(500):
            g.evaluate(ROB); time.sleep(.15)
            if cap and i==14: s(g,cap)
            if g.locator('#s').count(): break
        else: print('NO ACABA',g.evaluate('JSON.stringify([__p.J?.est,__p.J?.b,__p.J?.n])'))
    def pon(g,cuantas=1):
        for k in range(cuantas):
            for i in range(80):
                import random
                x=random.randint(60,330); y=random.randint(80,430); g.mouse.click(x,y)
                if g.evaluate('__p.P.puestas.length')>k: break
    a=pag('http://localhost:4321/'); a.fill('#gn','Los del bar'); a.click('#cr'); entra(a,'Pol',1); url=a.url; s(a,'casa')
    z=pag(url); entra(z,'Izan',5); 
    for d in range(int(sys.argv[1])):
        for g,nm in ((a,'pol'),(z,'izan')):
            if d: g.reload(); g.wait_for_selector('.tabs')
            for bt,fn in (('#je','jefe'),('#rt','reto')):
                if g.locator(bt).count():
                    g.click(bt); print(d,nm,fn)
                    if fn=='jefe':
                        time.sleep(1.5); pon(g,2); time.sleep(.6); s(g,'editor jefe'); g.click('#ok')
                    time.sleep(1); hoyo(g,fn); g.click('#s'); time.sleep(.8)
                    if g.locator('#ju,#tr').count()==0 and fn=='jefe': print('jefe no publicado',g.evaluate('__p.L.d[__p.L.hoy]?.jefe?.g')); g.reload(); g.wait_for_selector('.tabs')
            g.click('#ju')
            for h in range(3): hoyo(g,f'd{d} {nm} h{h}' if h<2 else None); time.sleep(.4); (h==0 and d==0 and s(g,'fin')); g.click('#s')
            g.wait_for_selector('#tr',timeout=8000); 
            if nm=='izan' : time.sleep(.6); s(g,'casa tras jugar')
            g.click('#tr'); time.sleep(1.8); pon(g); g.fill('#ms','Toma ya, pringao'); time.sleep(.5); 
            if d<2: s(g,'editor')
            g.click('#ok'); time.sleep(.8); print(d,nm,g.evaluate('JSON.stringify([__p.L.d[__p.L.hoy].r[__p.L.yo].g,__p.L.manana.length])'))
        a.request.get('http://localhost:4321/avanza')
    a.reload(); a.wait_for_selector('.tabs'); a.click('[data-p=sem]'); time.sleep(.5); s(a,'semana'); a.click('[data-p=yo]'); time.sleep(2); s(a,'bola')
    b.close()
w=8; 
for k in range(0,len(shots),w):
    q=shots[k:k+w]; im=Image.new('RGB',(1560,844*((len(q)+3)//4)))
    for i in range(len(q)): im.paste(Image.open(f'/tmp/s{k+i}.png').resize((390,844)),((i%4)*390,(i//4)*844))
    im.save(f'/tmp/h{k//w}.png'); print(k//w,q)
