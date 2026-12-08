# API REST

Swagger : `http://localhost:8080/swagger-ui/index.html` (désactivable avec `SWAGGER_ENABLED=false`).

| Méthode | Endpoint | Rôles | Fonction |
|---|---|---|---|
| POST | `/api/auth/login` | public | Connexion, renvoie le JWT |
| GET | `/api/auth/me` | tous | Utilisateur connecté |
| GET | `/api/patients?q=&page=&size=` | tous (médecin : dossiers autorisés) | Liste paginée |
| GET | `/api/patients/{id}` | tous (contrôle objet) | Détails |
| POST / PUT / DELETE | `/api/patients[/{id}]` | ADMIN, SECRETARY | Ajouter / modifier / archiver |
| GET | `/api/doctors` | tous | Liste des médecins |
| POST | `/api/doctors` | ADMIN | Ajouter un médecin |
| GET | `/api/appointments?from=&to=` | tous (médecin : les siens) | Rendez-vous |
| POST | `/api/appointments` | tous | Planifier (409 si conflit de créneau) |
| PATCH | `/api/appointments/{id}/status` | tous (médecin : les siens) | Changer le statut |
| GET | `/api/dashboard/stats` | ADMIN | KPI |
| GET / POST | `/api/documents` | tous / ADMIN, SECRETARY | Lister / importer (.txt, .md) |
| POST | `/api/documents/{id}/summarize` | tous | Résumé IA |
| POST | `/api/ai/chat`, `/api/ai/summarize` | tous | Assistant IA |
| POST | `/api/ai/reminder/{appointmentId}` | tous | Brouillon de rappel |
| POST | `/api/ai/report` | ADMIN | Brouillon de rapport hebdomadaire |
| GET / POST | `/api/users`, PATCH `/api/users/{id}/enable\|disable` | ADMIN | Gestion des comptes |
| GET | `/api/audit` | ADMIN | Journal d'audit |

Erreurs : JSON `{timestamp, status, error, message, details[]}`.
