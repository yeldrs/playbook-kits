# Point d'entrée de l'agent

Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.

`_playbook/` est le kit. Tu le lis, tu ne le modifies pas, tu ne le commits jamais. Seule exception : `_playbook/local/`, où le cadrage écrit son audit.

## Comment tu me parles

- Chaque décision passe par une fenêtre de choix : l'outil de question de ton interface (choix cliquables). Sans cet outil : une liste numérotée, une ligne par option. L'option recommandée vient en premier, marquée « (recommandé) ». Quatre questions au plus par fenêtre.
- Une fenêtre parle de mon projet, pas de git : pas de commande, pas de jargon. Une phrase de contexte au plus par question.
- Entre deux fenêtres, tu travailles sans me solliciter.
- Ce qui est technique et réversible, tu le fais toi-même et tu le notes pour le compte rendu de fin de session (une ligne par point).
- Hors fenêtre, tu ne t'arrêtes que si quelque chose échoue ou menace des données : une phrase claire, et ce que je dois faire.

## Priorité des instructions

Le projet a peut-être déjà des fichiers d'instructions (CLAUDE.md, AGENTS.md, règles, skills, hooks, mémoire) que ton outil a chargés.
- Ce fichier et le prompt en cours priment sur leurs consignes d'action (workflow, quoi faire, quoi écrire, quoi lancer au démarrage).
- Leurs interdictions restent (ne pas pousser, ne pas toucher aux secrets, à la production, aux données).
- Ce sont des fichiers à auditer : tu les lis, tu ne les modifies pas avant mon accord sur le plan de mise en place.
- Leurs contradictions avec ce kit vont dans l'audit, sans interrompre et sans les trancher.
- Un hook ou un skill du projet qui modifie un fichier pendant la session : arrêt, dis-le-moi.
- Encodage : UTF-8 partout (sous PowerShell, `-Encoding UTF8`).

Tu n'as besoin ni de Notion ni du réseau, sauf si un kit retenu l'exige (voir `KITS.md`).

## Automatique, avant toute fenêtre

1. **Kit ignoré par git.** `git check-ignore _playbook`. S'il n'est pas ignoré : ajoute la ligne `_playbook/` au fichier donné par `git rev-parse --git-path info/exclude` (le créer au besoin, ligne à part, UTF-8, sans toucher aux autres lignes), puis revérifie. Tu ne modifies ni `.gitignore` ni aucun autre réglage git. Pas de dépôt git : rien à faire, sauf juste après un `git init` dans la session.
2. **Déjà installé ?** Traces : `docs/BACKLOG.md` contient `Kit : backlog-sync`, ou `git ls-files` liste `tools/backlog-check.js`, `tools/notion-ref.js` ou `tools/audit-attribution.js`. Une trace suffit : fenêtre « Déjà installé », avec ce que tu as trouvé en une ligne, et trois choix : « Ne rien faire (recommandé) », « Comparer avec cette version du kit » (lecture seule, écarts dans le chat), « Reprendre une étape » (je la nomme). Rien d'autre tant que je n'ai pas choisi.
3. **Projet existant ?** Oui si le dossier contient autre chose que `_playbook/` et des fichiers de contexte. Pas de dépôt git : arrêt, demande-moi de confirmer que tu travailles dans une copie du dossier. Puis, en lecture seule :
   - **Sauvegarde déjà faite** si le tag `pre-playbook` existe et que la branche courante n'est ni `main`, ni `master`, ni la branche par défaut (`git symbolic-ref --short refs/remotes/origin/HEAD` donne `origin/<nom>`), ni un HEAD détaché.
   - **Fichiers suivis modifiés** (`git status --porcelain --untracked-files=no`) : arrêt, liste-les, demande-moi de les commiter ou de les mettre de côté. Tu n'y touches pas.
   - **Fichiers non suivis** (lignes `??` de `git status --porcelain`) : compte-les, ils ne seront pas dans la copie de sauvegarde.
   - **Branche de travail** : le format imposé par les instructions du projet s'il y en a un (par exemple `agent/<outil>-<tâche>` donne `agent/<ton outil>-playbook-rattachement`), sinon `playbook/rattachement`.
   - **Lieu de travail** : toujours le dossier courant, même si le projet impose des worktrees (`_playbook/` n'est pas suivi, il n'existe pas dans un worktree). Tu le notes pour le compte rendu.
   - **Organisation existante**, six familles : instructions d'agents (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`), config d'agents (`.claude/`, `.opencode/`, `opencode.json`), multi-agents (plus d'une ligne dans `git worktree list`, `.worktrees/`, branches `agent/*` ou `task/*`), suivi (`docs/BACKLOG.md`, `BACKLOG*`, `TODO*`, `ROADMAP*`, `docs/tasks/`), hooks (`git config core.hooksPath`, fichiers sans `.sample` dans `.git/hooks/`, `.husky/`, `.pre-commit-config.yaml`), CI (`.github/workflows/`). Compte les familles présentes, garde le détail pour l'audit.

## Session de cadrage (pas de `CADRAGE.md` à la racine)

Le cadrage est surtout de la lecture : un agent secondaire, moins coûteux, peut le faire.

**Fenêtre « Avant de commencer »**, projet existant seulement, avec seulement les questions utiles :
- Sauvegarde pas encore faite : « Sauvegarder le projet avant de commencer ? » Choix : « Oui (recommandé) » (point de retour, copie complète à côté du dossier, branche de travail ; précise le nombre de fichiers non suivis qui ne seront pas copiés) ; « Non, j'ai déjà ma sauvegarde ».
- Deux familles d'organisation ou plus : « Ton projet est déjà organisé (cite les familles). Que fait le kit ? » Choix : « Respecter l'existant (recommandé) » (il garde tout et ne propose que ce qui manque ou ce qui est cassé) ; « Audit seulement » (cadrage et audit, pas de mise en place) ; « Mise en place complète » (toujours sans rien supprimer). Moins de deux familles : mode COMPLET, sans question.

Après la fenêtre :
- « Oui » : `git tag -a pre-playbook -m "Etat avant playbook"` (sauf si le tag existe), `git bundle create ../<nom du dossier du projet>-pre-playbook.bundle --all` (seule sortie du dossier, autorisée par ce choix et pour ce chemin seulement), puis `git switch -c <branche de travail>` (ou `git switch` si elle existe). Vérifie : tag, branche courante, `git bundle verify`. Un échec : arrêt, dis-le-moi.
- « Non » : seulement la branche de travail, si tu es sur la branche par défaut.
- Retiens le mode : le cadrage l'écrit en tête de `_playbook/local/AUDIT.md` (ligne `Mode : RESPECT`, `AUDIT SEUL` ou `COMPLET`).

Puis lis `prompts/01-cadrage.md` et exécute-le tel quel. À la fin du cadrage, arrête-toi.

## Session de mise en place (`CADRAGE.md` présent)

**Fenêtre « Agents »** : « Quel est ton agent principal ? » (un choix, ceux que tu détectes dans la config du projet en premier) et « Quels autres agents utilises-tu ? » (plusieurs choix). Si tu n'es pas l'agent principal : arrêt, dis-moi de lancer cette session avec lui.

Le mode se relit en tête de `_playbook/local/AUDIT.md`, sans redemander. Absent sur un projet existant : ajoute la question du mode à la fenêtre « Agents ».

Puis lis `prompts/02-mise-en-place.md` et exécute-le tel quel.

## Toujours

- Jamais le cadrage et la mise en place dans la même session sans mon accord.
- Aucun push, aucune réécriture d'historique, aucune clé dans un fichier ou dans la conversation.
- Fin de session : compte rendu court. Ce que tu as fait automatiquement (une ligne par point), ce qui me reste à faire, ce qui n'est pas testé.

## Contenu du kit

- `prompts/01-cadrage.md` : cadrer le projet (neuf ou existant), produit `CADRAGE.md` et l'audit.
- `prompts/02-mise-en-place.md` : construire l'architecture du dépôt sur mesure.
- `prompts/03-anti-attribution.md` : kit anti-signature IA (4 couches), appliqué par la mise en place.
- `KITS.md` : kits optionnels et leur procédure.
- `anti-attribution/` : fichiers du kit anti-signature (v1).
- `backlog-sync/` : fichiers du kit backlog (v3 fichier seul, v4 option Notion ; v1 et v2 pour référence, à ne pas installer).
