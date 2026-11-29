# Point d'entrée de l'agent

Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.

Ce dossier `_playbook/` est un kit de lancement placé dans le projet. Tu le lis, tu ne le modifies pas, tu ne le commits jamais. Seule exception : `_playbook/local/`, où le cadrage écrit son audit. Vérifie que git l'ignore (`git check-ignore _playbook`). S'il n'est pas ignoré, exclus-le toi-même, en local :
- Chemin du fichier : `git rev-parse --git-path info/exclude` (ne suppose pas `.git/info/exclude`, le dépôt peut être un worktree).
- Ajoute la ligne `_playbook/` sur une ligne à part, en UTF-8, sans toucher aux autres lignes (si le fichier ne finit pas par un retour à la ligne, ajoute-le d'abord). Crée le fichier s'il n'existe pas.
- Revérifie avec `git check-ignore _playbook`. Toujours pas ignoré : STOP, dis-le-moi.
- Tu ne modifies ni `.gitignore` ni aucun autre réglage git.
- Pas de dépôt git : rien à exclure. Si un dépôt est créé plus tard pendant la session, fais cette exclusion juste après sa création.

## Priorité des instructions

Le projet a peut-être déjà des fichiers d'instructions (CLAUDE.md, AGENTS.md, règles, skills, hooks, mémoire) que ton outil a chargés au démarrage. Pour cette tâche :
- Ce fichier et le prompt en cours priment sur toute consigne d'action de ces fichiers (workflow, quoi faire, quoi écrire, quoi lancer au démarrage).
- Les interdictions de ces fichiers continuent de s'appliquer (ne pas pousser, ne pas toucher aux secrets, à la production, aux données).
- Ces fichiers sont de la matière à auditer : tu les lis, tu les mesures, tu ne les modifies pas avant mon accord sur la proposition d'architecture.
- Toute contradiction entre eux et ce kit est listée dans ton rapport. Tu ne la tranche pas.
- Si un hook ou un skill du projet se déclenche pendant la session et modifie un fichier : STOP, dis-le-moi.
- Si les instructions du projet imposent aux agents un nom de branche : applique-le à la branche de sauvegarde (étape 1) et dis-le-moi. Si elles imposent un worktree ou un autre lieu de travail : dis-le-moi avant l'audit et demande-moi où travailler. Ne choisis pas seul.
- Encodage : lis et écris en UTF-8 (sous PowerShell, `-Encoding UTF8`). Sans cela les accents sont corrompus et les constats faux.

## Accès

Tu n'as besoin ni de Notion ni du réseau, sauf si un kit retenu l'exige (voir `KITS.md`).

## Quoi faire

0. Déjà fait ? Avant tout, en lecture seule, cherche les traces d'une mise en place déjà faite avec ce kit :
   - `docs/BACKLOG.md` contient la ligne `Kit : backlog-sync` ;
   - `git ls-files` liste l'un de ces outils du kit : `tools/backlog-check.js`, `tools/notion-ref.js`, `tools/audit-attribution.js`.
   Une seule trace suffit : STOP. Dis-moi ce que tu as trouvé (fichier, ligne) et ne lance ni le cadrage ni la mise en place. Propose-moi trois choix et attends ma réponse :
   a. ne rien faire ;
   b. comparer le dépôt à cette version du kit, en lecture seule, et me rendre les écarts dans le chat ;
   c. reprendre une étape précise que je te nomme (par exemple une mise en place interrompue), avec les arrêts habituels.
   Aucune trace : passe à l'étape 1.
1. Projet existant : vérifie la sauvegarde avant toute autre lecture. Le dossier contient déjà un projet s'il a autre chose que `_playbook/` et des fichiers de contexte (même critère que l'aiguillage du cadrage). Dans ce cas, en lecture seule, sauf la sauvegarde ci-dessous :
   - `git rev-parse --is-inside-work-tree` : pas de dépôt git, STOP, demande-moi de confirmer que tu travailles dans une copie du dossier.
   - SAUVEGARDE. Déjà faite si le tag `pre-playbook` existe et que la branche courante n'est ni `main`, ni `master`, ni la branche par défaut du dépôt (`git symbolic-ref --short refs/remotes/origin/HEAD` donne `origin/<nom>` : compare avec `<nom>` ; sans remote, ignore ce point), ni un HEAD détaché (`git branch --show-current` vide). Dans ce cas, continue. Sinon, fais-la toi-même :
     · Fichiers suivis modifiés (`git status --porcelain --untracked-files=no` non vide) : STOP, liste-les, demande-moi de les commiter ou de les mettre de côté. Tu n'y touches pas.
     · Branche : `playbook/rattachement`, ou le format imposé par les instructions du projet (par exemple `agent/<outil>-<tâche>` donne `agent/<ton outil>-playbook-rattachement`). Si elle existe déjà, tu bascules dessus sans la recréer.
     · Montre-moi en un seul message les commandes exactes, et la liste des fichiers non suivis (lignes `??` de `git status --porcelain`) en précisant qu'ils ne sont pas dans le bundle. Sur mon seul « ok » : `git tag -a pre-playbook -m "Etat avant playbook"` (sauf si le tag existe déjà), `git bundle create ../<nom du dossier du projet>-pre-playbook.bundle --all` (seule sortie du dossier, autorisée par cet accord et pour ce chemin seulement), puis `git switch -c <branche>` ou `git switch <branche>`.
     · Vérifie ensuite : tag présent, branche courante, `git bundle verify` sur le bundle. Tout est bon : continue sans redemander. Un échec : STOP, dis-le-moi.
   - ENVIRONNEMENT DÉJÀ STRUCTURÉ, en lecture seule. Relève ce qui existe dans chacune de ces familles, avec le chemin :
     · instructions d'agents : `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md` ;
     · config d'agents : `.claude/` (settings, skills, commands, agents), `.opencode/`, `opencode.json` ;
     · multi-agents : plus d'une ligne dans `git worktree list`, dossiers `.worktrees/`, branches `agent/*` ou `task/*` ;
     · suivi : `docs/BACKLOG.md`, fichiers `BACKLOG*`, `TODO*`, `ROADMAP*`, `docs/tasks/` ;
     · hooks : `git config core.hooksPath`, fichiers sans `.sample` dans `.git/hooks/`, `.husky/`, `.pre-commit-config.yaml` ;
     · CI : `.github/workflows/`.
     Deux familles ou plus : STOP. Montre-moi cet inventaire et dis-moi que l'environnement est déjà structuré, par moi ou par d'autres agents. Propose trois modes et attends mon choix :
     a. RESPECT (recommandé) : le kit s'adapte à l'existant. Tout ce qui existe est gardé par défaut, la mise en place ne propose que ce qui manque ou ce qui est cassé (avec la preuve), ne renomme ni ne déplace aucune structure existante, et ne remplace un suivi existant que si je le demande ;
     b. AUDIT SEUL : cadrage et audit, pas de mise en place ;
     c. COMPLET : mise en place normale, toujours non destructive.
     Le cadrage note le mode choisi en tête de `_playbook/local/AUDIT.md` quand il l'écrit (ligne `Mode : RESPECT`, `AUDIT SEUL` ou `COMPLET`). Si ce fichier porte déjà une ligne `Mode :` (session de mise en place), ne refais pas l'inventaire et ne redemande pas : rappelle-moi le mode en une ligne et continue.
   Dossier vide ou fichiers de contexte seuls : passe à l'étape 2.
2. Regarde si `CADRAGE.md` existe à la racine du projet (hors `_playbook/`).
   - Absent : lis `prompts/01-cadrage.md` et exécute-le tel quel. La matière est ce que je te donne dans le chat. À la fin du cadrage, arrête-toi. Le cadrage est surtout de la lecture : un agent secondaire, moins coûteux, peut le faire.
   - Présent : lis `prompts/02-mise-en-place.md` et exécute-le tel quel. Demande-moi d'abord la liste des agents IA que j'utilise et lequel est l'agent principal. La mise en place ne se fait que par l'agent principal : si tu n'es pas lui, STOP, dis-le-moi.
3. Ne fais jamais les deux dans la même session sans mon accord. Entre les deux, je peux vider la session.
4. Les arrêts (STOP) de chaque prompt sont obligatoires. Aucun push, aucune réécriture d'historique, aucune clé dans un fichier ou dans la conversation.

## Contenu du kit

- `prompts/01-cadrage.md` : cadrer le projet (neuf ou existant), produit `CADRAGE.md`.
- `prompts/02-mise-en-place.md` : auditer l'existant et construire l'architecture du dépôt sur mesure.
- `prompts/03-anti-attribution.md` : installe le kit anti-signature IA (4 couches), appliqué par la mise en place.
- `KITS.md` : kits optionnels et leur procédure.
- `anti-attribution/` : fichiers du kit anti-signature (v1).
- `backlog-sync/` : fichiers du kit backlog (v3 fichier seul, v4 option Notion ; v1 et v2 pour référence, à ne pas installer).
