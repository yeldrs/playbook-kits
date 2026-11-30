# Kit : backlog (v5, tout agent, Notion en option)

Backlog dans le dépôt : `docs/BACKLOG.md`, identifiants stables, archive des tâches finies, contrôle avant commit, fin de tâche `/done`. Fonctionne avec n'importe quel agent de code, pas seulement Claude Code. Notion est un réglage, plus une version à part.

**Statut : v5 remplace v3 et v4.** Mêmes outils de backlog que v3 (seul `backlog-check.js` change : l'archive n'exige plus de statut sur ses titres d'epic, ce qui faisait échouer le contrôle dès le premier archivage). Ce qui change :
- la logique de `/done` vit dans un script, `tools/done.js`, lisible par tout agent ;
- le skill `/done` a une seule source, `tools/skills/done.md`. `tools/agents-sync.js` en génère un pointeur par agent (`.claude/skills/` pour Claude Code, `.agents/skills/` pour Codex et OpenCode, entre autres). Le pre-commit refuse un pointeur qui ne correspond plus à sa source ;
- Notion s'active par `"notion": true` dans `tools/kit.config.json`.

Testé dans un dépôt jetable : génération, contrôle et refus des pointeurs, conflit avec un ancien `/done` non généré, `/done` en deux phases (tests OK et en échec, archivage, deux archivages successifs, identifiant en double), hooks, Notion activé sans token. Synchro réelle avec Notion non testée dans ce parcours (code identique à v4).

## Prérequis
Node 18 ou plus, git.

## Fichiers et destination
| Source | Destination |
| --- | --- |
| tools/notion-ref.js | tools/notion-ref.js (sert aussi sans Notion : `backlog-list`, `backlog-archive`) |
| tools/backlog-lib.js | tools/backlog-lib.js |
| tools/backlog-check.js | tools/backlog-check.js |
| tools/notion-ref.config.json | tools/notion-ref.config.json (laisser les placeholders sans Notion) |
| tools/done.js | tools/done.js |
| tools/agents-sync.js | tools/agents-sync.js |
| tools/kit.config.json | tools/kit.config.json (réglages du projet : à adapter) |
| tools/skills/done.md | tools/skills/done.md (source du skill : le projet peut l'adapter) |
| tools/package.json | tools/package.json, seulement si le `package.json` racine a `"type": "module"` |
| githooks/pre-commit | .githooks/pre-commit (si un pre-commit existe : enchaîner, ne pas écraser) |
| githooks/post-commit | .githooks/post-commit (muet tant que Notion est désactivé ; si un post-commit existe : enchaîner) |
| docs/BACKLOG.md | docs/BACKLOG.md (gabarit, à remplir) |
| docs/NOTION_REF.md | docs/NOTION_REF.md, seulement avec Notion |
| claude/notion.settings.fragment.json | à FUSIONNER dans .claude/settings.json, seulement avec Notion et Claude Code (reprise Notion à l'ouverture de session) |

SHA-256 dans `SHA256SUMS`. Les fichiers d'outils et les hooks ne sont jamais modifiés. `kit.config.json` et `tools/skills/done.md` sont faits pour être adaptés.

## Réglages : `tools/kit.config.json`
| Clé | Rôle |
| --- | --- |
| `test` | commande de tests lancée par `/done` (par exemple `npm test`), `null` si aucune |
| `notion` | `true` active la reprise et la synchro Notion dans `/done` et le post-commit |
| `agents` | agents qui reçoivent un pointeur : `claude` (`.claude/skills/`) et `agents` (`.agents/skills/`, lu par Codex et OpenCode) |
| `agentDirs` | autres agents : `{ "nom": { "dir": ".dossier/skills" } }`, plus `"userOnly"` si l'outil a une clé « lancé seulement à la demande » |

## Installation
1. Vérifier `SHA256SUMS`, copier selon le tableau.
2. Régler `tools/kit.config.json` : commande de tests, agents utilisés (lire `_playbook/local/SESSION.md`).
3. Un `/done` existe déjà dans `.claude/skills/done/` ou ailleurs : reporter ce qu'il a de propre au projet dans `tools/skills/done.md`, puis supprimer l'ancien fichier (`agents-sync` refuse d'écraser un fichier qu'il n'a pas généré).
4. `node tools/agents-sync.js`, puis `node tools/agents-sync.js --check` : « à jour ».
5. Remplir `docs/BACKLOG.md` (epics, jalons, tâches) depuis le suivi existant et `CADRAGE.md`, sans inventer. Une priorité ou un jalon sans source est marqué « prop., à valider » dans la description.
6. Contrôles : `node tools/backlog-check.js` et `node tools/notion-ref.js backlog-list` sans erreur.
7. ESLint : ajouter `tools/**` aux ignores (outils en CommonJS). Mesurer le lint avant et après.
8. Hook : `git config core.hooksPath .githooks`, à lancer par l'utilisateur. Sous Windows : `git update-index --chmod=+x .githooks/pre-commit` (et `post-commit`).
9. Fichier d'instructions du projet : un pointeur vers les règles « Plusieurs agents » de `docs/BACKLOG.md` et une ligne « Fin de tâche : `node tools/done.js start`, puis `finish` (détail : `tools/skills/done.md`). »

## Option Notion
1. `"notion": true` dans `tools/kit.config.json`.
2. Dans `tools/notion-ref.config.json`, remplacer `<ROOT_MACRO_ID>` et `<ROOT_COPIE_ID>`.
3. Copier `docs/NOTION_REF.md` ; dans l'en-tête de `docs/BACKLOG.md`, ajouter : `Option Notion : activée. Accès et règles : docs/NOTION_REF.md.`
4. Claude Code : fusionner `claude/notion.settings.fragment.json` dans `.claude/settings.json`. Les autres agents font la reprise par `node tools/done.js start`.
5. STOP utilisateur : créer les deux intégrations Notion internes et exporter `NOTION_REF_GENERIC_TOKEN` (lecture seule, root) et `NOTION_REF_PROJECT_TOKEN` (lecture, écriture, commentaires, copie). L'agent n'écrit jamais un token.
6. Créer la base Backlog (`node tools/notion-ref.js --help`, commande `create-db`), puis les relations `Parent` et `Sous-éléments` à la main.
7. Première synchro à la main : `node tools/notion-ref.js backlog-sync --profile project` (essai à blanc), puis avec `--apply`.

## Venir de v3 ou v4
`prompts/04-mise-a-jour.md` s'en charge. En résumé : copier les nouveaux fichiers, remplacer `backlog-check.js`, créer `kit.config.json` (`notion: true` si v4 était installé), reporter les ajouts propres au projet de l'ancien `.claude/skills/done/SKILL.md` dans `tools/skills/done.md`, supprimer l'ancien, générer les pointeurs. Rien n'est perdu sans être listé.

## Limites
- Le parseur refuse : identifiants hors `E-xx` et `B-xxx`, clés hors `statut prio jalon deps description fiche fin`, epic sans `statut` dans `docs/BACKLOG.md`, `deps` non B-xxx.
- Le contrôle des B-xxx par rapport à `main` est ignoré si la branche `main` n'existe pas.
- Le pointeur `.claude/` porte `disable-model-invocation: true` (seul Claude Code le connaît). Les autres agents peuvent lancer `/done` d'eux-mêmes : la consigne de la source dit de ne le faire qu'à la demande.
- Un agent qui ne lit ni `.claude/skills/` ni `.agents/skills/` : l'ajouter dans `agentDirs` après avoir vérifié son dossier de skills dans sa documentation, sinon il suit la ligne du fichier d'instructions.
- Un pre-commit n'empêche pas `--no-verify` : voir le kit anti-attribution.
- Option Notion : limites de v4 (relations à créer à la main, version d'API ancienne, première synchro longue à lancer hors hook).
