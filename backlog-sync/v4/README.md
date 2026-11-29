# Kit : backlog, option Notion (v4)

Synchronise `docs/BACKLOG.md` avec une base Notion "Backlog", dans les deux sens, via deux intégrations Notion internes (lecture du playbook, écriture bornée à la copie du projet).

**Statut : v4 = option Notion de v2, refaite pour s'ajouter au kit backlog v3.** Prérequis : v3 installé (outils, `docs/BACKLOG.md`, `.githooks/pre-commit`). v4 n'apporte que ce qui manque à v3 pour Notion. Remplace v2 : v2 activait ses hooks par `core.hooksPath tools/hooks`, ce qui coupait `.githooks/` (contrôle du backlog de v3 et anti-signature). Testé dans un dépôt jetable (hooks, sans réseau). Synchro réelle avec Notion non testée dans ce parcours.

## Quand l'utiliser
Projet avec un backlog suivi dans Notion, sur accord, après le kit backlog v3. Jamais une condition du backlog.

## Prérequis
- Kit backlog v3 installé et `git config core.hooksPath .githooks` déjà fait.
- Node 18 ou plus, git.
- Une copie du playbook dans Notion avec une page racine pour le projet.
- Deux intégrations Notion internes créées à la main (impossible à automatiser) : `NOTION_REF_GENERIC_TOKEN` (lecture seule, partagée avec le root macro), `NOTION_REF_PROJECT_TOKEN` (lecture, écriture, commentaires, partagée avec la copie). Les tokens vont dans les variables d'environnement, jamais dans un fichier ni une note.

## Fichiers et destination
Les outils (`tools/notion-ref.js`, `tools/backlog-lib.js`, `tools/notion-ref.config.json`) sont ceux de v3, déjà installés : rien à copier.

| Source (ce dossier) | Destination (projet) |
| --- | --- |
| githooks/post-commit | .githooks/post-commit (si un post-commit existe : enchaîner, ne pas écraser) |
| claude/settings.fragment.json | à FUSIONNER dans .claude/settings.json (ne jamais écraser) |
| claude/skills/done/SKILL.md | .claude/skills/done/SKILL.md (remplace le /done de v3 : mêmes étapes, plus la reprise et la synchro Notion ; si le projet a modifié son /done, fusionner) |
| docs/NOTION_REF.md | docs/NOTION_REF.md |

Les SHA-256 sont dans `SHA256SUMS`. Vérifier avant d'installer, depuis ce dossier : `sha256sum -c SHA256SUMS` (Windows : voir `KITS.md`).

## Installation
1. Vérifier `SHA256SUMS`, copier selon le tableau. Sous Windows, rendre le hook exécutable pour git : `git update-index --chmod=+x .githooks/post-commit`.
2. Dans `tools/notion-ref.config.json` (installé par v3), remplacer `<ROOT_MACRO_ID>` et `<ROOT_COPIE_ID>`.
3. Dans l'en-tête de `docs/BACKLOG.md`, ajouter la ligne : `Option Notion : backlog-sync v4. Accès Notion et règles de l'agent : docs/NOTION_REF.md.` Le dépôt reste la source de vérité, Notion le miroir.
4. STOP utilisateur : créer les deux intégrations et exporter les deux variables. Aucun `core.hooksPath` à changer : le post-commit vit dans `.githooks/`, déjà actif.
5. Créer la base Backlog dans la copie (voir `node tools/notion-ref.js --help`, commande `create-db`), puis ajouter les relations `Parent` et `Sous-éléments` (limite connue).
6. Première synchro à la main, en essai à blanc puis `--apply` : `node tools/notion-ref.js backlog-sync --profile project`. Ne pas la laisser au hook : au-delà d'environ 150 lignes elle peut dépasser le timeout du hook (non testé, à vérifier).
7. Contrôle : `git config core.hooksPath` affiche toujours `.githooks`, et un commit lance pre-commit, commit-msg (si anti-signature) et post-commit.

## Limites connues
- `create-db ... backlog` ne crée pas les relations `Parent` et `Sous-éléments` : les ajouter à la main dans Notion ou via `write schema` après création.
- Le message d'erreur 403 parle de capacité manquante, ce qui peut tromper : vérifier d'abord que la page est partagée avec l'intégration.
- La version d'API Notion fixée dans la config (`2022-06-28`) est ancienne. Fonctionne dans le projet d'origine, non vérifié pour le reste.
- Références au-delà de B-999 non analysées.
- Sans token, le post-commit signale l'échec de synchro à chaque commit sans le bloquer.
- Anti-signature IA : `attribution.commit` et `attribution.pr` vides ne couvrent que Claude Code. Pour les autres agents, voir le kit anti-attribution.
