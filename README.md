# CardLink

Digital greeting cards shared as a link. React (Vite) frontend + Spring Boot 3 backend.

# CardLink

Interactive digital greeting cards shared as a link. Make a wish, blow out candles using your microphone, add photos and music, and track opens.

🔗 **Live demo:** [cardlink-ten.vercel.app](https://cardlink-ten.vercel.app)

**Tech:** React, Vite, Spring Boot 3, Java 17, PostgreSQL (Neon), Docker, Render, Vercel


## Features
- Envelope that opens with a tap, typewriter message, confetti
- Birthday: recipient makes a wish, then blows out candles by blowing into the microphone (tap fallback)
- Sender's wish inbox and song control on a private manage page (/m/<token>)
- Music on open: Happy Birthday, Twinkle Twinkle, Ode to Joy, Jingle Bells (public-domain tunes, synthesized), or your own MP3 link
- Up to 4 photos, 1-9 candles, message ideas per occasion, optional open date with countdown

Microphone works only on https:// or http://localhost. Tune sensitivity with BLOW_THRESHOLD in frontend/src/blow.js.
If you ran the old version, delete backend/data before starting.

## Requirements
- Java 17+
- Maven 3.9+
- Node.js 18+

## Run locally

Terminal 1 (backend, http://localhost:8080):
    cd backend
    mvn spring-boot:run

Terminal 2 (frontend, http://localhost:5173):
    cd frontend
    copy .env.example .env      (Windows)   |   cp .env.example .env   (Mac/Linux)
    npm install
    npm run dev

Uses an H2 file database by default (backend/data/). No DB setup needed locally.

## Use MySQL locally (optional)
    CREATE DATABASE cardlink;
Windows CMD:
    set DB_URL=jdbc:mysql://localhost:3306/cardlink
    set DB_USER=root
    set DB_PASSWORD=yourpassword
    mvn spring-boot:run

## Deploy

1. Push to GitHub
    git init
    git add .
    git commit -m "CardLink"
    git branch -M main
    git remote add origin https://github.com/<you>/cardlink.git
    git push -u origin main

2. Database (Render PostgreSQL, free)
   Render > New > PostgreSQL > create. Copy host, port, database, user, password.

3. Backend (Render Web Service)
   Render > New > Web Service > pick repo
   - Root Directory: backend
   - Runtime: Docker
   - Environment variables:
       DB_URL          jdbc:postgresql://<host>:5432/<database>
       DB_USER         <user>
       DB_PASSWORD     <password>
       ALLOWED_ORIGINS https://<your-app>.vercel.app
   Deploy. Note the URL: https://<backend>.onrender.com

4. Frontend (Vercel)
   Vercel > Add New > Project > pick repo
   - Root Directory: frontend
   - Framework: Vite
   - Environment variable: VITE_API_URL = https://<backend>.onrender.com
   Deploy.

5. Update ALLOWED_ORIGINS on Render with the final Vercel URL and redeploy.

## API
    POST /api/cards                 -> {shortId, manageToken}
    GET  /api/cards/{shortId}       -> card, or {locked, unlockAt} before the open date
    POST /api/cards/{shortId}/wish  {wish}
    GET  /api/manage/{token}        -> views, wish, song
    PUT  /api/manage/{token}/song   {song, customSongUrl}
