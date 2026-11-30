# Point d'entrée de l'agent

Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.

`_playbook/` est le kit. Tu le lis, tu ne le modifies pas, tu ne le commits jamais. Seule exception : `_playbook/local/`, où le cadrage écrit son audit.

## Comment tu me parles

- Chaque décision passe par une fenêtre de choix : l'outil de question de ton interface (choix cliquables). Sans cet outil : une liste numérotée, une ligne par option. L'option recommandée vient en premier, marquée « (recommandé) ». Trois choix au plus par question : les cas rares passent par ma réponse libre, que tu suis. Quatre questions au plus par fenêtre.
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

0. **Bon dossier.** Le dossier courant doit être la racine du projet : celle qui contient `_playbook/`, et, s'il y a un dépôt git, `git rev-parse --show-toplevel`. Sinon : arrêt, une phrase, et la commande pour relancer l'agent depuis la racine (chemin exact).
1. **Kit ignoré par git.** `git check-ignore _playbook`. S'il n'est pas ignoré : ajoute la ligne `_playbook/` au fichier donné par `git rev-parse --git-path info/exclude` (le créer au besoin, ligne à part, UTF-8, sans toucher aux autres lignes), puis revérifie. Tu ne modifies ni `.gitignore` ni aucun autre réglage git. Pas de dépôt git : rien à faire, sauf juste après un `git init` dans la session.
2. **Déjà installé ?** Traces : `docs/BACKLOG.md` contient `Kit : backlog-sync`, ou `git ls-files` liste `tools/backlog-check.js`, `tools/done.js`, `tools/notion-ref.js` ou `tools/audit-attribution.js`. Une trace suffit :
   - **Analyse déjà faite** (`_playbook/local/MAJ.md` existe, `Mode : mettre à jour`) : pas de fenêtre « Déjà installé ». Tu es l'agent principal : `prompts/04-mise-a-jour.md`, étape 4. Sinon : fenêtre « Mise à jour à lancer » (GO avec l'agent principal, ou « Plus tard »).
   - **Sinon**, fenêtre « Déjà installé », avec ce que tu as trouvé en une ligne, et la question « Que faire ? » : « Mettre à jour / réparer (recommandé) » ; « Auditer » (tableau des écarts sans rien modifier, puis la fenêtre « Suite de l'audit ») ; « Ne rien faire ». Si `_playbook/local/SESSION.md` ne donne pas l'agent principal, dans la même fenêtre : « Quel est ton agent principal ? » (celui qui appliquera la mise à jour) et « Quels autres agents utilises-tu ? », puis écris `SESSION.md` (`Mode : RESPECT` sur un projet déjà équipé). Ensuite : lis `prompts/04-mise-a-jour.md` et exécute-le (analyse, puis application par l'agent principal). Rien d'autre tant que je n'ai pas répondu.
3. **Projet existant ?** Oui si le dossier contient autre chose que `_playbook/` et des fichiers de contexte. Pas de dépôt git : arrêt, demande-moi de confirmer que tu travailles dans une copie du dossier. Puis, en lecture seule :
   - **Sauvegarde déjà faite** si le tag `pre-playbook` existe et que la branche courante n'est ni `main`, ni `master`, ni la branche par défaut (`git symbolic-ref --short refs/remotes/origin/HEAD` donne `origin/<nom>`), ni un HEAD détaché.
   - **Fichiers suivis modifiés** (`git status --porcelain --untracked-files=no`) : arrêt, liste-les, demande-moi de les commiter ou de les mettre de côté. Tu n'y touches pas.
   - **Fichiers non suivis** (lignes `??` de `git status --porcelain`) : compte-les, ils ne seront pas dans la copie de sauvegarde.
   - **Branche de travail** : le format imposé par les instructions du projet s'il y en a un (par exemple `agent/<outil>-<tâche>` donne `agent/<ton outil>-playbook-rattachement`), sinon `playbook/rattachement`.
   - **Lieu de travail** : toujours le dossier courant, même si le projet impose des worktrees (`_playbook/` n'est pas suivi, il n'existe pas dans un worktree). Tu le notes pour le compte rendu.
   - **Organisation existante**, six familles : instructions d'agents (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`), config d'agents (`.claude/`, `.opencode/`, `opencode.json`), multi-agents (plus d'une ligne dans `git worktree list`, `.worktrees/`, branches `agent/*` ou `task/*`), suivi (`docs/BACKLOG.md`, `BACKLOG*`, `TODO*`, `ROADMAP*`, `docs/tasks/`), hooks (`git config core.hooksPath`, fichiers sans `.sample` dans `.git/hooks/`, `.husky/`, `.pre-commit-config.yaml`), CI (`.github/workflows/`). Compte les familles présentes, garde le détail pour l'audit.

## Session de cadrage (pas de `CADRAGE.md` à la racine)

Le cadrage est surtout de la lecture : un agent secondaire, moins coûteux, peut le faire.

**Fenêtre « Avant de commencer »**, avec seulement les questions utiles :
- Toujours : « Quel est ton agent principal ? » (celui qui fera la mise en place ; un choix, ceux que tu détectes dans la config du projet en premier) et « Quels autres agents utilises-tu ? » (plusieurs choix, « Aucun » possible).
- Projet existant, sauvegarde pas encore faite : « Sauvegarder le projet avant de commencer ? » Choix : « Oui (recommandé) » (point de retour, copie complète à côté du dossier, branche de travail ; précise le nombre de fichiers non suivis qui ne seront pas copiés) ; « Non, j'ai déjà ma sauvegarde ».
- Projet existant, deux familles d'organisation ou plus : « Ton projet est déjà organisé (cite les familles). Que fait le kit ? » Choix : « Respecter l'existant (recommandé) » (il garde tout et ne propose que ce qui manque ou ce qui est cassé) ; « Audit seulement » (cadrage et audit, pas de mise en place) ; « Mise en place complète » (toujours sans rien supprimer). Moins de deux familles : mode COMPLET, sans question. Projet neuf : mode COMPLET.

Après la fenêtre :
- « Oui » : `git tag -a pre-playbook -m "Etat avant playbook"` (sauf si le tag existe), `git bundle create ../<nom du dossier du projet>-pre-playbook.bundle --all` (seule sortie du dossier, autorisée par ce choix et pour ce chemin seulement), puis `git switch -c <branche de travail>` (ou `git switch` si elle existe). Vérifie : tag, branche courante, `git bundle verify`. Un échec : arrêt, dis-le-moi.
- « Non » : seulement la branche de travail, si tu es sur la branche par défaut.
- Écris `_playbook/local/SESSION.md`, en UTF-8 : `Mode : RESPECT`, `AUDIT SEUL` ou `COMPLET` ; `Agent principal : <nom>` ; `Autres agents : <noms ou aucun>`.
- Puis `node _playbook/tools/kit-check.js --depart` (état de départ du dossier et de la branche, gardé dans `_playbook/local/`).

Puis lis `prompts/01-cadrage.md` et exécute-le tel quel.

**Contrôle du cadrage**, dès que `CADRAGE.md` est écrit : `node _playbook/tools/kit-check.js --cadrage`. Un fichier signalé : arrêt, liste-le-moi, tu n'y touches plus sans mon accord.

**Fenêtre « Cadrage terminé »**, après ce contrôle. En contexte, trois lignes au plus : ce qui est fait, où, ce qui n'est pas commité. Tu ne proposes pas de faire la mise en place toi-même. Mode AUDIT SEUL : pas de question, la session s'arrête là. Sinon, une question :
- « GO : lancer la mise en place avec <agent principal> dans un nouveau terminal (recommandé) » ;
- « Plus tard » : donne la commande à copier, en une ligne.

Sur GO : voir « Lancer l'agent principal » ci-dessous.

## Session de mise en place (`CADRAGE.md` présent)

1. **Contexte.** Relis `_playbook/local/SESSION.md` (mode, agent principal, autres agents), sans redemander. Fichier absent (cadrage fait avec un kit plus ancien) : reprends le mode de la ligne `Mode :` en tête de `_playbook/local/AUDIT.md` s'il y en a une, puis fenêtre « Agents » avec seulement ce qui manque (agent principal, autres agents, mode s'il n'a pas été trouvé sur un projet existant), et écris `SESSION.md`.
2. **Bon agent ?** Si tu n'es pas l'agent principal, tu ne fais pas la mise en place. Fenêtre « Mise en place à lancer » : une phrase de contexte, puis « GO : lancer la mise en place avec <agent principal> dans un nouveau terminal (recommandé) » ou « Plus tard » (commande à copier). Sur GO : voir « Lancer l'agent principal ».
3. **Mode audit seul.** Si le mode est AUDIT SEUL : fenêtre « Mode audit seul » : « Garder l'audit seul (recommandé) » (rien d'autre, fin de session), « Passer à la mise en place en respectant l'existant », « Passer à la mise en place complète ». Un changement de mode est écrit dans `SESSION.md`.
4. **Mise en place.** Tu es l'agent principal : lis `prompts/02-mise-en-place.md` et exécute-le tel quel.

## Lancer l'agent principal

Ouvre un nouveau terminal dans le dossier du projet, qui lance l'agent principal avec le prompt `Lis _playbook/START.md et suis-le.` :
- Claude Code : `claude "Lis _playbook/START.md et suis-le."` (session interactive avec prompt initial).
- Autre agent : vérifie dans sa documentation comment lui passer un prompt au démarrage. Introuvable : « Plus tard ».
- Windows : nouvelle fenêtre PowerShell, par exemple `Start-Process powershell -WorkingDirectory <dossier du projet> -ArgumentList "-NoExit -Command claude 'Lis _playbook/START.md et suis-le.'"` (depuis un autre shell, passe par `powershell.exe`). macOS : `osascript -e 'tell application "Terminal" to do script "cd <dossier du projet> && claude \"Lis _playbook/START.md et suis-le.\""'`. Linux : « Plus tard ».
- Le lancement échoue ou tes permissions l'interdisent : donne la commande à copier. Puis arrête la session.

## Toujours

- Jamais le cadrage et la mise en place dans la même session sans mon accord.
- Tu ne modifies que ce que la tâche demande. Un outil ou un hook du kit ne se modifie jamais, même pour un détail : un besoin se note dans le compte rendu. Pas d'édition sans effet (commentaire, reformulation, mise en forme).
- Aucun push, aucune réécriture d'historique, aucune clé dans un fichier ou dans la conversation.
- Fin de session : compte rendu de six lignes au plus, dans la fenêtre de fin quand il y en a une. Ce que tu as fait automatiquement, ce qui me reste à faire, ce qui n'est pas testé.

## Contenu du kit

- `prompts/01-cadrage.md` : cadrer le projet (neuf ou existant), produit `CADRAGE.md` et l'audit.
- `prompts/02-mise-en-place.md` : construire l'architecture du dépôt sur mesure.
- `prompts/03-anti-attribution.md` : kit anti-signature IA (4 couches), appliqué par la mise en place.
- `prompts/04-mise-a-jour.md` : mettre à jour ou réparer une mise en place déjà faite, sans casser ce que le projet a adapté.
- `KITS.md` : kits optionnels et leur procédure.
- `tools/kit-check.js` : contrôle des éditions (cadrage limité à `CADRAGE.md`, outils et hooks du kit intacts, périmètre d'une mise à jour).
- `anti-attribution/` : fichiers du kit anti-signature (v2 ; v1 pour référence, à ne pas installer).
- `backlog-sync/` : fichiers du kit backlog (v5, tout agent, Notion en option ; v1 à v4 pour référence, à ne pas installer).
