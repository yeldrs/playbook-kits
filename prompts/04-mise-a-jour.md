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

3. RENDU DU CLASSEMENT dans le chat : un tableau (élément | catégorie | preuve | action proposée), puis fenêtre « Mise à jour du kit », avec seulement les questions utiles :
   - « Mettre à jour les N fichiers anciens ? » : « Oui (recommandé) » ou « Non » ;
   - « Créer les N éléments manquants ? » (liste courte) : « Oui (recommandé) » ou « Non » ;
   - « Réparer les N réglages ? » : « Oui (recommandé) » ou « Non ». Un réglage réservé au propriétaire (`core.hooksPath`) n'est pas fait par toi : il passe dans la fenêtre de fin ;
   - une question par fichier ADAPTÉ auquel il manque quelque chose que la version du kit actuel contient (une garde, une règle, une fonction ; 4 questions au plus par fenêtre, une fenêtre de plus si besoin) : « Garder ma version et y ajouter ce qui manque (recommandé) » (précise le manque en une ligne), « Garder ma version telle quelle », « Prendre la version du kit » (ce que le projet perd, en une ligne). Un fichier ADAPTÉ qui n'a que des ajouts ou des reformulations du projet n'est pas une question : il est gardé et listé comme tel.
   MODE AUDIT (choix « Auditer » dans START.md) : rien n'est modifié avant cette fenêtre. Après le tableau, fenêtre « Suite de l'audit » :
   - « Tout mettre à jour / réparer (recommandé) » : la fenêtre « Mise à jour du kit » ci-dessus, puis la suite normale ;
   - « Choisir ce que je reprends » : une question à choix multiples, une option par élément ou groupe d'éléments à traiter (par exemple « Mettre à jour les fichiers anciens », « Créer les manquants », « Réparer les réglages », « Ajouter à <fichier adapté> ce qui manque »), 4 options au plus, regroupe au besoin. Seuls les éléments cochés passent à l'étape 4 ;
   - « Ne rien faire » : fin de session, rien n'est modifié.

4. APPLICATION, sur une branche d'essai, comme l'étape 5 de `02-mise-en-place.md` (`_playbook/local/ESSAI.md`, `git switch -c <branche courante>-essai`, rien ne sort du dépôt, un commit local par catégorie, message neutre).
   - Fichiers du kit copiés tels quels depuis `_playbook/`, puis mis aux fins de ligne du projet (règles de `.gitattributes`, sinon celles des fichiers voisins), sauf les hooks et scripts shell, toujours en LF. Si le projet n'a pas de règle qui garde les hooks en LF, propose la ligne `.githooks/* text eol=lf` dans `.gitattributes` (dans le même tableau, même fenêtre).
   - Ajout dans un fichier ADAPTÉ : seulement ce qui manque par rapport au kit, les ajouts et reformulations du projet restent intacts.
   - Ajouts du projet dans les fichiers FUSIONNÉ : jamais retirés.
   - Rien n'est supprimé ; un fichier que le kit ne prévoit plus est signalé, pas retiré.

5. CONTRÔLE ET DÉCISION. Relance les contrôles de l'étape 1, puis un bilan court (avant | après : nombre d'éléments par catégorie, contrôles en échec, tests). Puis le récapitulatif ancien / nouveau et la fenêtre de décision, exactement comme l'étape 9 de `02-mise-en-place.md` : ce qui se perd avec son impact (un fichier adapté remplacé par la version du kit perd les ajouts du projet), puis « Oui, appliquer tout » ou « Non, annuler » (ma réponse libre pour ajuster).

RENDU : six lignes au plus, dans la fenêtre de fin : ce qui a été mis à jour, créé, réparé, gardé ; ce qui me reste à faire (avec la commande exacte pour mon shell) ; ce qui n'est pas testé.

La copie Notion du playbook n'est pas couverte par ce prompt : elle se met à jour depuis le projet qui maintient le référentiel, pas depuis le dépôt.
