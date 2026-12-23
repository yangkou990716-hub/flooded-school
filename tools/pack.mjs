// web/data/*.bin -> web/data/*.js, so a shared page can load its light like any other script
import fs from 'fs'; const d=new URL('../web/data/',import.meta.url).pathname; for(const n of ['main','k2','k3','k4','r1','r2','r3']){ const b=fs.readFileSync(d+n+'.bin'); fs.writeFileSync(d+n+'.js','export default "'+b.toString('base64')+'";\n'); console.log(n,b.length); }
