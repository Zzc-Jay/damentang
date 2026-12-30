// Stamp the browser entry last, after rebuilding any changed media. No runtime manifest request.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../damentang/huiyin/', import.meta.url));
const read = (name) => fs.readFileSync(path.join(root, name));
const text = (name) => read(name).toString('utf8').replace(/\r\n/g,'\n');
const files = fs.readdirSync(path.join(root,'art/web'), {recursive:true}).filter(f=>f.endsWith('.webp')).sort();
assert.equal(files.length, 57);
const art = createHash('sha256');
for (const file of files) art.update(file.replaceAll('\\','/')).update(read('art/web/' + file));
const rev = art.digest('hex').slice(0,12);
const audio = createHash('sha256');
for (const name of fs.readdirSync(path.join(root, 'sound')).filter(n => n.endsWith('.mp3')).sort())
  audio.update(name).update(read('sound/' + name));
const sound = audio.digest('hex').slice(0,12);
const html = text('index.html');
const updated = html.replace(/(name="huiyin-art" content=")[0-9a-f]{12}/, (_, tag) => tag + rev)
  .replace(/(name="huiyin-sound" content=")[0-9a-f]{12}/, (_, tag) => tag + sound)
  .replace(/((?:src=|href=|url\()"([\w./-]+\.(?:webp|css|js|woff2)))(?:\?v=[0-9a-f]{12})?"/g,
    (_, tag, file) => {
      if (file.startsWith('../')) return tag + '"';
      const hash = file.endsWith('.webp') ? rev : createHash('sha256')
        .update(file.endsWith('.woff2') ? read(file) : text(file)).digest('hex').slice(0,12);
      return tag + '?v=' + hash + '"';
    });
assert(updated.includes('content="' + rev + '"'));
if (process.argv.includes('--check')) assert(updated === html, 'Run web-version.mjs to update cache keys');
else if (updated !== html) fs.writeFileSync(path.join(root,'index.html'), updated);
console.log('Web release', rev, files.length, 'images');
