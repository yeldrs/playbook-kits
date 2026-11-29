# playbook-kits

Kit de lancement pour un agent de code : cadrer un projet (neuf ou existant), puis mettre en place son dépôt sur mesure. Tout est local, rien ne passe par Notion sauf l'option de synchro du backlog, sur ton accord.

## Utiliser

1. **Projet existant : rien à préparer.** L'agent sécurise le dépôt lui-même sur ton seul « ok » : tag `pre-playbook`, bundle à côté du dossier du projet, branche dédiée (`playbook/rattachement`, ou le format de branche imposé par les instructions du projet). Il s'arrête seulement si des fichiers suivis sont modifiés. Les fichiers non suivis ne sont pas dans le bundle : il te les liste.
   Pas de git : copie le dossier entier et travaille dans la copie.
2. **Lancer l'agent** à la racine du projet (pas dans un sous-dossier) et coller ce prompt. Il est le même pour chaque projet et chaque version du kit :
   ```
   Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.
   1. Trouve le dernier tag du kit : git ls-remote --tags https://github.com/yeldrs/playbook-kits "launch-v*". Prends le numéro le plus élevé (launch-v10 passe après launch-v9). Dis-moi lequel.
   2. Si _playbook/ n'existe pas : git clone --depth 1 --branch <ce tag> https://github.com/yeldrs/playbook-kits _playbook. Rien d'autre.
   3. Si _playbook/ existe : sa version est git -C _playbook describe --tags --exact-match, seulement si _playbook/.git existe (sinon « inconnue »). Même tag : passe à 4. Plus ancien, et _playbook/.git existe : mets-le à jour sans attendre (git -C _playbook fetch --depth 1 origin tag <ce tag>, puis git -C _playbook checkout <ce tag>), tu ne supprimes rien, et dis-le-moi. Version inconnue : dis-le-moi et attends.
   4. Lis _playbook/START.md et suis-le.
   ```
   Le kit est téléchargé au dernier tag, jamais depuis `main`. L'agent l'exclut de git lui-même et vérifie qu'il ne refait pas une mise en place déjà faite.
3. **Session 2** : dans une nouvelle session de l'agent principal, colle le même prompt. `_playbook/` existe déjà : il passe directement à `START.md`, qui lance la mise en place.
4. **Sans prompt de lancement** (alternative) : `git clone --depth 1 --branch <dernier tag> https://github.com/yeldrs/playbook-kits _playbook` à la racine du projet, ou le zip du tag (`https://github.com/yeldrs/playbook-kits/archive/refs/tags/<tag>.zip`) extrait et renommé en `_playbook/`. Puis dire à l'agent : « Lis `_playbook/START.md` et suis-le. »
5. **Dérouler** : cadrage (l'agent écrit `CADRAGE.md` après ton accord, et sauvegarde son audit dans `_playbook/local/AUDIT.md` pour un projet existant ; un agent secondaire, moins coûteux, peut s'en charger), puis, dans une nouvelle session de l'agent principal, la même phrase lance la mise en place, qui réutilise l'audit après un sondage. Il audite l'existant, te propose un tableau d'architecture (backlog en premier) et attend ton accord. Après accord, il construit en passes enchaînées sans autre prompt, puis s'arrête. Tes seules actions : répondre au tableau, lancer `git config core.hooksPath .githooks`, relire le diff.
6. **Contrôler** avant d'intégrer : `git diff pre-playbook --stat`, puis lint, build et `node tools/backlog-check.js`. Chaque suppression ou déplacement doit avoir ton accord. Tu fusionnes toi-même.
7. **Nettoyer** : après ton contrôle et ta fusion, supprime `_playbook/` (l'agent te le rappelle avec la commande de ton shell). Garde-le seulement si tu prévois d'installer plus tard un kit optionnel.

## Si le projet a déjà des instructions d'agent

Ton outil charge au démarrage le `CLAUDE.md`, l'`AGENTS.md`, les skills et les hooks du projet. Ils peuvent contredire ce kit. `START.md` règle la priorité (les consignes d'action du kit passent avant, les interdictions du projet restent), mais c'est une consigne écrite, pas un blocage : l'agent a déjà ces fichiers en tête.
- Surveille les contradictions listées dans son rapport.
- Si l'agent suit une consigne du projet plutôt que le kit, rappelle-lui : « `_playbook/START.md` prime pour cette tâche ».
- Vérifie dans la doc de ton outil s'il existe un mode de lancement qui ignore les instructions du projet. Je ne l'ai pas vérifié.

## Ce que fait la mise en place

- Elle ne copie aucun gabarit : l'architecture se déduit de `CADRAGE.md` (fiche de tri, état de l'existant) et d'un audit de l'existant (fichiers d'instructions, skills, hooks, doublons, contexte chargé à chaque session, scalabilité).
- Elle chiffre le contexte permanent avant et après (octets, estimation de tokens) et propose un budget cible.
- Elle ne supprime et n'écrase rien d'existant sans ton accord par élément.
- Elle installe le kit anti-signature IA (4 couches), testé dans un dépôt jetable.
- Elle propose les kits utiles (voir `KITS.md`).

## Versions

- Le tag `launch-vN` fige le kit entier. Un kit de fonctionnalité a son propre dossier versionné (`backlog-sync/v3`, `backlog-sync/v4` pour l'option Notion, `anti-attribution/v1`) et son tag. Les tags sont créés par toi (l'agent ne pousse pas de tag).
- Ce dépôt est la source de vérité des prompts de lancement. Le playbook Notion garde la méthode et pointe ici.

## Non testé

Ce kit n'a pas encore tourné de bout en bout sur un projet. Les prompts reprennent ceux du playbook, validés sur le papier ; la phase d'audit de la mise en place est nouvelle.
