// node .claude/skills/verify/check.mjs <places...|all> [--walk minutes]
// Runs the repo's own checks side by side and fails only on what known.json does not already list.
import fs from 'fs';
import os from 'os';
import path from 'path';
import {spawn} from 'child_process';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../../..');
const known = JSON.parse(fs.readFileSync(path.join(here, 'known.json')));

const args = process.argv.slice(2);
const w = args.indexOf('--walk');
const walk = w < 0 ? 0 : +args.splice(w, 2)[1];
if ((!args.length && !walk) || Number.isNaN(walk)) {
  console.log('usage: check.mjs <places...|all> [--walk minutes]');
  process.exit(2);
}

const run = (tool, ...a) => new Promise(done => {
  const t = Date.now();
  let out = '';
  const p = spawn('node', ['tools/' + tool + '.mjs', ...a], {cwd: root});
  p.stdout.on('data', d => out += d);
  p.stderr.on('data', d => out += d);
  p.on('close', code => done({tool, a, out, code, s: Math.round((Date.now() - t) / 1000)}));
});

// How many faults a tool found. null: its output was not understood, which must count as a failure.
const count = {
  fit: o => / clear\s*$/m.test(o) ? 0 : (o.match(/ meets /g) || []).length || null,
  reach: o => {
    if (!/ways on/.test(o)) return null;
    const trap = +(o.match(/CANNOT COME BACK (\d+)/)?.[1] || 0);
    const miss = o.match(/(?<!DOORS )NOT REACHED: ([^|\n]*)/)?.[1].split(';').length || 0;
    const doors = o.match(/DOORS NOT REACHED ([^|\n]*)/)?.[1].split(',').length || 0;
    return trap + miss + doors;
  },
  ways: o => {
    const m = o.match(/4\/5\+: (\d+) (\d+)/);
    return m ? +m[1] + +m[2] : null;
  },
};

const rows = [];
let bad = 0;
const row = (name, r, n, k) => {
  const ok = n !== null && n <= k;
  if (!ok) bad++;
  const note = n === null ? 'could not run' : n > k ? `${n} faults, ${k} known` : n < k ? `${n} faults, ${k} known: lower known.json` : k ? `${n} known` : '';
  rows.push([ok ? 'ok  ' : 'FAIL', name.padEnd(18), (r.s + 's').padStart(5), note].join('  '));
  if (!ok) rows.push(...r.out.trim().split('\n').slice(-6).map(l => '        ' + l.slice(0, 600)));
};
// Tools that only say yes or no
const plain = (name, r) => row(name, r, r.code ? 1 : 0, 0);

const lint = await run('lint');
plain('lint', lint);

if (!lint.code) {
  const {ORDER} = await import(path.join(root, 'web/js/areas.js'));
  const every = ORDER.filter(n => !/^r\d$/.test(n)); // r1 to r3 are rooms inside main, with no ways of their own
  const places = args.includes('all') ? ['main', ...every.filter(n => n !== 'main')] : args;
  const jobs = places.flatMap(n => ['ways', 'reach', 'fit'].map(t => [t, n]));
  if (places.includes('stairwell')) jobs.unshift(['stairwell-check'], ['stairwell-cross']);
  // slow ones first, so that no core idles at the end
  const slow = j => (j[1] === 'stairwell' ? 0 : j[0] === 'fit' ? 2 : 1);
  jobs.sort((a, b) => slow(a) - slow(b));
  const res = [];
  let i = 0;
  const n = Math.max(1, Math.min(4, os.cpus().length));
  await Promise.all(Array.from({length: n}, async () => {
    while (i < jobs.length) res.push(await run(...jobs[i++]));
  }));
  res.sort((a, b) => (a.a[0] || '').localeCompare(b.a[0] || '') || a.tool.localeCompare(b.tool));
  for (const r of res) {
    if (!count[r.tool]) plain(r.tool, r);
    else row(r.tool + ' ' + r.a[0], r, count[r.tool](r.out), known[r.tool]?.[r.a[0]] || 0);
  }
  if (walk) plain('walk ' + walk + ' min', await run('walk', String(walk)));
}

console.log(rows.join('\n'));
console.log(bad ? `\n${bad} new failure(s)` : '\nnothing new is broken');
console.log('not checked here: how it looks, how fast it runs, how it sounds');
process.exit(bad ? 1 : 0);
