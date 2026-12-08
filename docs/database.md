# Base de données

![Modèle relationnel](diagrams/modele_relationnel_simplifie.svg)

| Table | Contenu |
|---|---|
| `users` | Comptes (email unique, hash BCrypt, rôle, actif) |
| `doctors` | Médecins, spécialité, lien optionnel vers un compte `DOCTOR` |
| `patients` | Patients fictifs, médecin référent, indicateur `archived` |
| `appointments` | Rendez-vous patient/médecin, statut `PENDING/CONFIRMED/COMPLETED/CANCELLED` |
| `documents` | Documents administratifs fictifs (texte) |
| `audit_logs` | Journal des actions |

`ddl-auto: update` convient au développement local. Pour la production : Flyway + `ddl-auto: validate`.
