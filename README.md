# SupCars

Par Pauline Liu (xay4yi) et Camille Mbiandji (cmmbj) Groupe C

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

Application de location de voitures pour une petite équipe de gestion. Les visiteurs parcourent le catalogue, comparent les véhicules, créent un compte, confirment leur adresse e-mail et demandent une réservation. Les administrateurs ont un espace dédié pour la flotte, les disponibilités, les réservations, les utilisateurs et les messages.

## Fonctionnalités

- Catalogue filtrable par catégorie, prix et ordre de tri.
- Carrousel des annonces sur l'accueil (Swiper). Les cartes défilent avec le scroll vertical de la page, sans bloquer celui-ci. Navigation par points, clavier et balayage tactile. L'animation liée au scroll s'arrête si le visiteur a demandé moins d'animations.
- Fiches véhicules avec galerie, équipements, spécifications et deux voitures similaires pour comparer.
- Réservation en 4 étapes avec calendrier des dates disponibles.
- Comptes clients, confirmation par code e-mail et réinitialisation du mot de passe.
- Tableau de bord administrateur pour les voitures, réservations, utilisateurs et messages de contact.
- Interface en français et en anglais, avec prix affichables en euros ou en dollars.
- Photos de la flotte stockées en Base64 dans PostgreSQL.
- Sessions révocables, protection CSRF, limite de tentatives et mots de passe hachés.

## Stack technique

| Composant       | Technologies                                             |
| --------------- | -------------------------------------------------------- |
| Interface       | React 19, React Router 7, Vite 6, Swiper                 |
| API             | Node.js 22+, Express 5                                   |
| Base de données | PostgreSQL 17 (pilote `pg`)                              |
| Services locaux | Docker Compose, Mailpit                                  |
| Sécurité        | scrypt, sessions SHA-256, cookies HttpOnly, CSRF, Helmet |
| E-mails         | Nodemailer, Mailpit en local, SMTP TLS ailleurs          |
| Traduction      | Dictionnaires JSON, LibreTranslate en option             |

## Prérequis

- Node.js 22 ou plus récent
- npm (fourni avec Node.js)
- Docker Desktop avec Docker Compose
- Un navigateur moderne

```powershell
node --version
npm --version
docker --version
docker compose version
```

## Lancer le projet

Deux façons de faire tourner SupCars. Dans les deux cas, PostgreSQL charge `backend/db/schema.sql` puis `backend/db/demo.sql` à la création du volume Docker. Le fichier de démo contient le catalogue, ses photos et des données de test.

### Développement (API et Vite sur la machine)

Depuis ce dossier, dans PowerShell :

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
docker compose up -d --wait
npm run dev
```

`compose.yaml` démarre PostgreSQL et Mailpit. Le site est sur <http://127.0.0.1:5173/> et l'API sur le port 8765. Vite fait suivre `/api` et `/uploads` vers l'API.

### Tout dans Docker

```powershell
docker compose -f compose.app.yaml up -d --build --wait
```

Le `Dockerfile` construit le site avec Vite, puis lance Express sur <http://127.0.0.1:8765/> avec la base et Mailpit de `compose.yaml`. Aucun fichier `.env` n'est nécessaire, les variables sont dans `compose.app.yaml`.

### Compte de démonstration

Connecte-toi sur « Mon compte » avec `admin@supcars.test` ou `client@supcars.test`. Les deux comptes utilisent le mot de passe `SupCars-Demo-2026`.

### Commandes

| Commande               | Rôle                                                                                                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`          | API (avec `node --watch`) sur le port 8765 et Vite sur <http://127.0.0.1:5173/>                                                                                                              |
| `npm start`            | Construit le site (`npm run build`) puis démarre le serveur, qui sert `dist/`                                                                                                                |
| `npm run build`        | Construit le site dans `dist/`                                                                                                                                                               |
| `npm run admin:create` | Crée un compte administrateur (e-mail, nom et mot de passe demandés). Si l'e-mail existe déjà, une confirmation est demandée, puis le mot de passe est remplacé et les sessions sont fermées |

Les tests n'ont pas de script npm. Lance-les avec :

```powershell
node --test backend/tests/mailer.test.js frontend/tests/i18n.test.cjs
```

Le premier vérifie le mode TLS du SMTP. Le second vérifie que les dictionnaires français et anglais ont les mêmes clés et les mêmes variables, et que chaque clé utilisée dans le code existe.

### E-mails et arrêt des services

Un nouveau compte confirme son adresse avec un code à 6 chiffres reçu par e-mail (valable 15 minutes, 5 essais). Les e-mails de confirmation et de réinitialisation sont envoyés dans la langue choisie au moment de la demande. Avec les réglages de `.env.example`, ils arrivent dans [Mailpit](http://127.0.0.1:8025/).

`APP_URL` doit correspondre à l'adresse ouverte dans le navigateur, sinon les liens de réinitialisation pointent au mauvais endroit. Avec `npm start` et les ports par défaut, utilise `http://127.0.0.1:8765`.

Pour arrêter les services, lance `docker compose down` (ajoute `-f compose.app.yaml` si tu as démarré l'application complète). Les données restent dans le volume `postgres-data`. Pour repartir de la base de démonstration, ajoute `-v` : le volume est supprimé et recréé au prochain démarrage.

## En production

Le serveur écoute sur toutes les interfaces quand `NODE_ENV=production`, et utilise le port de la variable `PORT`. Renseigne `DATABASE_URL`, `APP_URL` et les variables SMTP dans l'environnement du serveur. Sur une base vide, applique `backend/db/schema.sql`, puis crée le premier administrateur avec `npm run admin:create`. En production, le cookie de session est `Secure` et l'envoi d'e-mails échoue si le SMTP n'est pas configuré.

Plusieurs administrateurs peuvent rester connectés en même temps, chacun avec sa propre session. Si deux personnes modifient la même voiture, la sauvegarde basée sur une ancienne version est refusée avec un message de conflit, sans écraser ce qui a déjà été enregistré. Les pages publiques rafraîchissent le catalogue quand on revient sur l'onglet.

## Organisation

```
frontend/
  index.html          gabarit HTML
  public/             fichiers servis tels quels : app.css, logo, police
  src/
    main.jsx          point d'entrée
    app.jsx           pages et adresses (React Router)
    pages/            une page par fichier
    components/       site/, catalogue/, account/, admin/, plus l'en-tête, le calendrier et les onglets
    hooks/            hooks réutilisables
    context/          contexte de devise (euro ou dollar)
    lib/              appels à l'API, traduction, formats, catalogue de véhicules
    data/             dictionnaires locales/fr.json et locales/en.json, pages d'information
    assets/           images importées par le code
  tests/              test des dictionnaires
backend/
  server.js, app.js   démarrage et configuration d'Express
  config/             chargement de .env et chemins
  routes/             adresses de l'API, une ressource par fichier
  controllers/        traitement des requêtes
  middleware/         authentification, envoi de photos, limite de tentatives, erreurs
  lib/                e-mails, codes de confirmation, accès aux comptes, photos, traduction des véhicules
  utils/              validation, sécurité, erreurs, sérialisation
  db/                 connexion, schema.sql et demo.sql
  scripts/            création d'un compte administrateur
  tests/              test du client SMTP
Dockerfile            image de l'application (construction Vite, puis Express)
compose.yaml          PostgreSQL et Mailpit
compose.app.yaml      compose.yaml plus l'application
dist/                 site construit par Vite (généré, ignoré par Git)
```

Express sert l'API sous `/api`, les photos sous `/uploads/:fileName` (lues dans PostgreSQL), puis le contenu de `dist/`. Pour les accès directs à une page, il renvoie `index.html` et React Router prend le relais.

### Tables PostgreSQL

`users`, `sessions`, `password_resets`, `email_verifications`, `cars`, `car_images`, `car_image_files`, `bookings` et `contact_messages`. Les photos sont dans `car_image_files` (Base64), et `cars` et `car_images` y renvoient par leur chemin `/uploads/...`.

### Langues

Les textes de l'interface sont dans `frontend/src/data/locales/fr.json` et `en.json`, avec les mêmes clés. `frontend/src/lib/translate.js` fournit `useTranslation()` et `useLanguage()`. La langue choisie est gardée dans le navigateur (français par défaut) et envoyée à l'API dans l'en-tête `X-Site-Language`, ce qui permet d'écrire les e-mails dans la bonne langue. Les erreurs connues de l'API sont traduites dans `frontend/src/lib/api-errors.js`.

Les descriptions, équipements et caractéristiques libres des véhicules viennent de la base. Le dictionnaire passe en premier. Pour le reste, le serveur peut interroger un service [LibreTranslate](https://libretranslate.com/) dont l'adresse est dans `TRANSLATE_URL` (`http://127.0.0.1:5001` par défaut). Ce service n'est pas lancé par Docker Compose, il faut le fournir toi-même. Seuls les textes de véhicules publics lui sont envoyés, jamais les noms, coordonnées ou messages des clients. Sans service joignable, le texte original reste affiché avec une indication d'erreur. Une traduction automatique peut demander une relecture.

## Pages

| Page                                               | Contenu                                                                                                                                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`, `/catalogue`, `/car?id=...`                   | Accueil, catalogue filtrable (catégorie, prix, tri) et fiche d'une voiture : présentation et prix, ce qui est inclus, fiche technique, comparatif avec deux voitures similaires, galerie, points forts, équipements |
| `/about-us`, `/contact-us`, `/information?doc=...` | Présentation, formulaire de contact, pages d'information                                                                                                                                                            |
| `/account`                                         | Inscription, connexion, profil, changement d'e-mail, suppression du compte, suivi des demandes                                                                                                                      |
| `/booking`                                         | Demande de réservation en 4 étapes avec calendrier des disponibilités                                                                                                                                               |
| `/forgot-password`, `/reset-password`              | Réinitialisation du mot de passe                                                                                                                                                                                    |
| `/admin`                                           | Tableau de bord, calendrier, voitures et photos, réservations, utilisateurs, messages                                                                                                                               |

Une période de réservation exclut le jour de retour : une location du 1er au 4 juin n'occupe pas le 4 juin. Seules les réservations confirmées bloquent des dates. Si les disponibilités ne se chargent pas, le calendrier reste bloqué et le visiteur peut réessayer.

### Appels à des services externes depuis le navigateur

- Le taux EUR/USD vient de [Frankfurter](https://api.frankfurter.dev/). Il n'est téléchargé que si le visiteur choisit les dollars.
- Quand l'administrateur ajoute une voiture, il peut chercher une marque, un modèle et une version dans le catalogue public [appByte Vehicle Catalog](https://disturbingbyte.pt/en/garagem), puis indiquer l'année exacte. Le nom affiché associe la marque et le modèle, et la puissance est convertie en chevaux métriques arrondis à l'unité. Les données trouvées préremplissent seulement les champs correspondants. Elles restent à vérifier et ne sont pas enregistrées automatiquement. Les champs absents du catalogue, le tarif et les photos sont à compléter. Le service limite les lectures à 60 par minute et par adresse IP.

La Content-Security-Policy n'autorise que ces deux adresses en plus du site.

## API REST

Toutes les routes sont sous `/api`. Les modifications exigent la session (cookie `HttpOnly`) et l'en-tête `X-CSRF-Token`.

| Méthode                  | Route                                                       | Rôle                                                                                                      |
| ------------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `POST`                   | `/api/auth/register`                                        | Créer un compte client et envoyer le code de confirmation                                                 |
| `POST`                   | `/api/auth/verify-email`                                    | Confirmer un compte ou une nouvelle adresse e-mail avec le code reçu                                      |
| `POST`                   | `/api/auth/resend-verification`                             | Renvoyer un code de confirmation                                                                          |
| `POST`                   | `/api/auth/login`, `/api/auth/logout`                       | Se connecter, se déconnecter                                                                              |
| `GET`                    | `/api/auth/me`                                              | Lire la session en cours                                                                                  |
| `POST`                   | `/api/auth/forgot-password`, `/api/auth/reset-password`     | Demander puis utiliser un lien de réinitialisation                                                        |
| `PATCH`                  | `/api/users/me`                                             | Modifier son nom et son téléphone                                                                         |
| `PATCH`                  | `/api/users/me/email`                                       | Demander un changement d'e-mail                                                                           |
| `DELETE`                 | `/api/users/me`                                             | Supprimer son compte et ses demandes                                                                      |
| `GET`                    | `/api/cars`, `/api/cars/:id`                                | Catalogue public, fiche d'une voiture avec ses deux voitures les plus proches (même catégorie, puis prix) |
| `GET`                    | `/api/cars/:id/availability`                                | Périodes indisponibles d'une voiture                                                                      |
| `GET`, `POST`            | `/api/bookings`                                             | Lister ses demandes, en créer une                                                                         |
| `PATCH`                  | `/api/bookings/:id`                                         | Annuler une demande en attente                                                                            |
| `POST`                   | `/api/public/feedback`                                      | Envoyer le formulaire de contact                                                                          |
| `POST`                   | `/api/public/car-translation`                               | Traduire un texte figurant dans un véhicule public                                                        |
| `GET`                    | `/uploads/:fileName`                                        | Lire une photo stockée en base (hors `/api`)                                                              |
| `GET`                    | `/api/admin/dashboard`, `/api/admin/calendar`               | Statistiques et calendrier                                                                                |
| `GET`, `POST`            | `/api/admin/cars`                                           | Lister ou ajouter des voitures (photos, texte de présentation, fiche technique, équipements)              |
| `PUT`, `DELETE`          | `/api/admin/cars/:id`                                       | Modifier ou supprimer une voiture                                                                         |
| `PATCH`                  | `/api/admin/cars/:id/availability`, `/api/admin/cars/order` | Masquer une voiture, ordonner le catalogue                                                                |
| `GET`, `PATCH`           | `/api/admin/bookings`, `/api/admin/bookings/:id`            | Rechercher les réservations, modifier statut, dates et note                                               |
| `GET`, `PATCH`, `DELETE` | `/api/admin/users`, `/api/admin/users/:id`                  | Lister les utilisateurs, désactiver un compte, changer son rôle, le supprimer                             |
| `GET`, `DELETE`          | `/api/admin/messages`, `/api/admin/messages/:id`            | Lire ou supprimer les messages de contact                                                                 |

Les routes `/api/users/me` sont réservées aux comptes clients, et celles de `/api/admin` aux administrateurs.

Le formulaire de contact exige un nom, un numéro de téléphone valide (France par défaut, numéros internationaux acceptés) et une adresse e-mail. Le message est facultatif, limité à 5 000 caractères. L'API accepte 10 messages par adresse IP toutes les 15 minutes. L'administration affiche les messages reçus.

## Configuration

Copie `.env.example` vers `.env`, puis adapte les valeurs.

| Variable                                  | Rôle                                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                            | URL de connexion PostgreSQL (obligatoire, le serveur refuse de démarrer sans elle)                             |
| `PORT`                                    | Port HTTP de l'application. Valeur locale : `8765`                                                             |
| `HOST`                                    | Interface d'écoute. `127.0.0.1` en local, `0.0.0.0` en production                                              |
| `NODE_ENV`                                | `development` ou `production`                                                                                  |
| `APP_URL`                                 | Adresse publique utilisée dans les liens envoyés par e-mail                                                    |
| `SESSION_DAYS`                            | Durée de conservation d'une session (7 jours par défaut)                                                       |
| `TRANSLATE_URL`                           | Adresse du service LibreTranslate. Valeur par défaut : `http://127.0.0.1:5001`                                 |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`   | Serveur SMTP et mode TLS. En développement, Mailpit accepte le SMTP sans authentification sur `127.0.0.1:1025` |
| `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Identifiants et expéditeur des e-mails                                                                         |

Ne publie jamais `.env` ni ses secrets. Le dépôt ignore déjà ce fichier.

### E-mails via SMTP Gmail

Renseigne ces variables dans `.env` ou dans l'environnement du serveur :

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=votre-adresse@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-application
SMTP_FROM="SupCars <votre-adresse@gmail.com>"
```

Utilise un mot de passe d'application Google, pas le mot de passe habituel du compte. Il demande la validation en deux étapes et peut être indisponible selon les règles du compte. Ne désactive jamais la vérification des certificats TLS.

Règle `APP_URL` sur l'adresse du site, puis redémarre le serveur. Pour tester, demande le renvoi d'un code avec un compte non confirmé, ou « Mot de passe oublié » avec un compte confirmé. La réponse du site est la même que l'e-mail parte ou non, donc vérifie la boîte de réception et les journaux du serveur. Si le réseau bloque les ports SMTP sortants (25, 465, 587), aucun e-mail ne partira.

## Dépannage

- **La base refuse la connexion** : vérifie son état avec `docker compose ps -a`. Si l'initialisation échoue, lis `docker compose logs db`.
- **Le catalogue de démonstration est vide ou ancien** : `schema.sql` et `demo.sql` ne s'exécutent qu'à la création du volume. Lance `docker compose down -v`, puis redémarre.
- **Les e-mails n'arrivent pas** : contrôle les paramètres SMTP et le mot de passe d'application Google. En local, ouvre Mailpit sur <http://127.0.0.1:8025/>.
- **Les descriptions ne sont pas traduites** : aucun service ne répond sur `TRANSLATE_URL`. Lance une instance LibreTranslate ou ignore ce message, le texte original reste affiché.
- **Une photo ne s'affiche pas** : vérifie son type (AVIF, JPEG, PNG ou WebP) et sa taille maximale de 5 Mo.
- **Le port est déjà utilisé** : change `PORT` dans `.env`. Vite garde le port 5173 et doit alors faire suivre `/api` et `/uploads` vers le nouveau port, ce qui se règle dans `vite.config.mjs`.

## Sécurité

- Les mots de passe sont hachés avec scrypt. À la connexion, le serveur crée un jeton aléatoire, l'envoie dans un cookie `HttpOnly` et `SameSite=Strict`, et ne garde que son empreinte SHA-256 dans la table `sessions`. Une session peut donc être fermée côté serveur.
- Le jeton CSRF est exigé pour toute modification. Les tentatives sont limitées sur l'authentification et sur le formulaire de contact.
- Helmet pose les en-têtes de sécurité, dont une Content-Security-Policy qui n'autorise que les scripts du site.
- Les requêtes SQL sont paramétrées et les entrées sont validées côté serveur.
- Photos : le type est lu dans le contenu du fichier (AVIF, JPEG, PNG, WebP), 5 Mo maximum, 1 photo principale et 12 photos supplémentaires par voiture.
- L'inscription crée toujours un compte client. Le premier administrateur se crée avec `npm run admin:create`, et seul un administrateur peut ensuite donner ce rôle depuis le site.
- Quand un compte change de rôle, est désactivé ou change de mot de passe, ses sessions, ses liens de réinitialisation et ses codes en attente sont supprimés.
- Un compte n'est activé que par la personne qui connaît à la fois le code reçu par e-mail et le mot de passe choisi à l'inscription. Le vrai propriétaire d'une adresse peut refaire une inscription non confirmée.
