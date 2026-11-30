Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.

OBJECTIF : mettre à jour ou réparer une mise en place déjà faite avec ce kit, sans casser ce que le projet a adapté. Tu suis `START.md` (« Comment tu me parles ») : décisions par fenêtres, technique automatique. Du réel, sinon rien : chaque écart cite le fichier et la preuve.

DEUX TEMPS, comme cadrage et mise en place :
- ANALYSE (étapes 1 à 3), par n'importe quel agent, un secondaire de préférence : lecture seule. Au début, `node _playbook/tools/kit-check.js --depart`. Tu ne modifies aucun fichier du projet, tu ne changes pas de branche : tu écris seulement dans `_playbook/local/` (tests jetables compris). À la fin, `node _playbook/tools/kit-check.js --lecture` : un fichier signalé, arrêt, dis-le-moi.
- APPLICATION (étapes 4 et 5), par l'agent principal seulement (`_playbook/local/SESSION.md`), à partir de `_playbook/local/MAJ.md`, sans refaire l'analyse.
Lieu de travail : toujours le dossier courant, même si le projet impose des worktrees (`_playbook/` n'existe pas dans un worktree). Branche : le format imposé par les instructions du projet s'il y en a un.

1. INVENTAIRE (lecture seule). La liste vient des tableaux « Fichiers et destination » des README des kits présents dans `_playbook/` actuels (`backlog-sync/v5`, `anti-attribution/v2`), plus :
   - conventions du kit backlog : `docs/BACKLOG.md`, `docs/BACKLOG_ARCHIVE.md`, `docs/tasks/`, `docs/tasks/inbox/` ;
   - réglages : `git config core.hooksPath` (attendu `.githooks`), `_playbook/` ignoré, hooks exécutables, fins de ligne des hooks (LF obligatoire pour un script shell) ;
   - contrôles : `node tools/backlog-check.js`, `node tools/agents-sync.js --check` (si présent), test du hook commit-msg dans un dépôt jetable ;
   - agents : ceux de `_playbook/local/SESSION.md`, sinon ceux que tu détectes dans la config du projet. Chacun doit trouver `/done` dans le dossier de skills qu'il lit.

2. CLASSEMENT. Compare toujours en ignorant les fins de ligne (`git diff --no-index --ignore-cr-at-eol`) : une différence de CRLF n'est jamais un écart. Pour reconnaître une version plus ancienne du kit, récupère l'historique du kit : `git -C _playbook fetch --unshallow --tags` (seul accès réseau de ce prompt). Chaque élément entre dans une seule catégorie :
   - À JOUR : identique au fichier du kit actuel ;
   - ANCIEN : identique au fichier d'un dossier de version plus ancien du kit (par exemple `backlog-sync/v2/` au lieu de `v3/`, y compris à un autre emplacement comme `tools/hooks/` en v2), ou à ce fichier dans un tag plus ancien (`git -C _playbook show <tag>:<chemin>`), jamais modifié localement. Mise à jour sans risque ; cite la version d'origine. Une installation v2 se répare en suivant `KITS.md` (v5), jamais en gardant `core.hooksPath tools/hooks` ;
   - ADAPTÉ : ne correspond à aucune version du kit, donc modifié dans le projet (ou venu d'ailleurs). Compare-le au kit actuel dans les deux sens : ce que le projet a en plus (gardé), et ce que le kit a en plus (manque à proposer). Une reformulation sans effet n'est pas un manque ;
   - FUSIONNÉ : fichier que le kit demande de fusionner (`.claude/settings.json`, un hook enchaîné). Vérifie seulement que les règles du kit y sont toutes ; les ajouts du projet sont normaux ;
   - MANQUANT : prévu par le kit, absent ;
   - RÉGLAGE CASSÉ : réglage ou contrôle de l'étape 1 en échec.
   MIGRATION vers backlog v5 et anti-attribution v2 (installation en v3, v4 ou v1) :
   - `tools/kit.config.json` créé : `notion: true` si l'option Notion de v4 est en place (post-commit v4 ou `docs/NOTION_REF.md`), `test` repris de l'ancien `/done` s'il citait une commande de tests, `agents` selon les agents utilisés ;
   - l'ancien `.claude/skills/done/SKILL.md` : ANCIEN (identique à v3 ou v4) → supprimé et remplacé par le pointeur généré ; ADAPTÉ → ses ajouts propres au projet passent dans `tools/skills/done.md`, puis il est supprimé et régénéré. Un ajout qui ne trouve pas sa place dans la source va dans CE QUI SE PERD, avec son impact. C'est la seule suppression de ce prompt, et elle n'a lieu que si le contenu est repris ou listé ;
   - `.githooks/commit-msg` v1 adapté (liste de noms enrichie) : les noms ajoutés passent dans `_local/forbidden-names.txt` (`_local/` ignoré par git, sinon ajouté à `info/exclude`) ;
   - le fragment `SessionStart` de v4 dans `.claude/settings.json` : gardé (il correspond à `claude/notion.settings.fragment.json` de v5).

3. CE QUE TU APPLIQUES, sans fenêtre en mode « Mettre à jour / réparer » : tout ce qui est recommandé.
   - ANCIEN : mis à jour. MANQUANT : créé. RÉGLAGE CASSÉ : réparé, sauf un réglage réservé au propriétaire (`core.hooksPath`), gardé pour la fenêtre de fin.
   - ADAPTÉ auquel il manque quelque chose du kit actuel (une garde, une règle, une fonction) : ta version est gardée, seul le manque y est ajouté. ADAPTÉ qui n'a que des ajouts ou des reformulations du projet : gardé tel quel.
   - FUSIONNÉ : les règles du kit absentes sont ajoutées, les ajouts du projet restent.
   PLAN : écris `_playbook/local/MAJ.md`, en UTF-8, pour l'agent principal :
   - en tête : `Commit : <git rev-parse HEAD>`, `Kit : <tag de _playbook>`, `Analyse : <ton agent>`, `Mode : mettre à jour` ou `audit` ;
   - le tableau du classement : élément | catégorie | preuve | action précise (fichier source à copier, lignes à ajouter et où, contenu à reporter dans `tools/skills/done.md`, réglage à réparer) ;
   - Contrôles avant : chaque contrôle de l'étape 1 avec son résultat mesuré (l'application les reprend sans les relancer) ;
   - Préservation et CE QUI SE PERD, avec l'impact ;
   - les points que l'analyse n'a pas pu trancher.
   Le tableau va aussi dans le récapitulatif de l'étape 5, pas dans une fenêtre.
   FIN DE L'ANALYSE. Tu es l'agent principal : passe à l'étape 4. Sinon, fenêtre « Analyse terminée » : trois lignes au plus de contexte (nombre d'éléments par catégorie, ce qui se perd), puis « GO : appliquer avec <agent principal> dans un nouveau terminal (recommandé) » ou « Plus tard » (commande à copier). Sur GO : « Lancer l'agent principal » de `START.md`. Tu ne fais pas l'application toi-même.
   MODE AUDIT (choix « Auditer » dans START.md) : rien n'est modifié. Rends le tableau du classement dans le chat, puis la fenêtre « Suite de l'audit » :
   - « Tout mettre à jour / réparer (recommandé) » : la suite de ce prompt, comme en mode « Mettre à jour / réparer » (`Mode : mettre à jour` dans `MAJ.md`, puis FIN DE L'ANALYSE) ;
   - « Choisir ce que je reprends » : une question à choix multiples, une option par élément ou groupe d'éléments (par exemple « Mettre à jour les fichiers anciens », « Créer les manquants », « Réparer les réglages », « Ajouter à <fichier adapté> ce qui manque »), 4 options au plus, regroupe au besoin. Seuls les éléments cochés restent dans `MAJ.md` (les autres y sont marqués « non repris »), puis FIN DE L'ANALYSE ;
   - « Ne rien faire » : fin de session, rien n'est modifié.

4. APPLICATION, par l'agent principal. Relis `_playbook/local/MAJ.md`. Si son `Commit :` n'est plus `git rev-parse HEAD`, ou si des fichiers suivis sont modifiés : refais seulement le classement des éléments touchés depuis (`git diff --name-only <commit de MAJ.md>`), et dis-le dans le récapitulatif. Tu appliques les actions du plan, rien de plus ; une action qui te semble fausse est corrigée et notée dans le récapitulatif, pas ignorée. Puis, sur une branche d'essai, comme l'étape 5 de `02-mise-en-place.md` (`_playbook/local/ESSAI.md`, `git switch -c <branche courante>-essai`, rien ne sort du dépôt, un commit local par catégorie, message neutre).
   - Fichiers du kit copiés tels quels depuis `_playbook/`, puis mis aux fins de ligne du projet (règles de `.gitattributes`, sinon celles des fichiers voisins), sauf les hooks et scripts shell, toujours en LF. Si le projet n'a pas de règle qui garde les hooks en LF, propose la ligne `.githooks/* text eol=lf` dans `.gitattributes` (dans le même tableau, même fenêtre).
   - Ajout dans un fichier ADAPTÉ : seulement ce qui manque par rapport au kit, les ajouts et reformulations du projet restent intacts.
   - Aucune autre édition : un outil ou un hook du kit est copié, jamais modifié ; pas de commentaire ajouté, pas de reformulation. Un besoin que le kit ne couvre pas va dans le récapitulatif, sans être appliqué.
   - Ajouts du projet dans les fichiers FUSIONNÉ : jamais retirés.
   - Rien n'est supprimé, sauf l'ancien `/done` dans les conditions de la MIGRATION ; un autre fichier que le kit ne prévoit plus est signalé, pas retiré.
   - Après les copies : `node tools/agents-sync.js`, puis `--check`.

5. CONTRÔLE ET DÉCISION. `node _playbook/tools/kit-check.js --since <commit de départ> --fix` : un outil du kit modifié est remis à l'identique, un hook où seuls des commentaires ont été ajoutés aussi. Un fichier hors périmètre est remis dans son état de départ (`git checkout <commit de départ> -- <fichier>`, commit « Retire une modification hors périmètre ») et listé dans le récapitulatif. Une ligne du kit absente d'un hook se répare. Relance jusqu'à « rien à signaler ». Puis relance les contrôles de l'étape 1. Puis, dans le chat, le RÉCAPITULATIF ANCIEN / NOUVEAU, pour que je juge si la mise à jour est utile :
   - un tableau : élément | catégorie | avant | après | ce que ça apporte (une phrase concrète : garde ajoutée, contrôle qui passe, convention respectée) | preuve (commande ou fichier) ;
   - une ligne par contrôle : avant (résultat mesuré) | après (résultat mesuré) ;
   - la ligne Préservation (fichiers adaptés et ajouts du projet gardés, perdus : 0 sauf décision explicite) et CE QUI SE PERD avec l'impact, ou « rien ne se perd » ;
   - un verdict en une phrase : utile, neutre (rien d'important ne change) ou à éviter, avec la raison. Neutre ou à éviter : « Non, annuler » devient le choix recommandé.
   Puis la fenêtre « Appliquer la mise à jour ? », comme l'étape 9 de `02-mise-en-place.md` : « Oui, appliquer tout » ou « Non, annuler », ma réponse libre servant à ajuster.

RENDU : six lignes au plus, dans la fenêtre de fin : ce qui a été mis à jour, créé, réparé, gardé ; ce qui me reste à faire (avec la commande exacte pour mon shell) ; ce qui n'est pas testé.

La copie Notion du playbook n'est pas couverte par ce prompt : elle se met à jour depuis le projet qui maintient le référentiel, pas depuis le dépôt.
