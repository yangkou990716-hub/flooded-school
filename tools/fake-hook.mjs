// FAKE=1 xvfb-run -a node --import ./tools/fake-hook.mjs tools/<any tool that opens page.mjs> : the same tool, in the pretended browser of fake.mjs instead of a real Chrome
import {registerHooks} from 'module'; registerHooks({resolve:(s,c,next)=>/(^|\/)page\.mjs$/.test(s)&&!/fake-page/.test(s)?next(s.replace(/page\.mjs$/,'fake-page.mjs'),c):next(s,c)});
