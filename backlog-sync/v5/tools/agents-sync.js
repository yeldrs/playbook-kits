#!/usr/bin/env node
'use strict';
// Génère les skills de chaque agent depuis une source unique : tools/skills/<nom>.md.
// Usage : node tools/agents-sync.js          écrit les fichiers générés
//         node tools/agents-sync.js --check  vérifie seulement (code 1 si un fichier diffère)
// Agents : liste "agents" de tools/kit.config.json. Connus : claude (.claude/skills), agents (.agents/skills,
// standard ouvert lu par plusieurs outils). Un autre dossier s'ajoute dans "agentDirs" :
//   "agentDirs": { "<nom>": { "dir": "<dossier>/skills", "userOnly": { "<clé>": <valeur> } } }
// Un fichier cible qui n'a pas la marque de génération n'est jamais écrasé : il est signalé.
// Fins de ligne : écrit en LF, compare sans tenir compte des CR.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'tools', 'skills');
const CONFIG = path.join(ROOT, 'tools', 'kit.config.json');
const check = process.argv.includes('--check');

const KNOWN = {
  claude: { dir: '.claude/skills', userOnly: { 'disable-model-invocation': true } },
  agents: { dir: '.agents/skills', userOnly: null },
};

const marker = (name) =>
  `<!-- Généré par tools/agents-sync.js depuis tools/skills/${name}.md : modifier la source, puis lancer node tools/agents-sync.js. -->`;
const MARK_RE = /<!-- Généré par tools\/agents-sync\.js depuis tools\/skills\/[^ ]+\.md/;

function readConfig() {
  if (!fs.existsSync(CONFIG)) return { agents: ['claude', 'agents'], agentDirs: {} };
  const c = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  return { agents: c.agents || ['claude', 'agents'], agentDirs: c.agentDirs || {} };
}

function parseSource(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path.relative(ROOT, file)} : en-tête --- manquant`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^"(.*)"$/, '$1');
  }
  if (!meta.name || !meta.description) throw new Error(`${path.relative(ROOT, file)} : name et description sont obligatoires`);
  return { meta, body: m[2].replace(/^\n+/, '') };
}

const scalar = (v) =>
  typeof v === 'boolean' || typeof v === 'number' ? String(v)
    : /^[\w ,.()'àâçéèêëîïôûùüÿœ«»’-]+$/i.test(v) && !/: /.test(v) ? v
      : JSON.stringify(v);

function render(src, agent) {
  const lines = ['---', `name: ${scalar(src.meta.name)}`, `description: ${scalar(src.meta.description)}`];
  if (src.meta['user-invoked-only'] === 'true' && agent.userOnly) {
    for (const [k, v] of Object.entries(agent.userOnly)) lines.push(`${k}: ${scalar(v)}`);
  }
  lines.push('---', '', marker(src.meta.name), '', src.body.replace(/\s+$/, ''), '');
  return lines.join('\n');
}

const norm = (s) => s.replace(/\r/g, '');
const cfg = readConfig();
const problems = [];
let written = 0;

if (!fs.existsSync(SRC)) {
  console.log('agents-sync : pas de dossier tools/skills, rien à faire.');
  process.exit(0);
}
const sources = fs.readdirSync(SRC).filter((f) => f.endsWith('.md')).sort();

for (const name of cfg.agents) {
  const agent = cfg.agentDirs[name] || KNOWN[name];
  if (!agent || !agent.dir) { problems.push(`agent "${name}" inconnu : ajoute son dossier dans agentDirs de tools/kit.config.json`); continue; }
  const expected = new Set();
  for (const f of sources) {
    let src;
    try { src = parseSource(path.join(SRC, f)); } catch (e) { problems.push(e.message); continue; }
    const target = path.join(ROOT, agent.dir, src.meta.name, 'SKILL.md');
    const rel = path.relative(ROOT, target).split(path.sep).join('/');
    expected.add(src.meta.name);
    const want = render(src, agent);
    const have = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
    if (have !== null && !MARK_RE.test(have)) {
      problems.push(`${rel} existe sans la marque de génération : non écrasé (fusionne-le dans tools/skills/${f}, puis supprime-le)`);
      continue;
    }
    if (have !== null && norm(have) === norm(want)) continue;
    if (check) { problems.push(`${rel} ${have === null ? 'manque' : 'diffère de sa source'} : lance node tools/agents-sync.js`); continue; }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, want);
    written++;
    console.log(`agents-sync : ${rel} ${have === null ? 'créé' : 'mis à jour'}`);
  }
  // Fichiers générés dont la source a disparu : signalés, jamais supprimés.
  const dir = path.join(ROOT, agent.dir);
  if (fs.existsSync(dir)) {
    for (const d of fs.readdirSync(dir)) {
      const t = path.join(dir, d, 'SKILL.md');
      if (!expected.has(d) && fs.existsSync(t) && MARK_RE.test(fs.readFileSync(t, 'utf8'))) {
        problems.push(`${agent.dir}/${d}/SKILL.md est généré mais sa source tools/skills/${d}.md n'existe plus : à supprimer à la main si voulu`);
      }
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`agents-sync : ${p}`);
  process.exit(1);
}
console.log(check ? 'agents-sync : à jour.' : `agents-sync : ${written} fichier(s) écrit(s).`);
