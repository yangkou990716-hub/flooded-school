// web/data/*.js -> web/data/*.bin, which the offline tools read. The .bin files are not kept in the repository.
import fs from 'fs'; const d=new URL('../web/data/',import.meta.url).pathname; for(const f of fs.readdirSync(d)) if(f.endsWith('.js')){ const m=fs.readFileSync(d+f,'latin1').match(/"([^"]*)"/); fs.writeFileSync(d+f.replace(/js$/,'bin'),Buffer.from(m[1],'base64')); console.log(f); }
