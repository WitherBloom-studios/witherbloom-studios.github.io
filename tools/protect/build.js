/* Builds the public, protected copy of each game from its private source repo.
   node tools/protect/build.js <folder holding the source repos> [game ...]
   Needs the npm packages esbuild and typescript. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const esbuild = require('esbuild'), ts = require('typescript');
const site = path.resolve(__dirname, '../..'), cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'games.json'), 'utf8'));
const [srcRoot, ...only] = process.argv.slice(2);
if (!srcRoot) { console.error('Usage: node tools/protect/build.js <source folder> [game ...]'); process.exit(1); }
const NAME = '$WB';

/* Moves readable text out of the code into one encoded block. */
function hideStrings(code, module) {
  if (code.includes(NAME)) throw Error(NAME + ' is already used in the game');
  const f = ts.createSourceFile('g.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  if (f.parseDiagnostics.length) throw Error('Parse error: ' + ts.flattenDiagnosticMessageText(f.parseDiagnostics[0].messageText, ' '));
  const list = [], at = new Map(), edits = [];
  const ref = s => { if (!at.has(s)) { at.set(s, list.length); list.push(s); } return `${NAME}[${at.get(s)}]`; };
  const worth = s => s.length >= 4 && (/\s/.test(s) || s.length >= 10) && !(s.length > 4000 && !/\s/.test(s)) && !(s.length > 400 && (s.match(/[\d.,-]/g) || []).length > s.length * .5);
  const spaced = (a, b, t) => (/[\w$]/.test(code[a - 1] || '') ? ' ' : '') + t + (/[\w$]/.test(code[b] || '') ? ' ' : '');
  (function walk(n) {
    const p = n.parent;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const bad = ts.isExpressionStatement(p) || ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isTaggedTemplateExpression(p) || ts.isTypeOfExpression(p) ||
        ((ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isBindingElement(p)) && (p.name === n || p.propertyName === n));
      if (!bad && worth(n.text)) { const a = n.getStart(f), b = n.end; edits.push([a, b, spaced(a, b, ref(n.text))]); }
      return;
    }
    if (ts.isTemplateExpression(n) && !ts.isTaggedTemplateExpression(p)) {
      const h = n.head; if (worth(h.text)) edits.push([h.getStart(f) + 1, h.end - 2, '${' + ref(h.text) + '}']);
      for (const s of n.templateSpans) { const l = s.literal, tail = l.kind === ts.SyntaxKind.TemplateTail; if (worth(l.text)) edits.push([l.getStart(f) + 1, l.end - (tail ? 1 : 2), '${' + ref(l.text) + '}']); }
    }
    ts.forEachChild(n, walk);
  })(f);
  edits.sort((a, b) => b[0] - a[0]);
  const parts = []; let end = code.length;
  for (const [a, b, t] of edits) { parts.push(code.slice(b, end), t); end = a; }
  parts.push(code.slice(0, end)); let out = parts.reverse().join('');
  const raw = Buffer.from(JSON.stringify(list)), seed = crypto.createHash('sha256').update(raw).digest().readUInt32LE(0) | 1; let k = seed;
  for (let i = 0; i < raw.length; i++) { k = Math.imul(k, 1103515245) + 12345 | 0; raw[i] ^= k >>> 16; }
  const dec = `const ${NAME}=(()=>{let k=${seed},s=atob("${raw.toString('base64')}"),n=s.length,b=new Uint8Array(n);for(let i=0;i<n;i++){k=Math.imul(k,1103515245)+12345|0;b[i]=s.charCodeAt(i)^k>>>16}return JSON.parse(new TextDecoder().decode(b))})();`;
  if (module) { const imports = []; out = out.replace(/^(?:import(?:[^"';]*from)?\s*["'][^"']+["'];)+/, m => { imports.push(m); return ''; }); return imports.join('') + dec + out; }
  const st = /^\s*(["'])use strict\1;?/.exec(out); if (st) out = out.slice(st[0].length);
  return `(()=>{${st ? '"use strict";' : ''}${dec}${out}\n})();`;
}

/* Runs first. Stops the game anywhere but the official site, a phone app, a downloaded copy or a local test. */
const lock = title => `
{ const L = location, h = L.hostname, ok = x => ${JSON.stringify(cfg.allowedHosts)}.includes(x) || /^(localhost|127\\.[\\d.]+|10\\.[\\d.]+|192\\.168\\.[\\d.]+|\\[::1\\]|.+\\.local)$/.test(x);
  let bad = /^https?:$/.test(L.protocol) && !ok(h);
  try { const a = L.ancestorOrigins; if (a && a.length && /^https?:/.test(a[0]) && !ok(new URL(a[0]).hostname)) bad = true; } catch (e) { }
  if (bad) {
    document.documentElement.innerHTML = '<head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unofficial copy</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#141118;color:#f3eee6;font:18px/1.5 system-ui;text-align:center"><div style="padding:24px;max-width:26em"><h1 style="font-size:26px">This is an unofficial copy</h1><p>' + ${JSON.stringify(title)} + ' belongs to Witherbloom Studios. Play the real one, free:</p><p><a target="_top" style="color:#ffc978" href="${cfg.official}">Open the official page</a></p></div></body>';
    throw new Error('Unofficial copy');
  } }
`;
const year = new Date().getFullYear();
const notice = t => `${t} © ${year} Witherbloom Studios. All rights reserved. Do not copy, re-upload or redistribute. Official copy: ${cfg.official}`;

function shrink(code, module) {
  return esbuild.transformSync(code, { minify: true, target: 'esnext', charset: 'utf8', legalComments: 'none', loader: 'js', ...(module ? { format: 'esm' } : {}) }).code.trim();
}
/* Scripts are joined inside one function so their shared names can be shortened too. */
const wrapped = code => { const strict = /^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*["']use strict["']/.test(code);
  const r = shrink(`(()=>{${strict ? '"use strict";' : ''}${code}\n})();`); const m = /^\(\(\)=>\{([\s\S]*)\}\)\(\);?$/.exec(r); if (!m) throw Error('Unexpected build shape'); return m[1]; };

function build(id, g) {
  const src = path.join(srcRoot, g.repo), files = execFileSync('git', ['-C', src, 'ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8'); const used = new Set, classic = [], mods = [], keep = [];
  const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)], last = tags[tags.length - 1];
  for (const m of tags) {
    const s = /\bsrc="([^"]+)"/.exec(m[1]);
    if (/importmap/.test(m[1])) { keep.push(m[0]); continue; }
    if (s && (/^https?:/.test(s[1]) || /three\.min/.test(s[1]))) { keep.push(m[0]); continue; }
    if (s) used.add(s[1]);
    (/type="module"/.test(m[1]) ? mods : classic).push(s ? fs.readFileSync(path.join(src, s[1]), 'utf8') : m[2]);
  }
  const safe = c => c.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  const js = `<script>${safe(hideStrings(wrapped(classic.map((c, i) => i ? c : c).join('\n;\n').replace(/^/, () => /^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)*["']use strict["']/.test(classic[0]) ? '"use strict";' + lock(g.title) : lock(g.title))), false))}</script>` +
    mods.map(c => `<script type="module">${safe(hideStrings(shrink(c, true), true))}</script>`).join('');
  let i = 0; html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (m, a, b, off) => { const x = off === last.index ? js : ''; return keep.includes(m) ? m + x : x; });
  html = html.replace(/<!--(?!\[)[\s\S]*?-->/g, '').replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, c, z) => a + esbuild.transformSync(c, { loader: 'css', minify: true, target: 'esnext', charset: 'utf8' }).code.trim() + z)
    .replace(/<head>/, () => `<head>\n<!-- ${notice(g.title)} -->\n<meta name="copyright" content="© ${year} Witherbloom Studios. All rights reserved.">`);
  const stamp = crypto.createHash('sha256').update(html).digest('hex').slice(0, 8);
  for (const out of g.out || [id]) {
    const dir = path.join(site, out); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (const f of files) {
      if (used.has(f) || /^(README|readme)|^\.|(^|\/)\./.test(f) || (g.skip || []).some(s => f === s || (s.endsWith('/') && f.startsWith(s)))) continue;
      const to = path.join(dir, f); fs.mkdirSync(path.dirname(to), { recursive: true });
      if (f === 'index.html') fs.writeFileSync(to, html);
      else if (f === 'sw.js') fs.writeFileSync(to, `/* ${notice(g.title)} */\n` + worker(fs.readFileSync(path.join(src, f), 'utf8'), used, stamp));
      else if (/\.js$/.test(f) && !/three/.test(f)) throw Error(`${id}: ${f} is not loaded by index.html. Add it to "skip" or handle it.`);
      else if (/\.css$/.test(f)) fs.writeFileSync(to, `/* ${notice(g.title)} */\n` + esbuild.transformSync(fs.readFileSync(path.join(src, f), 'utf8'), { loader: 'css', minify: true, target: 'esnext', charset: 'utf8' }).code);
      else fs.copyFileSync(path.join(src, f), to);
    }
  }
  console.log(`${id}: ${(html.length / 1024).toFixed(0)} KB page`);
}
/* The offline helper: drop scripts that are now inside the page, and give every build its own cache name so players get updates. */
function worker(s, used, stamp) {
  s = s.replace(/,?\s*\.\.\.\[[^\]]*\]\.map\(n => `js\/\$\{n\}\.js`\)/, ", 'js/three.min.js'");
  for (const u of used) for (const q of [`"${u}"`, `'${u}'`]) s = s.split(', ' + q).join('').split(',' + q).join('');
  let hit = 0; s = s.replace(/^(const \w+\s*=\s*')([a-z]+(?:-road)?)(?:-v?\d+)?'/m, (m, a, n) => { hit++; return `${a}${n}-${stamp}'`; });
  if (!hit) throw Error('No cache name found in sw.js');
  const pre = /^const \w+\s*=\s*'([a-z-]+-)[0-9a-f]{8}'/m.exec(s)[1], v = /^const (\w+)/m.exec(s)[1];
  s = s.replace(/k\.filter\(x=>x!==V\)/, `k.filter(x=>x.startsWith('${pre}')&&x!==V)`);
  if (!s.includes('caches.keys')) s = s.replace('e.waitUntil(self.clients.claim())', `e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('${pre.slice(0, -1)}') && n !== ${v}).map(n => caches.delete(n)))).then(() => self.clients.claim()))`);
  new Function(s); return esbuild.transformSync(s, { minify: true, target: 'esnext' }).code;
}
for (const [id, g] of Object.entries(cfg.games)) if (!only.length || only.includes(id)) build(id, g);
