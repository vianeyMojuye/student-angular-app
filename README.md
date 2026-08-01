# Student Angular App

Application pédagogique en deux parties : une API REST factice (`json-server`) et un front Angular 21 qui la consomme, avec un CRUD complet et un exemple d'appel à une API publique.

## Structure du projet

```
.
├── backend/    API REST (json-server) — gestion des étudiants
└── frontend/   Application Angular 21 (signals, Signal Forms)
```

## Backend

API REST basée sur [json-server](https://github.com/typicode/json-server), servant les données du fichier `backend/db.json` (liste d'étudiants : nom, matière, note, email).

```bash
cd backend
npm install
npm start
```

L'API est disponible sur `http://localhost:3000`. Ressource principale : `/etudiants` (GET, POST, PUT, DELETE).

## Frontend

Application Angular 21 (standalone components, signals, Signal Forms) avec deux écrans :

- **Étudiants** (`/etudiants`) : liste, ajout, édition, suppression des étudiants via l'API backend, avec validation de formulaire (Signal Forms) et état centralisé sous forme de signals (`ApiService`).
- **API publique** (`/public-api`) : exemple d'appel à une API externe ([JSONPlaceholder](https://jsonplaceholder.typicode.com/)), avec recherche et affichage du dernier appel effectué.

```bash
cd frontend
npm install
npm start
```

L'application est disponible sur `http://localhost:4200`. Elle nécessite que le backend tourne sur `http://localhost:3000`.

## Lancer l'ensemble

1. Démarrer le backend (`cd backend && npm start`)
2. Démarrer le frontend dans un autre terminal (`cd frontend && npm start`)
3. Ouvrir `http://localhost:4200`
