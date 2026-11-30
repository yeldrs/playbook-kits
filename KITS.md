# Kits

Un kit est un ensemble de fichiers prêts à installer, figé par un tag. L'agent compare le « Quand l'utiliser » de chaque kit à `CADRAGE.md` et ne propose que ceux qui s'appliquent (exception : le backlog est évalué sur tout projet). Un kit s'installe tel quel par défaut ; tout écart est justifié et listé dans le rapport.

## Kit : backlog (v5)

**Quand l'utiliser :** tout projet. L'agent l'évalue toujours (`prompts/02-mise-en-place.md`, étape 3, BACKLOG) et dit s'il apporte une valeur ajoutée et quelles règles du projet il contredit. Le dépôt le porte seul ; Notion est une option.

**Ce qu'il fait :** convention `docs/BACKLOG.md` (epics, tâches B-xxx à identifiant stable, statuts, dépendances, jalons), règles multi-agents (inbox, branche en description, merge commits), archive des tâches finies dans `docs/BACKLOG_ARCHIVE.md`, contrôle `backlog-check` au pre-commit, fin de tâche `/done` pour tout agent (`tools/done.js`, skill généré pour chaque agent depuis `tools/skills/done.md` par `tools/agents-sync.js`). Réglages dans `tools/kit.config.json`. Dossier : `_playbook/backlog-sync/v5/`. Détails et limites : son `README.md`.

### Vérifier
- [ ] Depuis `_playbook/backlog-sync/v5/` : `sha256sum -c SHA256SUMS`. Sous Windows sans `sha256sum` : comparer `Get-FileHash -Algorithm SHA256 <fichier>` (PowerShell) ou `certutil -hashfile <fichier> SHA256` (cmd) à la ligne de `SHA256SUMS`. Une ligne qui n'est pas OK arrête l'installation.

### Installer
- [ ] Suivre le tableau et les étapes du README du kit. Rien d'écrasé, rien de supprimé sans accord. Dans `tools/kit.config.json`, `agents` reprend l'agent principal et les autres agents de `_playbook/local/SESSION.md`.
- [ ] Remplir `docs/BACKLOG.md` depuis le suivi existant et `CADRAGE.md`, sans inventer (tableau de couverture, « prop., à valider »).
- [ ] Contrôles dans le dépôt jetable puis dans le projet : `node tools/agents-sync.js --check`, `node tools/backlog-check.js` et `node tools/notion-ref.js backlog-list` sans erreur. Mesurer `npm run lint` ou équivalent avant et après (ajouter `tools/**` aux ignores si ESLint). Ne jamais modifier les fichiers d'outils et les hooks du kit (SHA-256 identiques) ; `kit.config.json` et `tools/skills/done.md` s'adaptent. `_playbook/` est linté tant qu'il est dans le projet : ne pas l'ajouter aux ignores versionnés.
- [ ] STOP utilisateur : `git config core.hooksPath .githooks`.

### Option Notion (sur accord)
- [ ] `"notion": true` dans `tools/kit.config.json`, puis la section « Option Notion » du README du kit. Actions réservées à l'utilisateur : créer les deux intégrations, exporter `NOTION_REF_GENERIC_TOKEN` et `NOTION_REF_PROJECT_TOKEN`. L'agent n'écrit jamais un token.

### Anciennes versions
- [ ] Ne pas installer `backlog-sync/v3` ni `v4` (remplacés par v5 ; une installation existante se met à jour par `prompts/04-mise-a-jour.md`), ni `v1`, ni `v2` (son `install-hooks.sh` bascule `core.hooksPath` sur `tools/hooks` et coupe le contrôle du backlog et l'anti-signature). Ils restent dans le dépôt pour référence.

## Kit : anti-attribution (v2)

**Quand l'utiliser :** tout projet où des agents IA committent. Appliqué par l'étape 6 de la mise en place via `prompts/03-anti-attribution.md`. Dossier : `_playbook/anti-attribution/v2/` (README, SHA256SUMS). Remplace v1 (qui refusait les messages citant un fichier de config d'agent réel, comme `opencode.json`) : ne pas installer v1.

### Installer
- [ ] Vérifier `SHA256SUMS`, copier selon le README du kit, fusionner `settings.json` si Claude Code est utilisé, chaîner les hooks existants.
- [ ] Tester dans un dépôt jetable avant le premier commit dans le vrai (hook et audit), puis supprimer le jetable.
- [ ] STOP utilisateur : `git config core.hooksPath .githooks` si pas déjà fait.

### Rapport final
- [ ] Fichiers installés, écarts au kit (chacun justifié), ce qui n'a pas été testé.

**Limites :** les refus `Bash` du fragment de settings ne valent que pour Claude Code et sont un frein, pas une garde. Le réglage d'attribution des autres agents n'est pas vérifié : le hook fait foi.

## Faire évoluer un kit

Une évolution = un nouveau dossier de version (`backlog-sync/v6/`), un nouveau tag, et une mise à jour de ce fichier et des versions en vigueur dans `tools/kit-check.js`. Les agents installent la version indiquée ici, jamais `main`.
