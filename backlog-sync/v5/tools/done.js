#!/usr/bin/env node
'use strict';
// Étapes mécaniques de fin de tâche, les mêmes pour tous les agents. Le jugement (quelles tâches sont
// finies, quoi écrire) reste à l'agent, entre les deux phases.
// Usage : node tools/done.js start    tests du projet, reprise de Notion si activée
//         node tools/done.js finish   archive des tâches finies, contrôle, synchro Notion si activée,
//                                     contrôle des skills générés, message de commit proposé
// Réglages : tools/kit.config.json ("test" : commande de test ou null ; "notion" : true ou false).
// Code de sortie : 0 si tout va bien, 1 si un test ou un contrôle échoue. Ne commite et ne pousse jamais.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const CONFIG = path.join(ROOT, 'tools', 'kit.config.json');
const ARCHIVE = path.join(ROOT, 'docs', 'BACKLOG_ARCHIVE.md');
const phase = process.argv[2];

const cfg = fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')) : {};
const node = (args) => spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
const say = (s) => console.log(s);
const tail = (s, n = 8) => (s || '').trim().split('\n').slice(-n).join('\n');

function notionReady() {
  if (!cfg.notion) return false;
  try {
    const n = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'notion-ref.config.json'), 'utf8'));
    const env = n.profiles && n.profiles.project && n.profiles.project.tokenEnv;
    if (!env || !process.env[env]) { say(`Notion : option activée mais ${env || 'le token du profil project'} est absent, étape sautée.`); return false; }
    return true;
  } catch (e) {
    say(`Notion : config illisible (${e.message}), étape sautée.`);
    return false;
  }
}

function start() {
  let ok = true;
  if (cfg.test) {
    say(`Tests : ${cfg.test}`);
    const r = spawnSync(cfg.test, { cwd: ROOT, shell: true, encoding: 'utf8' });
    say(tail(r.stdout + r.stderr, 15));
    if (r.status !== 0) { say('Tests en échec : arrête-toi et dis-le.'); ok = false; }
    else say('Tests : OK');
  } else {
    say('Tests : aucune commande dans tools/kit.config.json ("test"), non lancés.');
  }
  if (notionReady()) {
    const r = node(['tools/notion-ref.js', 'backlog-pull', '--profile', 'project', '--apply']);
    say('Reprise Notion :');
    say(tail(r.stdout + r.stderr));
  }
  if (ok) say('Ensuite : passe à done les tâches finies dans docs/BACKLOG.md, puis node tools/done.js finish.');
  return ok;
}

const archivedRefs = (text) => {
  const out = new Map();
  for (const m of text.matchAll(/^###\s+(B-\d+)\s+·\s+(.+)$/gm)) out.set(m[1], m[2].trim());
  return out;
};

function finish() {
  let ok = true;
  const before = archivedRefs(fs.existsSync(ARCHIVE) ? fs.readFileSync(ARCHIVE, 'utf8') : '');

  let r = node(['tools/notion-ref.js', 'backlog-archive', '--apply']);
  if (r.status !== 0) { say('Archive : échec'); say(tail(r.stdout + r.stderr)); ok = false; }
  r = node(['tools/notion-ref.js', 'backlog-archive']);
  if (r.status === 0 && /B-\d+/.test(r.stdout)) { say('Archive : il reste des tâches à déplacer'); say(tail(r.stdout)); ok = false; }

  r = node(['tools/backlog-check.js']);
  say(`Contrôle du backlog : ${r.status === 0 ? 'OK' : 'ÉCHEC'}`);
  if (r.status !== 0) { say(tail(r.stdout + r.stderr, 15)); ok = false; }

  if (fs.existsSync(path.join(ROOT, 'tools', 'agents-sync.js'))) {
    r = node(['tools/agents-sync.js', '--check']);
    if (r.status !== 0) { say('Skills générés : écart'); say(tail(r.stdout + r.stderr)); ok = false; }
  }

  if (ok && notionReady()) {
    r = node(['tools/notion-ref.js', 'backlog-sync', '--profile', 'project', '--apply']);
    say(`Synchro Notion : ${r.status === 0 ? 'OK' : 'échec, à relancer (non bloquant)'}`);
    if (r.status !== 0) say(tail(r.stdout + r.stderr));
  }

  const after = archivedRefs(fs.existsSync(ARCHIVE) ? fs.readFileSync(ARCHIVE, 'utf8') : '');
  const done = [...after].filter(([ref]) => !before.has(ref));
  let msg = done.length === 1 ? `Termine ${done[0][0]} : ${done[0][1]}`
    : done.length > 1 ? `Termine ${done.map(([ref]) => ref).join(', ')}`
      : 'Met à jour le suivi';
  if (done.length > 1) msg += '\n\n' + done.map(([ref, t]) => `- ${ref} : ${t}`).join('\n');

  // Le message proposé passe par le hook commit-msg s'il existe.
  const hook = path.join(ROOT, '.githooks', 'commit-msg');
  if (fs.existsSync(hook)) {
    const tmp = path.join(os.tmpdir(), `done-msg-${process.pid}.txt`);
    fs.writeFileSync(tmp, msg + '\n');
    const h = spawnSync('sh', [hook, tmp], { cwd: ROOT, encoding: 'utf8' });
    fs.rmSync(tmp, { force: true });
    if (h.error) say('Message : hook commit-msg non lancé (sh introuvable), à vérifier au commit.');
    else if (h.status !== 0) { say(`Message refusé par le hook : ${tail(h.stderr, 2)}`); ok = false; }
  }
  say('Message de commit proposé (ne commite pas sans accord) :');
  say(msg.split('\n').map((l) => `  ${l}`).join('\n'));
  return ok;
}

if (phase === 'start') process.exit(start() ? 0 : 1);
if (phase === 'finish') process.exit(finish() ? 0 : 1);
console.log('Usage : node tools/done.js start | finish');
process.exit(2);
