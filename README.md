# SupCars

Par Pauline Liu (xay4yi) et Camille Mbiandji (cmmbj) Groupe C

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111827)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

Application complète de location de voitures, pensée pour une petite équipe de gestion.
Elle permet aux visiteurs de parcourir le catalogue, comparer les véhicules, créer un compte,
confirmer une adresse e-mail et demander une réservation. Les administrateurs disposent d'un
espace dédié pour gérer la flotte, les disponibilités, les réservations, les utilisateurs et les messages.

## Fonctionnalités

- Catalogue filtrable par catégorie, prix et ordre de tri.
- Carrousel centré des annonces sur l'accueil : les cartes glissent horizontalement avec le défilement vertical de la page, dans les deux sens et sans avoir à survoler le carrousel. Le scroll de la page n'est jamais bloqué. Navigation par points, clavier et balayage tactile, sans flèches ni boutons sur les vignettes ; le nom de la voiture ouvre sa fiche. L'animation liée à la page est désactivée avec la réduction des animations.
- Fiches véhicules détaillées avec galerie, équipements, spécifications et recommandations.
- Réservation en plusieurs étapes avec calendrier des dates disponibles.
- Comptes clients, vérification par code e-mail et réinitialisation du mot de passe.
- Tableau de bord administrateur pour les voitures, réservations, utilisateurs et contacts.
- Interface bilingue français/anglais et traduction automatique des descriptions et contenus véhicules via LibreTranslate.
- Gestion des images avec stockage local persistant.
- Sessions sécurisées, protection CSRF, limites de tentatives et mots de passe hachés.

## Stack technique

| Composant | Technologies |
| --- | --- |
| Interface | React 19, React Router 7, Vite 6 |
| API | Node.js 22+, Express 5 |
| Base de données | PostgreSQL 17 |
| Services locaux | Docker Compose, LibreTranslate |
| Sécurité | scrypt, sessions SHA-256, cookies HttpOnly, CSRF, Helmet |
| E-mails | Nodemailer avec SMTP Gmail ou impression des liens en développement |

## Prérequis

- Node.js 22 ou plus récent
- npm (fourni avec Node.js)
- Docker Desktop avec Docker Compose
- Un navigateur moderne

Pour vérifier les versions installées :

```powershell
node --version
npm --version
docker --version
docker compose version
```

## Premier lancement

Dans PowerShell, depuis ce dossier :

```powershell
Copy-Item .env.example .env
```

Dans `.env`, remplace `CHANGE_THIS_PASSWORD` (dans `POSTGRES_PASSWORD` et `DATABASE_URL`). Puis :

```powershell
npm install
docker compose up -d db translate
npm run db:migrate
npm run admin:create
npm start
```

Le site est alors disponible sur <http://127.0.0.1:8765/>. La connexion se fait sur la page "Mon compte" : un administrateur est redirigé vers le tableau de bord (`admin.html`), que les autres visiteurs ne peuvent pas ouvrir.

| Commande | Rôle |
| --- | --- |
| `npm start` | Construit le site (`npm run build`) puis démarre le serveur |
| `npm run dev` | Mode développement : API sur le port 8765, Vite sur <http://127.0.0.1:5173/> |
| `npm run db:migrate` | Crée les tables (`backend/db/schema.sql`) ; peut être relancée sans risque |
| `npm run admin:create` | Crée un compte administrateur (e-mail, nom, mot de passe demandés). Si l'e-mail appartient déjà à un compte, une confirmation est demandée, son mot de passe est remplacé et ses sessions sont fermées |

Les nouveaux comptes doivent confirmer leur adresse e-mail avec un code à 6 chiffres reçu par e-mail (valable 15 minutes, 5 essais). Les e-mails de confirmation et de réinitialisation utilisent la langue choisie au moment de la demande. Sans serveur SMTP, mets `DEV_PRINT_EMAIL_LINKS=true` dans `.env` : les codes de confirmation et les liens de réinitialisation s'affichent dans la console du serveur en développement uniquement.

Pour arrêter les services : `docker compose down` (les données et les modèles restent dans leurs volumes Docker).

## Hébergement en ligne

En production, le serveur écoute sur toutes les interfaces et utilise le port fourni par l'hébergeur (`PORT`). Configure `DATABASE_URL`, `APP_URL` et les paramètres SMTP dans le tableau de bord de l'hébergeur, pas dans un fichier `.env` publié. Exécute `npm run db:migrate` après avoir créé la base hébergée.

Sans stockage objet, les photos doivent être stockées sur un disque persistant :
configure `UPLOAD_DIRECTORY` vers le dossier monté par l'hébergeur.
`TRANSLATE_URL` peut pointer vers un service LibreTranslate hébergé ; sans cette
variable, l'application conserve l'adresse locale utilisée en développement.

Les descriptions sont traduites sur les fiches et dans le carrousel. Le texte original reste
visible pendant la traduction ; une erreur de traduction est signalée sans masquer le texte.
LibreTranslate fonctionne gratuitement en local avec `docker compose up -d translate`.
Sur un hébergement distant, il faut aussi héberger ce service et définir `TRANSLATE_URL` :
le service local de votre ordinateur n'est pas accessible depuis le serveur distant.

Plusieurs administrateurs peuvent rester connectés, chacun avec sa propre session.
Si deux personnes modifient la même voiture, une sauvegarde basée sur une ancienne version
est refusée avec un message de conflit, sans écraser les changements déjà enregistrés.
Les pages publiques rafraîchissent le catalogue au retour sur l'onglet pour afficher les
dernières descriptions.

### Photos partagées avec Neon Object Storage

Pour partager les photos entre plusieurs ordinateurs, configure un bucket **privé**
Neon Object Storage. Dans le `.env` de chaque serveur, renseigne
`IMAGE_STORAGE_BUCKET` (par exemple `car-images`) et les quatre variables
`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`.
Utilise le même bucket et la même branche que pour la base de données.
Les clés restent côté serveur : ne les publie jamais dans Git ni dans le frontend.

Depuis l'ordinateur qui possède les photos existantes, exécute une seule fois :

```powershell
npm run images:migrate
```

Cette commande transfère les photos référencées par les voitures et leurs galeries,
vérifie leur contenu par SHA-256, et conserve la base et les fichiers locaux.
Elle peut être relancée. Redémarre ensuite les serveurs avec `npm start`.
Les adresses `/uploads/...` restent identiques ; les nouvelles photos sont
directement enregistrées dans le stockage partagé. Sans `IMAGE_STORAGE_BUCKET`,
le fonctionnement reste local. N'ajoute pas de photos pendant le transfert initial.
En mode partagé, une erreur du stockage est remontée : aucune copie locale
de secours ne masque une mauvaise configuration.

## Organisation

```
frontend/
  index.html          gabarit HTML de l'application
  public/             fichiers servis tels quels : app.css, logo, favicon, police
  src/
    main.jsx          point d'entrée de l'application
    app.jsx           liste des pages et de leurs adresses (React Router)
    pages/            une page par fichier
    components/       composants : site/, catalogue/, account/, admin/
    hooks/            hooks réutilisables
    context/          contextes React (devise, langue)
    lib/              appels à l'API, formats, traduction
    data/             dictionnaire français/anglais, textes des pages d'information
backend/
  server.js, app.js   démarrage et configuration d'Express
  routes/             adresses de l'API, par ressource
  controllers/        traitement des requêtes
  middleware/         authentification, envoi de photos, limite de tentatives, erreurs
  lib/                e-mails, codes de confirmation
  utils/              validation, sécurité, erreurs
  db/                 connexion et schéma PostgreSQL
  scripts/            commandes `db:migrate` et `admin:create`
storage/uploads/      photos envoyées depuis l'administration
dist/                 site construit par `npm run build` (généré, à ne pas modifier)
```

`dist/` contient le résultat de la construction par Vite : `index.html`, le JavaScript regroupé et minifié (`assets/`), la feuille de style et les images. Express envoie ces fichiers au navigateur, puis React affiche la page demandée. Ce dossier est recréé à chaque `npm start` ; il est ignoré par Git.

Les photos sources de `cars-pics/`, les images de `storage/uploads/` et les configurations
d'outillage sont conservées : une absence d'import JavaScript ne signifie pas qu'elles
sont inutiles. Les tarifs de l'accueil sont regroupés dans une liste, sans modifier
leurs textes ni leurs montants.

Tout le comportement des pages est écrit en React. Les pages publiques sont écrites en anglais ; `frontend/src/lib/translate.js` les affiche en français (langue par défaut) à partir du dictionnaire `frontend/src/data/translations.js`. Les interfaces du compte, de réservation et d'administration utilisent des libellés français et anglais explicites ; les erreurs connues de l'API sont traduites dans `frontend/src/lib/api-errors.js`. La langue choisie est gardée dans le navigateur.

Les traductions du dictionnaire restent prioritaires. Les descriptions, équipements et caractéristiques libres des véhicules sont traduits automatiquement par LibreTranslate sur cet ordinateur, sans envoi à un service externe. Seuls les textes de véhicules publics peuvent être transmis au moteur ; les noms, coordonnées et messages des clients ne sont pas traduits. Au premier lancement, LibreTranslate télécharge ses modèles français et anglais et peut mettre plusieurs minutes à démarrer. Les modèles et le service nécessitent environ 1 Go de mémoire. En cas d'indisponibilité, le texte original reste visible avec une indication ; la traduction automatique peut nécessiter une vérification humaine.

Dans le CSS et les composants des pages publiques, les classes `site-` concernent le site (par exemple `site-avantages` et `site-etapes-location`). La classe `banniere-accueil` désigne la première section de l'accueil.

## Pages

| Page | Contenu |
| --- | --- |
| `index.html`, `catalogue.html`, `car.html?id=...` | Accueil, catalogue filtrable (catégorie, prix, tri) et fiche d'une voiture : présentation et prix, ce qui est inclus, fiche technique, comparatif avec deux voitures similaires, galerie, points forts, équipements |
| `about-us.html`, `contact-us.html`, `information.html?doc=...` | Présentation, formulaire de contact, pages d'information |
| `account.html` | Inscription, connexion, profil, changement d'e-mail, suppression du compte, suivi des demandes |
| `booking.html` | Demande de réservation en 4 étapes avec calendrier des disponibilités |
| `forgot-password.html`, `reset-password.html` | Réinitialisation du mot de passe |
| `admin.html` | Tableau de bord, calendrier, voitures et photos, réservations, utilisateurs, messages |

Une période de réservation exclut le jour de retour : une location du 1er au 4 juin n'occupe pas le 4 juin. Seules les réservations confirmées bloquent des dates.
Si les disponibilités ne peuvent pas être chargées, le calendrier reste bloqué et le visiteur peut réessayer.

Lors de l'ajout d'une voiture, l'administrateur peut rechercher une marque, un modèle et une version dans le catalogue public [appByte Vehicle Catalog](https://disturbingbyte.pt/en/garagem), puis indiquer l'année exacte. Le nom affiché associe la marque et le modèle ; la puissance est convertie en chevaux métriques et arrondie à l'unité. Les données disponibles préremplissent uniquement les champs correspondants ; elles restent à vérifier et ne sont pas enregistrées automatiquement. Les champs absents du catalogue, le tarif et les photos restent à compléter. La recherche contacte directement le service externe depuis le navigateur (limite : 60 lectures par minute et par adresse IP).

## API REST

Toutes les routes sont sous `/api`. Les modifications exigent la session (cookie `HttpOnly`) et l'en-tête `X-CSRF-Token`.

| Méthode | Route | Rôle |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Créer un compte client et envoyer le code de confirmation |
| `POST` | `/api/auth/verify-email` | Confirmer un compte ou une nouvelle adresse e-mail avec le code reçu |
| `POST` | `/api/auth/resend-verification` | Renvoyer un code de confirmation |
| `POST` | `/api/auth/login`, `/api/auth/logout` | Se connecter, se déconnecter |
| `GET` | `/api/auth/me` | Lire la session en cours |
| `POST` | `/api/auth/forgot-password`, `/api/auth/reset-password` | Demander puis utiliser un lien de réinitialisation |
| `PATCH` | `/api/users/me` | Modifier son nom et son téléphone |
| `PATCH` | `/api/users/me/email` | Demander un changement d'e-mail |
| `DELETE` | `/api/users/me` | Supprimer son compte et ses demandes |
| `GET` | `/api/cars`, `/api/cars/:id` | Catalogue public, fiche d'une voiture avec ses deux voitures les plus proches (même catégorie, puis prix) |
| `GET` | `/api/cars/:id/availability` | Périodes indisponibles d'une voiture |
| `GET`, `POST` | `/api/bookings` | Lister ses demandes, en créer une |
| `PATCH` | `/api/bookings/:id` | Annuler une demande en attente |
| `POST` | `/api/public/feedback` | Envoyer le formulaire de contact |
| `POST` | `/api/public/car-translation` | Traduire un texte figurant dans un véhicule public avec le moteur local |
| `GET` | `/api/admin/dashboard`, `/api/admin/calendar` | Statistiques et calendrier |
| `GET`, `POST` | `/api/admin/cars` | Lister ou ajouter des voitures (photos, texte de présentation, fiche technique, équipements) |
| `PUT`, `DELETE` | `/api/admin/cars/:id` | Modifier ou supprimer une voiture |
| `PATCH` | `/api/admin/cars/:id/availability`, `/api/admin/cars/order` | Masquer une voiture, ordonner le catalogue |
| `GET`, `PATCH` | `/api/admin/bookings`, `/api/admin/bookings/:id` | Rechercher les réservations ; modifier statut, dates et note |
| `GET`, `PATCH`, `DELETE` | `/api/admin/users`, `/api/admin/users/:id` | Lister tous les utilisateurs, désactiver un compte, changer son rôle, le supprimer |
| `GET`, `DELETE` | `/api/admin/messages`, `/api/admin/messages/:id` | Lire ou supprimer les messages de contact |

Le formulaire de contact exige un nom, un numéro de téléphone valide (France par défaut, numéros internationaux acceptés) et une adresse e-mail. Le message est facultatif et limité à 5 000 caractères. L'API limite l'envoi à 10 messages par adresse IP toutes les 15 minutes ; les messages reçus sont consultables dans l'administration.

## Configuration

Commencez depuis `.env.example`, puis adaptez les valeurs nécessaires à votre environnement.

| Variable | Rôle |
| --- | --- |
| `PORT` | Port HTTP de l'application. Valeur locale : `8765` |
| `HOST` | Interface d'écoute. Locale par défaut : `127.0.0.1` |
| `NODE_ENV` | Utiliser `development` ou `production` |
| `DATABASE_URL` | URL de connexion PostgreSQL |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Identifiants du conteneur PostgreSQL |
| `SESSION_DAYS` | Durée de conservation d'une session |
| `APP_URL` | Adresse publique utilisée dans les liens envoyés par e-mail |
| `UPLOAD_DIRECTORY` | Dossier persistant contenant les photos ; `storage/uploads` par défaut |
| `TRANSLATE_URL` | URL du service LibreTranslate ; valeur locale : `http://127.0.0.1:5001` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | Serveur SMTP et mode TLS |
| `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Identifiants et expéditeur des e-mails |
| `DEV_PRINT_EMAIL_LINKS` | Afficher les codes et liens en console en développement |

Ne publiez jamais `.env` ou ses secrets. Le dépôt ignore déjà ce fichier.

### E-mails via SMTP Gmail

Configurez les variables suivantes dans `.env` en local ou dans les paramètres de l'hébergeur :

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=votre-adresse@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-application
SMTP_FROM="SupCars <votre-adresse@gmail.com>"
```

Utilisez un **mot de passe d'application Google**, pas le mot de passe habituel du compte. Cette fonctionnalité nécessite la validation en deux étapes et peut être indisponible selon les règles de votre compte. Ne désactivez jamais la vérification des certificats TLS.

Configurez `APP_URL` avec l'adresse du site concerné, puis redémarrez le serveur. Testez le renvoi d'un code de confirmation avec un compte non confirmé ou « Mot de passe oublié » avec un compte confirmé. La réponse générique du site ne prouve pas la livraison ; vérifiez la réception et les journaux du serveur.

**Render gratuit bloque les connexions SMTP sortantes sur les ports 25, 465 et 587.** Cette configuration Gmail fonctionne uniquement sur un réseau ou un hébergement qui autorise ces connexions. Un changement de port vers 587 ne résout pas la limitation de Render gratuit.

## Dépannage

- **La base refuse la connexion** : vérifiez que les conteneurs sont démarrés avec `docker compose ps`, puis relancez `docker compose up -d db`.
- **La migration échoue** : contrôlez `DATABASE_URL` et la correspondance du mot de passe PostgreSQL avec `POSTGRES_PASSWORD`.
- **Les e-mails ne sont pas reçus** : vérifiez les paramètres SMTP, le mot de passe d'application Google et l'accès aux ports depuis l'hébergeur. Render gratuit bloque les ports SMTP utilisés par Gmail. En développement uniquement, sans SMTP, activez `DEV_PRINT_EMAIL_LINKS=true`.
- **LibreTranslate met du temps à démarrer** : lors du premier lancement, les modèles sont téléchargés dans le volume Docker `translate-models`.
- **Une photo ne s'affiche pas** : vérifiez son type (AVIF, JPEG, PNG ou WebP), sa taille maximale de 5 Mo et le dossier `UPLOAD_DIRECTORY`.
- **Erreur de port déjà utilisé** : modifiez `PORT` dans `.env` ; en mode développement, Vite utilise alors toujours le port `5173` et fait suivre `/api` vers le port `8765` ou celui configuré dans `vite.config.mjs`.

## Sécurité

- Mots de passe hachés avec scrypt. À la connexion, le serveur crée un jeton aléatoire, l'envoie dans un cookie `HttpOnly` et `SameSite=Strict`, et n'en garde que l'empreinte SHA-256 dans la table `sessions` : une session peut donc être fermée côté serveur.
- Jeton CSRF exigé pour toute modification ; limitation du nombre de tentatives sur l'authentification et le formulaire de contact.
- En-têtes de sécurité (Helmet) avec une Content-Security-Policy qui n'autorise que les scripts du site.
- Requêtes SQL paramétrées ; entrées validées côté serveur.
- Photos : type vérifié sur le contenu du fichier (AVIF, JPEG, PNG, WebP), 5 Mo maximum, 1 photo principale et 12 photos supplémentaires par voiture.
- Le rôle administrateur ne peut pas être obtenu depuis le site : l'inscription crée toujours un compte client. Le premier administrateur se crée avec `npm run admin:create` (accès au serveur nécessaire) ; ensuite seul un administrateur peut donner ce rôle à un autre compte.
- Quand un compte change de rôle, est désactivé ou change de mot de passe, toutes ses sessions, ses liens de réinitialisation et ses codes en attente sont supprimés.
- Un compte n'est activé que par la personne qui connaît à la fois le code reçu par e-mail et le mot de passe choisi à l'inscription ; une inscription non confirmée peut être refaite par le vrai propriétaire de l'adresse.
