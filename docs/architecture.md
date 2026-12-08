# Architecture

Architecture **monolithique modulaire** en trois tiers (présentation, logique métier, données) avec un service IA externe.

![Architecture trois tiers](diagrams/architecture_trois_tiers.svg)

| Couche | Rôle |
|---|---|
| Angular 20 (nginx) | Interface, guards de routes (confort UX uniquement) |
| Spring Boot 3.5 | API REST, sécurité, règles métier, audit, appel à l'IA |
| PostgreSQL 16 | Persistance |
| Ollama local via Spring AI | Résumés, rappels, rapports (brouillons) |

## Sécurité

- **Authentification** : JWT signé HS256 (1 h), mots de passe BCrypt. Un compte désactivé est refusé même avec un jeton valide.
- **RBAC** : `@PreAuthorize` sur chaque contrôleur. Le contrôle est fait côté backend, les guards Angular ne sont qu'un confort.
- **Contrôle au niveau objet** : un médecin ne voit que les patients dont il est médecin référent ou avec lesquels il a un rendez-vous, et que ses propres rendez-vous.
- **Limitation de débit** : login par IP, IA par utilisateur (voir `RateLimitFilter`).
- **IA** : documents encadrés par `<document>` et traités comme données non fiables ; jamais de diagnostic ; seules des données minimales (prénom, médecin, date) ou agrégées sont envoyées ; chaque sortie est marquée « brouillon à valider » ; le contenu des échanges n'est pas journalisé (longueur seulement).
- **Audit** : connexions (réussies/échouées), accès aux dossiers, créations/modifications, actions IA.

![Authentification](diagrams/fonctionnement_de_l_authentification.svg)

## Déploiement

![Déploiement](diagrams/architecture_deploiement.svg)
