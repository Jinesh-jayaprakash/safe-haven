# Safe Haven — Child Protection & Safety Platform

A modern web application empowering child protection through prevention education, safe reporting, emergency alerts, and community support.

## Features

- **Login** — Name, dual address fields, age, gender (Male/Female), passport photo upload, Google sign-in
- **Navbar** — Quick access to all safety categories
- **Safe Places Map** — Interactive map with temples, churches, and police stations
- **Touch Safety** — Good touch / bad touch education with actionable guidance
- **Emergency Center** — ALERT button sends SMS with live GPS location to 4 trusted contacts; emergency video recording & sharing
- **Voice Messages** — Speech-to-text recording and text-to-speech supportive replies
- **AI Chat Support** — Empathetic conversational chatbot for genuine situation discussions
- **Zip Connect Game** — LinkedIn-style number path puzzle (Easy / Medium / Hard)
- **Helplines** — Childline (1098), POCSO (14417), Women & Child (181), NCPCR, Police (100), Ambulance (102)
- **Motivational Quotes** — Rotating inspirational quotes for a modern, uplifting aesthetic

## Getting Started

```bash
cd safe-haven
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for Production

```bash
npm run build
npm run preview
```

## Google Sign-In (Account Picker)

1. Copy `.env.example` to `.env`
2. Create a [Google Cloud OAuth Client ID](https://console.cloud.google.com/apis/credentials) (Web application)
3. Add **Authorized JavaScript origins**: `http://localhost:5173`
4. Paste your Client ID into `.env`:
   ```
   VITE_GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
   ```
5. Restart the dev server

Clicking **Sign in with Google** opens Google's official account picker (`select_account`) so users can choose which Google account to use.

## Live Location

- Toggle **Use Live Location** on the login page, navbar, Safe Places map, or Emergency page
- When enabled, the app continuously tracks GPS for maps, safe-place distances, and emergency alerts
- A green pulsing indicator shows when live tracking is active

## Tech Stack

React · Vite · React Router · Leaflet · Web Speech API · MediaRecorder API · Geolocation API
