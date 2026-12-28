import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Git can check out the same JavaScript with LF or CRLF. Leave images byte-for-byte intact.
export function mark(file){
  const data=file.endsWith('.js')?readFileSync(file,'utf8').replaceAll('\r\n','\n'):readFileSync(file);
  return createHash('sha1').update(data).digest('hex').slice(0,12);
}
