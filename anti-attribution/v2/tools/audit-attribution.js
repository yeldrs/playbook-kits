#!/usr/bin/env node
'use strict';
// Audit anti-attribution : messages, metadonnees et code des commits d'une plage, ou un seul message.
// Usage : node tools/audit-attribution.js [base] [--history]
//         node tools/audit-attribution.js --commit-msg <fichier>   (appele par le hook commit-msg)
//   base      : reference exclue de la plage (defaut : pre-playbook). Plage = base..HEAD.
//   --history : compte seulement les signatures de l'historique jusqu'a base (jamais de reecriture).
// Sortie : code 0 si aucun constat, 1 sinon, 2 si la reference est introuvable.
// Un nom d'outil qui fait partie d'un chemin reel du depot (fichier suivi ou dans le commit, ou l'un
// de ses dossiers) n'est pas une mention : aucune liste d'outils a tenir a jour. Le code d'un fichier
// dont le chemin contient un nom d'outil (sa config) n'est pas balaye.
// Noms en plus, propres au projet : _local/forbidden-names.txt (non versionne), un par ligne.
// Exceptions (2 motifs ancres, aucune pour les trailers ni pour le code) :
//   nom de branche  ^agent/[a-z0-9]+-[a-z0-9-]+$
//   sujet de merge  ^Merge branch 'agent/[a-z0-9-]+'$
//                   ^Merge pull request #[0-9]+ from [A-Za-z0-9_.-]+/agent/[a-z0-9-]+$
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const args = process.argv.slice(2);
const history = args.includes('--history');
const msgIdx = args.indexOf('--commit-msg');
const base = args.find((a, i) => !a.startsWith('--') && (msgIdx < 0 || i !== msgIdx + 1)) || 'pre-playbook';

const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const RE_BRANCH = /^agent\/[a-z0-9]+-[a-z0-9-]+$/;
const RE_MERGE = [
  /^Merge branch 'agent\/[a-z0-9-]+'$/,
  /^Merge pull request #[0-9]+ from [A-Za-z0-9_.-]+\/agent\/[a-z0-9-]+$/,
];
// Signatures : partout, sans exception.
const SIGNATURES = [
  [/^\s*co-authored-by\s*:/im, 'trailer Co-Authored-By'],
  [/^\s*claude-session\s*:/im, 'trailer Claude-Session'],
  [/^\s*generated-by\s*:/im, 'trailer Generated-By'],
  [/generated (with|by)/i, 'mention de generation automatique'],
  [/noreply@anthropic\.com/i, 'adresse noreply de fournisseur'],
];
// Noms d'outil ou de modele, plus ceux du projet (_local/forbidden-names.txt).
const BASE_NAMES = ['claude', 'anthropic', 'opencode', 'openai', 'chatgpt', 'copilot', 'gemini', 'codex', 'sonnet', 'opus', 'haiku', 'fable', 'gpt-?[0-9]'];
let extra = [];
try {
  extra = fs.readFileSync('_local/forbidden-names.txt', 'utf8').split(/\r?\n/)
    .map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => l.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
} catch (e) { /* fichier optionnel */ }
const NAMES = new RegExp(`(^|[^a-z0-9])(${[...BASE_NAMES, ...extra].join('|')})([^a-z0-9]|$)`, 'i');

// Chemins reels : fichiers suivis, fichiers du commit en cours (ajouts, modifications, suppressions)
// et tous leurs dossiers.
function realPaths() {
  const set = new Set();
  let files = [];
  try { files = files.concat(git(['ls-files', '-z']).split('\0')); } catch (e) { /* hors depot */ }
  try { files = files.concat(git(['diff', '--cached', '--name-only', '-z']).split('\0')); } catch (e) { /* rien */ }
  // Audit d'une plage : aussi les chemins touches dans la plage, y compris supprimes depuis.
  if (msgIdx < 0 && !history) {
    try { files = files.concat(git(['log', `${base}..HEAD`, '--name-only', '--format=', '-z']).split(/[\0\n]/)); } catch (e) { /* plage invalide : signalee plus bas */ }
  }
  for (const f of files.filter(Boolean)) {
    set.add(f);
    const parts = f.split('/');
    for (let i = 1; i < parts.length; i++) {
      const d = parts.slice(0, i).join('/');
      set.add(d); set.add(d + '/');
    }
  }
  return set;
}
let PATHS = null;
// Retire du texte les mots qui designent un chemin reel ; le reste est verifie.
function withoutPaths(text) {
  if (!PATHS) PATHS = realPaths();
  return text.split(/(\s+)/).map((w) => {
    let t = w.replace(/^[`"'(\[{<]+|[`"')\]}>,;!?]+$/g, '').replace(/\.$/, '');
    t = t.replace(/:\d+(:\d+)?$/, '').replace(/^\.\//, '').replace(/\*.*$/, '');
    if (t && /[./]/.test(t) && (PATHS.has(t) || PATHS.has(t.replace(/\/$/, '')))) return ' ';
    return w;
  }).join('');
}
// Fichiers qui decrivent legitimement les outils : la config d'un outil (son nom est dans le chemin),
// les hooks, les documents, les outils du kit qui citent les agents.
const CODE_SKIP = /^(\.githooks\/|AGENTS\.md$|docs\/|tools\/audit-attribution\.js$|tools\/agents-sync\.js$|tools\/kit\.config\.json$|package-lock\.json$)/;
const skipFile = (f) => CODE_SKIP.test(f) || NAMES.test(f);

// Mode message seul (hook commit-msg).
if (msgIdx >= 0) {
  const file = args[msgIdx + 1];
  if (!file || !fs.existsSync(file)) process.exit(0);
  let raw = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const cut = raw.indexOf('# ------------------------ >8 ------------------------');
  if (cut >= 0) raw = raw.slice(0, cut);
  const body = raw.split('\n').filter((l) => !l.startsWith('#')).join('\n');
  const subject = body.split('\n')[0];
  const fail = (why) => {
    console.error(`commit-msg : message refuse (${why}). Reecris un message neutre, sans trailer ni nom d'outil ou de modele. Un chemin du depot (par exemple un fichier de config) peut etre cite tel quel.`);
    process.exit(1);
  };
  for (const [re, label] of SIGNATURES) if (re.test(body)) fail(label);
  const text = RE_MERGE.some((r) => r.test(subject)) ? body.split('\n').slice(1).join('\n') : body;
  if (NAMES.test(withoutPaths(text))) fail('nom d\'outil ou de modele');
  process.exit(0);
}


try {
  git(['rev-parse', '--verify', '--quiet', `${base}^{commit}`]);
} catch (e) {
  console.error(`Reference introuvable : ${base}. Passer le tag ou le commit de depart en argument.`);
  process.exit(2);
}

const findings = [];
const add = (where, what) => findings.push(`${where} : ${what}`);

function parseLog(range) {
  const SEP = '\u001e';
  const out = git(['log', range, `--format=%H%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1f%B${SEP}`]);
  return out
    .split(SEP)
    .map((s) => s.replace(/^\n/, ''))
    .filter((s) => s.trim())
    .map((r) => {
      const [hash, an, ae, cn, ce, msg] = r.split('\u001f');
      return { hash, an, ae, cn, ce, msg: msg || '' };
    });
}

if (history) {
  const commits = parseLog(base);
  const count = (re) => commits.filter((c) => re.test(c.msg)).length;
  console.log(`Historique jusqu'a ${base} : ${commits.length} commits`);
  console.log(`  Co-Authored-By : ${count(/^\s*co-authored-by\s*:/im)}`);
  console.log(`  Claude-Session : ${count(/^\s*claude-session\s*:/im)}`);
  console.log('  (compte seulement, jamais reecrit)');
  process.exit(0);
}

// Messages et metadonnees.
const commits = parseLog(`${base}..HEAD`);
for (const c of commits) {
  const id = c.hash.slice(0, 7);
  const subject = c.msg.split('\n')[0];
  const mergeOk = RE_MERGE.some((r) => r.test(subject));
  for (const [re, label] of SIGNATURES) if (re.test(c.msg)) add(`${id} message`, label);
  const text = mergeOk ? c.msg.split('\n').slice(1).join('\n') : c.msg;
  if (NAMES.test(withoutPaths(text))) add(`${id} message`, 'nom d\'outil ou de modele');
  for (const [k, v] of [['auteur', `${c.an} <${c.ae}>`], ['committer', `${c.cn} <${c.ce}>`]]) {
    if (NAMES.test(v) || /noreply@anthropic\.com/i.test(v)) add(`${id} ${k}`, `metadonnee suspecte (${v})`);
  }
}

// Noms de branches (locales et distantes).
for (const b of git(['branch', '-a', '--format=%(refname:short)']).split('\n').filter(Boolean)) {
  const name = b.replace(/^origin\//, '');
  if (RE_BRANCH.test(name)) continue;
  if (NAMES.test(name)) add(`branche ${b}`, 'nom d\'outil ou de modele');
}

// Code : lignes ajoutees entre base et HEAD (diff net), hors fichiers d'instructions et de documentation.
const diff = git(['diff', base, 'HEAD', '--unified=0', '--no-color']);
let file = '';
for (const line of diff.split('\n')) {
  if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
  if (!line.startsWith('+') || line.startsWith('+++')) continue;
  const text = line.slice(1);
  for (const [re, label] of SIGNATURES) if (re.test(text)) add(`code ${file}`, label);
  if (!skipFile(file) && NAMES.test(withoutPaths(text))) add(`code ${file}`, `nom d'outil ou de modele : ${text.trim().slice(0, 80)}`);
}

console.log(`Plage ${base}..HEAD : ${commits.length} commits audites`);
if (findings.length) {
  for (const f of findings) console.log(`  ! ${f}`);
  console.log(`${findings.length} constat(s)`);
  process.exit(1);
}
console.log('Aucun constat.');
