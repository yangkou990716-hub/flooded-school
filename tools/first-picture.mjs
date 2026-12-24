// xvfb-run -a node tools/first-picture.mjs wide|tall out.png : the still picture of the first staircase that index.html shows while the school is on its way. Made again whenever the start or the light of the first staircase changes:
// then python3 -c "from PIL import Image; Image.open('out.png').convert('RGB').save('web/data/first-wide.jpg',quality=84,optimize=True,progressive=True)"
import {open} from './fake.mjs'; const [,,kind='wide',out='/tmp/first.png']=process.argv,tall=kind==='tall',g=await open({w:tall?1000:1920,h:tall?1200:800,areas:[]}),{P,R}=g.fs;
for(let i=0;i<4;i++) g.tick(1/60); const s={here:'main',p:[...P.cam],yaw:P.yaw,pitch:P.pitch,fov:tall?1.35:1.13}; console.log(kind,JSON.stringify(s),JSON.stringify(g.shot(out,s)),'marks',JSON.stringify(g.fs.marks)); process.exit(0);
