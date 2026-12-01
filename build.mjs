// Builds index.html from template.html + assets/projects.js (the downloaded project list).
// Run: node build.mjs
import fs from 'node:fs';
const dir = new URL('.', import.meta.url);
const raw = fs.readFileSync(new URL('assets/projects.js', dir), 'utf8');
const data = JSON.parse(raw.replace(/^window\.ODD_PROJECTS = /, '').replace(/;\s*$/, ''));
const html = fs.readFileSync(new URL('template.html', dir), 'utf8').replace('/*__DATA__*/', JSON.stringify(data));
fs.writeFileSync(new URL('index.html', dir), html);
console.log('index.html written:', data.length, 'projects,', data.reduce((n, p) => n + p.media.length, 0), 'media');
