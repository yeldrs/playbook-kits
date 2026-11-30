---
name: done
description: Fin de tâche. Lance les tests, met à jour et archive le backlog, vérifie sa cohérence, synchronise Notion si activé, et propose un message de commit neutre sans commiter.
user-invoked-only: true
---

Fin de tâche, seulement quand on te le demande, dans cet ordre, sans rien inventer :

1. `node tools/done.js start` : tests du projet et reprise de Notion si l'option est activée. Tests en échec : arrête-toi et dis-le.
2. Dans `docs/BACKLOG.md`, passe à `done` les tâches dont le critère de fin est vrai. Le détail d'avancement va dans la fiche `docs/tasks/B-xxx.md` (clé `fiche:`), pas dans `description:`. Ne change jamais un identifiant. Depuis une branche, une tâche nouvelle prend un fichier `docs/tasks/inbox/<slug>.md`, jamais un `B-xxx`.
3. `node tools/done.js finish` : archive des tâches finies, contrôle du backlog, synchro Notion si activée, message de commit proposé. Un contrôle en échec se corrige, il ne se contourne jamais.
4. Si le changement est visible de l'utilisateur final, mets à jour l'état du projet dans le README.
5. Propose le message affiché. Ne commite pas sans accord. Ne pousse jamais.
