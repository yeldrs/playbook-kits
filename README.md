# playbook-kits

Kit de lancement pour un agent de code : cadrer un projet (neuf ou existant), puis mettre en place son dépôt sur mesure. Tout est local, rien ne passe par Notion sauf l'option de synchro du backlog, sur ton accord.

## Utiliser

Deux sessions, le même prompt, collé dans l'agent ouvert à la racine du projet (pas dans un sous-dossier) :

```
Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.
1. Trouve le dernier tag du kit : git ls-remote --tags https://github.com/yeldrs/playbook-kits "launch-v*". Prends le numéro le plus élevé (launch-v10 passe après launch-v9). Dis-moi lequel.
2. Si _playbook/ n'existe pas : git clone --depth 1 --branch <ce tag> https://github.com/yeldrs/playbook-kits _playbook. Rien d'autre.
3. Si _playbook/ existe : sa version est git -C _playbook describe --tags --exact-match, seulement si _playbook/.git existe (sinon « inconnue »). Même tag : passe à 4. Plus ancien, et _playbook/.git existe : mets-le à jour sans attendre (git -C _playbook fetch --depth 1 origin tag <ce tag>, puis git -C _playbook checkout <ce tag>), tu ne supprimes rien, et dis-le-moi. Version inconnue : dis-le-moi et attends.
4. Lis _playbook/START.md et suis-le.
```

Tout ce qui est technique est automatique : téléchargement au dernier tag (jamais `main`), exclusion de git, détection d'une installation déjà faite, branche de travail, sauvegarde. Tu ne vois que des fenêtres de choix (l'outil de question de ton agent, sinon une liste numérotée).

**Session 1, cadrage** (un agent secondaire, moins coûteux, suffit) :
1. « Avant de commencer » : ton agent principal et les autres ; pour un projet existant, sauvegarder le projet, et que faire de ton organisation actuelle si elle existe (respecter, audit seulement, mise en place complète).
2. « Fiche et questions » : la fiche de l'existant à valider, et les questions qui bloquent le cadrage.
3. « Cadrage » : valider et écrire `CADRAGE.md`. L'audit est gardé dans `_playbook/local/AUDIT.md`.
4. « Cadrage terminé » : GO, et l'agent ouvre un nouveau terminal avec ton agent principal, déjà lancé sur la mise en place. Ou « Plus tard », avec la commande à copier.

**Session 2, mise en place** (ton agent principal) :
1. « Lancer l'essai » : le plan en quelques lignes, et les points à trancher.
2. Il construit sur une branche d'essai, teste et remesure.
3. « Appliquer le nouveau dépôt ? » : le récapitulatif ancien / nouveau (bilan mesuré, ce qui est préservé, ce qui se perd et son impact), puis Oui (tout est appliqué) ou Non (tout redevient comme avant, l'essai est archivé sous un tag). Pour ajuster, réponds librement : il refait et remesure.
4. « Fin de la mise en place », après Oui : les actions qui te reviennent (avec la commande exacte), et garder ou supprimer le kit.

**Projet déjà équipé par ce kit** : le même prompt le détecte et propose « Mettre à jour / réparer », « Auditer » ou « Ne rien faire » (`prompts/04-mise-a-jour.md`). Comme pour un projet neuf, en deux temps : un agent secondaire fait l'analyse en lecture seule et l'écrit dans `_playbook/local/MAJ.md`, puis GO lance ton agent principal, qui applique ce plan sans refaire l'analyse. En mise à jour, tout est automatique sur une branche d'essai : ce qui vient d'une version plus ancienne du kit est mis à jour, ce qui manque est créé, ce qui est cassé est réparé, ce que le projet a adapté est gardé (seul ce qui lui manque du kit y est ajouté). Comparaison sans tenir compte des fins de ligne. Puis un récapitulatif ancien / nouveau (ce que chaque changement apporte, contrôles avant et après, ce qui se perd, verdict utile ou non) et une seule question : appliquer tout ou annuler. « Auditer » montre d'abord les écarts sans rien modifier et te laisse choisir ce qui est repris.

Ensuite : `git diff pre-playbook --stat`, lint, build et `node tools/backlog-check.js`, puis tu fusionnes toi-même et tu supprimes `_playbook/`.

**Sans prompt de lancement** (alternative) : `git clone --depth 1 --branch <dernier tag> https://github.com/yeldrs/playbook-kits _playbook` à la racine du projet, ou le zip du tag (`https://github.com/yeldrs/playbook-kits/archive/refs/tags/<tag>.zip`) extrait et renommé en `_playbook/`, puis « Lis `_playbook/START.md` et suis-le. » Pas de git : copie le dossier entier et travaille dans la copie.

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

- Le tag `launch-vN` fige le kit entier. Un kit de fonctionnalité a son propre dossier versionné (`backlog-sync/v5`, `anti-attribution/v2`) et son tag. Les kits marchent avec tout agent de code : la logique est dans des scripts, et les skills sont générés pour chaque agent depuis une seule source. Les tags sont créés par toi (l'agent ne pousse pas de tag).
- Ce dépôt est la source de vérité des prompts de lancement. Le playbook Notion garde la méthode et pointe ici.

## Non testé

Ce kit n'a pas encore tourné de bout en bout sur un projet. Les prompts reprennent ceux du playbook, validés sur le papier ; la phase d'audit de la mise en place est nouvelle.
