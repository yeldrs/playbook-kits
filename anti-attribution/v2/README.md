# Kit : anti-attribution (v2)

Empêche les signatures d'outil IA (trailers, mentions, noms d'outil ou de modèle) dans les commits, en 4 couches, quel que soit l'agent qui commite.

**Statut : v2 remplace v1.** v1 refusait tout message qui citait un fichier de config d'agent (`opencode.json`, `.opencode/`, `.codex/`…), ce qui bloquait les commits légitimes d'un projet qui utilise ces agents. v2 :
- ne compte pas comme mention un chemin qui existe dans le dépôt (suivi, indexé, ou touché par un commit de la plage auditée) ;
- garde la liste des noms dans `tools/audit-attribution.js` et accepte des noms en plus dans `_local/forbidden-names.txt` (non versionné, un nom par ligne) ;
- fait le contrôle du hook `commit-msg` dans le script (`--commit-msg <fichier>`) : une seule logique pour le hook et l'audit.

Testé dans un dépôt jetable : 24 messages (chemins réels acceptés, y compris `chemin:ligne` et un fichier supprimé indexé ; noms, trailers et chemins inexistants refusés ; nom ajouté localement refusé), hook réel, audit de plage, référence manquante (code 2), `--history`.

## Fichiers et destination
| Source | Destination |
| --- | --- |
| githooks/commit-msg | .githooks/commit-msg (si un commit-msg existe : enchaîner) |
| tools/audit-attribution.js | tools/audit-attribution.js |
| claude/settings.fragment.json | à FUSIONNER dans .claude/settings.json, si Claude Code est utilisé (ne rien écraser) |

SHA-256 dans `SHA256SUMS`. Vérifier avant d'installer, depuis ce dossier : `sha256sum -c SHA256SUMS` (Windows : voir `KITS.md`).

## Couches
1. Réglage de l'outil : `attribution.commit` et `attribution.pr` vides (Claude Code, par le fragment). Autres agents : chercher la clé équivalente dans la documentation de la version installée, sinon « non retrouvé » et les hooks font foi.
2. Consigne dans le fichier d'instructions racine (lu par tous les agents), 2 lignes : « Messages de commit neutres : aucun trailer Co-Authored-By ou équivalent, aucune mention d'outil ou de modèle. Le hook commit-msg refuse ; ne le contourne jamais. »
3. Hook : `git config core.hooksPath .githooks`, à lancer par l'utilisateur. Sous Windows : `git update-index --chmod=+x .githooks/commit-msg`.
4. Audit : `node tools/audit-attribution.js <tag-de-départ>` (défaut `pre-playbook`). Code 0 si rien, 1 si constat, 2 si la référence manque. `--history` compte l'historique antérieur sans jamais le réécrire.

## Exceptions (ancrées, minimales)
- Chemins réels du dépôt : `opencode.json`, `.codex/config.toml:12`, `.claude/settings.json` sont acceptés s'ils existent. Un chemin inventé reste refusé.
- Sujet de merge d'une branche agent : `Merge branch 'agent/<slug>'` ou `Merge pull request #N from <compte>/agent/<slug>`. Seuls les trailers et signatures y sont vérifiés.
- Noms de branche `agent/<outil>-<slug>` : acceptés par l'audit.
- Une portée de commit du type `(claude)` reste refusée : utiliser une portée neutre.

## Venir de v1
Remplacer `.githooks/commit-msg` et `tools/audit-attribution.js` par ceux de v2 (le hook v1 avait sa propre liste ; si le projet l'a enrichie, reporter les noms ajoutés dans `_local/forbidden-names.txt`). Le fragment de settings est identique.

## Limites
- Les refus `Bash` du fragment ne valent que pour Claude Code et sont un frein, pas une garde : un autre outil ou un `core.hooksPath` modifié dans un terminal les contourne.
- Un nom d'outil qui est aussi un chemin réel du dépôt passe dans un message : c'est voulu, le message parle alors du fichier.
- Certains contextes (stores, contrats, droits d'auteur) exigent de déclarer l'usage d'une IA : vérifier avant de publier.
