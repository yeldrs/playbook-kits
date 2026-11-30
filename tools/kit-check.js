#!/usr/bin/env node
// Contrôle des éditions faites par l'agent, lancé depuis la racine du projet :
//   node _playbook/tools/kit-check.js --depart           début de session : état de départ du dossier
//   node _playbook/tools/kit-check.js --cadrage          fin du cadrage : seul CADRAGE.md a changé depuis le départ
//   node _playbook/tools/kit-check.js --lecture          fin d'une analyse : rien n'a changé depuis le départ
//   node _playbook/tools/kit-check.js [--fix]            outils et hooks installés identiques au kit
//   node _playbook/tools/kit-check.js --since <commit> [--fix]
//                                                        en plus : fichiers modifiés depuis <commit> hors périmètre
// Comparaison sans tenir compte des fins de ligne. --fix remet un outil du kit modifié et retire d'un hook
// les lignes de commentaire ajoutées ; il ne touche jamais au reste. Code 0 : rien à signaler. Code 1 : écart.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const KIT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const fix = args.includes('--fix');
const sinceIdx = args.indexOf('--since');
const since = sinceIdx >= 0 ? args[sinceIdx + 1] : null;

const git = (a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : null);
const say = (s) => console.log(`kit-check : ${s}`);

// Versions en vigueur (KITS.md). Outils : jamais modifiés. Hooks : identiques, ou enchaînés avec un hook du projet.
const TOOLS = {
  'tools/notion-ref.js': 'backlog-sync/v5/tools/notion-ref.js',
  'tools/backlog-lib.js': 'backlog-sync/v5/tools/backlog-lib.js',
  'tools/backlog-check.js': 'backlog-sync/v5/tools/backlog-check.js',
  'tools/done.js': 'backlog-sync/v5/tools/done.js',
  'tools/agents-sync.js': 'backlog-sync/v5/tools/agents-sync.js',
  'tools/package.json': 'backlog-sync/v5/tools/package.json',
  'tools/audit-attribution.js': 'anti-attribution/v2/tools/audit-attribution.js',
};
const HOOKS = {
  '.githooks/pre-commit': 'backlog-sync/v5/githooks/pre-commit',
  '.githooks/post-commit': 'backlog-sync/v5/githooks/post-commit',
  '.githooks/commit-msg': 'anti-attribution/v2/githooks/commit-msg',
};
// Ce qu'une mise à jour du kit (prompts/04) peut modifier. Le reste demande l'accord du propriétaire.
const PERIMETER = [
  ...Object.keys(TOOLS), ...Object.keys(HOOKS),
  'tools/kit.config.json', 'tools/notion-ref.config.json', /^tools\/skills\//,
  'docs/BACKLOG.md', 'docs/BACKLOG_ARCHIVE.md', 'docs/NOTION_REF.md', /^docs\/tasks\//, /^docs\/archive\//,
  'CLAUDE.md', 'AGENTS.md', '.cursorrules', '.github/copilot-instructions.md',
  '.claude/settings.json', /^\.claude\/skills\//, /^\.agents\/skills\//, '.gitattributes',
];
const inPerimeter = (f) => PERIMETER.some((p) => (typeof p === 'string' ? p === f : p.test(f)));

let problems = 0;
const problem = (s) => { problems++; say(s); };

// Cadrage : état du dossier (fichiers modifiés ou non suivis, avec l'empreinte de leur contenu) pris au début de
// la session par --depart, comparé à la fin par --cadrage. L'agent n'y écrit que CADRAGE.md (et _playbook/local/).
const SNAPSHOT = path.join(KIT, 'local', 'etat-depart.txt');
function state() {
  const crypto = require('crypto');
  const out = {};
  for (const l of git(['status', '--porcelain', '--untracked-files=all']).split('\n').filter(Boolean)) {
    const f = l.slice(3).replace(/^"|"$/g, '');
    if (f.startsWith('_playbook/')) continue;
    let h = 'absent';
    try { h = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 16); } catch (e) { /* supprimé */ }
    out[f] = `${l.slice(0, 2)} ${h}`;
  }
  try { out['(branche)'] = `${git(['rev-parse', '--abbrev-ref', 'HEAD']).trim()} ${git(['rev-parse', 'HEAD']).trim()}`; } catch (e) { /* pas de commit */ }
  return out;
}
if (args.includes('--depart')) {
  fs.mkdirSync(path.dirname(SNAPSHOT), { recursive: true });
  fs.writeFileSync(SNAPSHOT, JSON.stringify(state(), null, 1));
  say('état de départ enregistré.');
  process.exit(0);
}
if (args.includes('--cadrage') || args.includes('--lecture')) {
  const allowed = args.includes('--cadrage') ? ['CADRAGE.md'] : [];
  if (!fs.existsSync(SNAPSHOT)) { console.error('kit-check : pas d\'état de départ (lance --depart au début de la session)'); process.exit(2); }
  const before = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  const now = state();
  for (const f of new Set([...Object.keys(before), ...Object.keys(now)])) {
    if (allowed.includes(f) || before[f] === now[f]) continue;
    problem(allowed.length
      ? `modifié pendant le cadrage : ${f} (le cadrage n'écrit que CADRAGE.md : arrête-toi et dis-le, ne corrige rien sans accord)`
      : `modifié pendant l'analyse : ${f} (l'analyse est en lecture seule : arrête-toi et dis-le, ne corrige rien sans accord)`);
  }
  if (!problems) say(allowed.length ? 'cadrage : seul CADRAGE.md a changé.' : 'analyse : aucun fichier du projet modifié.');
  process.exit(problems ? 1 : 0);
}

for (const [dest, src] of Object.entries(TOOLS)) {
  const mine = read(dest);
  if (mine === null) continue; // absent : relevé par l'inventaire, pas ici
  const kit = read(path.join(KIT, src));
  if (mine === kit) continue;
  if (fix) { fs.writeFileSync(dest, kit); say(`${dest} remis identique à ${src} (un outil du kit ne se modifie jamais)`); }
  else problem(`${dest} diffère de ${src} : un outil du kit ne se modifie jamais. Relance avec --fix, et signale le besoin dans le compte rendu.`);
}

const meaningful = (l) => l.trim() !== '' && !l.trim().startsWith('#');
for (const [dest, src] of Object.entries(HOOKS)) {
  const mine = read(dest);
  if (mine === null) continue;
  const kit = read(path.join(KIT, src));
  if (mine === kit) continue;
  const kitCode = kit.split('\n').filter(meaningful);
  const mineLines = mine.split('\n');
  const missing = kitCode.filter((l) => !mineLines.includes(l));
  const kitSet = new Set(kit.split('\n'));
  const extraCode = mineLines.filter((l) => meaningful(l) && !kitSet.has(l));
  if (missing.length) {
    problem(`${dest} : ${missing.length} ligne(s) du kit absente(s) (${src}), par exemple « ${missing[0].trim()} ». À réparer.`);
  } else if (!extraCode.length) {
    // Seulement des commentaires ou lignes vides en plus : édition inutile.
    if (fix) { fs.writeFileSync(dest, kit); say(`${dest} remis identique à ${src} (seuls des commentaires avaient été ajoutés)`); }
    else problem(`${dest} : seuls des commentaires ajoutés par rapport à ${src}, édition inutile. Relance avec --fix.`);
  } else {
    say(`${dest} : enchaîné avec un hook du projet (${extraCode.length} ligne(s) en plus), règles du kit présentes.`);
  }
}

if (fs.existsSync('tools/agents-sync.js')) {
  try { execFileSync('node', ['tools/agents-sync.js', '--check'], { stdio: 'pipe' }); }
  catch (e) { problem('skills générés : écart avec tools/skills/ (lance node tools/agents-sync.js).'); }
}

if (since) {
  let changed = [];
  try {
    // Fichiers suivis seulement : un fichier non suivi d'avant la session n'est pas une édition de l'agent.
    changed = git(['diff', '--name-only', `${since}`]).split('\n').filter((f) => f && !f.startsWith('_playbook/'));
  } catch (e) {
    console.error(`kit-check : référence ${since} introuvable`);
    process.exit(2);
  }
  for (const f of [...new Set(changed)]) {
    if (!inPerimeter(f)) problem(`hors périmètre de la mise à jour : ${f} (à remettre dans son état, sauf accord du propriétaire)`);
  }
}

if (!problems) say('rien à signaler.');
process.exit(problems ? 1 : 0);
