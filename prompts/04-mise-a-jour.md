Règle dure : tu ne sors pas de ce dossier, sauf si je te le demande pour un chemin précis et que tu me demandes confirmation.

OBJECTIF : mettre à jour ou réparer une mise en place déjà faite avec ce kit, sans casser ce que le projet a adapté. Tu suis `START.md` (« Comment tu me parles ») : décisions par fenêtres, technique automatique. Du réel, sinon rien : chaque écart cite le fichier et la preuve.

1. INVENTAIRE (lecture seule). La liste vient des tableaux « Fichiers et destination » des README des kits présents dans `_playbook/` (`backlog-sync/v3`, `backlog-sync/v4` si l'option Notion est en place, `anti-attribution/v1`), plus :
   - conventions du kit backlog : `docs/BACKLOG.md`, `docs/BACKLOG_ARCHIVE.md`, `docs/tasks/`, `docs/tasks/inbox/` ;
   - réglages : `git config core.hooksPath` (attendu `.githooks`), `_playbook/` ignoré, hooks exécutables, fins de ligne des hooks (LF obligatoire pour un script shell) ;
   - contrôles : `node tools/backlog-check.js`, test du hook commit-msg dans un dépôt jetable.

2. CLASSEMENT. Compare toujours en ignorant les fins de ligne (`git diff --no-index --ignore-cr-at-eol`) : une différence de CRLF n'est jamais un écart. Pour reconnaître une version plus ancienne du kit, récupère l'historique du kit : `git -C _playbook fetch --unshallow --tags` (seul accès réseau de ce prompt). Chaque élément entre dans une seule catégorie :
   - À JOUR : identique au fichier du kit actuel ;
   - ANCIEN : identique au fichier d'un dossier de version plus ancien du kit (par exemple `backlog-sync/v2/` au lieu de `v3/`, y compris à un autre emplacement comme `tools/hooks/` en v2), ou à ce fichier dans un tag plus ancien (`git -C _playbook show <tag>:<chemin>`), jamais modifié localement. Mise à jour sans risque ; cite la version d'origine. Une installation v2 se répare en suivant `KITS.md` (v3, puis v4 pour l'option Notion), jamais en gardant `core.hooksPath tools/hooks` ;
   - ADAPTÉ : ne correspond à aucune version du kit, donc modifié dans le projet (ou venu d'ailleurs). Compare-le au kit actuel dans les deux sens : ce que le projet a en plus (gardé), et ce que le kit a en plus (manque à proposer). Une reformulation sans effet n'est pas un manque ;
   - FUSIONNÉ : fichier que le kit demande de fusionner (`.claude/settings.json`, un hook enchaîné). Vérifie seulement que les règles du kit y sont toutes ; les ajouts du projet sont normaux ;
   - MANQUANT : prévu par le kit, absent ;
   - RÉGLAGE CASSÉ : réglage ou contrôle de l'étape 1 en échec.

3. CE QUE TU APPLIQUES, sans fenêtre en mode « Mettre à jour / réparer » : tout ce qui est recommandé.
   - ANCIEN : mis à jour. MANQUANT : créé. RÉGLAGE CASSÉ : réparé, sauf un réglage réservé au propriétaire (`core.hooksPath`), gardé pour la fenêtre de fin.
   - ADAPTÉ auquel il manque quelque chose du kit actuel (une garde, une règle, une fonction) : ta version est gardée, seul le manque y est ajouté. ADAPTÉ qui n'a que des ajouts ou des reformulations du projet : gardé tel quel.
   - FUSIONNÉ : les règles du kit absentes sont ajoutées, les ajouts du projet restent.
   Le tableau du classement (élément | catégorie | preuve | action) va dans le récapitulatif de l'étape 5, pas dans une fenêtre.
   MODE AUDIT (choix « Auditer » dans START.md) : rien n'est modifié. Rends le tableau du classement dans le chat, puis la fenêtre « Suite de l'audit » :
   - « Tout mettre à jour / réparer (recommandé) » : la suite de ce prompt, comme en mode « Mettre à jour / réparer » ;
   - « Choisir ce que je reprends » : une question à choix multiples, une option par élément ou groupe d'éléments (par exemple « Mettre à jour les fichiers anciens », « Créer les manquants », « Réparer les réglages », « Ajouter à <fichier adapté> ce qui manque »), 4 options au plus, regroupe au besoin. Seuls les éléments cochés passent à l'étape 4 ;
   - « Ne rien faire » : fin de session, rien n'est modifié.

4. APPLICATION, sur une branche d'essai, comme l'étape 5 de `02-mise-en-place.md` (`_playbook/local/ESSAI.md`, `git switch -c <branche courante>-essai`, rien ne sort du dépôt, un commit local par catégorie, message neutre).
   - Fichiers du kit copiés tels quels depuis `_playbook/`, puis mis aux fins de ligne du projet (règles de `.gitattributes`, sinon celles des fichiers voisins), sauf les hooks et scripts shell, toujours en LF. Si le projet n'a pas de règle qui garde les hooks en LF, propose la ligne `.githooks/* text eol=lf` dans `.gitattributes` (dans le même tableau, même fenêtre).
   - Ajout dans un fichier ADAPTÉ : seulement ce qui manque par rapport au kit, les ajouts et reformulations du projet restent intacts.
   - Ajouts du projet dans les fichiers FUSIONNÉ : jamais retirés.
   - Rien n'est supprimé ; un fichier que le kit ne prévoit plus est signalé, pas retiré.

5. CONTRÔLE ET DÉCISION. Relance les contrôles de l'étape 1. Puis, dans le chat, le RÉCAPITULATIF ANCIEN / NOUVEAU, pour que je juge si la mise à jour est utile :
   - un tableau : élément | catégorie | avant | après | ce que ça apporte (une phrase concrète : garde ajoutée, contrôle qui passe, convention respectée) | preuve (commande ou fichier) ;
   - une ligne par contrôle : avant (résultat mesuré) | après (résultat mesuré) ;
   - la ligne Préservation (fichiers adaptés et ajouts du projet gardés, perdus : 0 sauf décision explicite) et CE QUI SE PERD avec l'impact, ou « rien ne se perd » ;
   - un verdict en une phrase : utile, neutre (rien d'important ne change) ou à éviter, avec la raison. Neutre ou à éviter : « Non, annuler » devient le choix recommandé.
   Puis la fenêtre « Appliquer la mise à jour ? », comme l'étape 9 de `02-mise-en-place.md` : « Oui, appliquer tout » ou « Non, annuler », ma réponse libre servant à ajuster.

RENDU : six lignes au plus, dans la fenêtre de fin : ce qui a été mis à jour, créé, réparé, gardé ; ce qui me reste à faire (avec la commande exacte pour mon shell) ; ce qui n'est pas testé.

La copie Notion du playbook n'est pas couverte par ce prompt : elle se met à jour depuis le projet qui maintient le référentiel, pas depuis le dépôt.
