# User Service (Resource Server Keycloak)

Ce microservice ne gere plus le login ni le hash du mot de passe.

Responsabilites:

- Valider les JWT emis par Keycloak
- Gerer le profil utilisateur dans MongoDB

## Stack

- NestJS
- MongoDB via @nestjs/mongoose
- Validation JWT via passport-jwt + jwks-rsa

## Variables d'environnement

- MONGODB_URI (default: mongodb://127.0.0.1:27017/user-service)
- PORT (default: 3000)
- KEYCLOAK_BASE_URL (default: http://localhost:8080)
- KEYCLOAK_REALM (default: master)
- KEYCLOAK_ISSUER (optionnel, prioritaire sur BASE_URL+REALM)
- KEYCLOAK_JWKS_URI (optionnel, prioritaire)
- KEYCLOAK_AUDIENCE (optionnel, selon config client Keycloak)

Par defaut, si non fournis:

- issuer = {KEYCLOAK_BASE_URL}/realms/{KEYCLOAK_REALM}
- jwks = {issuer}/protocol/openid-connect/certs

## User Schema

- keycloakId (String, requis, unique)
- firstName (String, requis)
- lastName (String, requis)
- email (String, requis, unique)
- role (String, enum: STUDENT | ADMIN, default: STUDENT)

Le champ password a ete retire.

## Endpoints

Tous les endpoints users sont proteges par Bearer token Keycloak.

- POST /users/profile
- GET /users/me

## Flux attendu

1) Utilisateur s'authentifie via Keycloak (frontend/gateway)
2) Frontend envoie le token Bearer au user-service
3) user-service valide automatiquement le token via JWKS Keycloak
4) user-service cree/lit le profil MongoDB

## Test rapide Postman

Base URL: http://localhost:3000

Headers:

- Authorization: Bearer <token_keycloak_valide>

### POST /users/profile

Body JSON (optionnel pour completer les noms si absents du token):

{
  "firstName": "Ali",
  "lastName": "Brahimi",
  "role": "STUDENT"
}

Le service prend keycloakId=sub et email depuis le token.

### GET /users/me

Retourne le profil MongoDB associe au sub du token.

## Lancer le projet

npm install
npm run start:dev
