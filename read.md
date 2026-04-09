# CRM Pro

This is a simple CRM web app built with a React/Vite frontend and an Express backend using SQLite.
I worked on this project with some help from AI, so the result is a mix of my own work and guided improvements.

## What it does

- User authentication and auth-protected pages
- Lead management with create/update/delete support
- Notes, tasks, and activity tracking
- Dashboard analytics and calendar views
- Responsive frontend UI built with React and Tailwind-style components

## Project structure

- `backend/` — Express API server
  - `server.js` — main backend entry point
  - `routes/` — API routes for auth, leads, notes, and analytics
  - `models/` — database setup and models
  - `middleware/` — auth middleware
- `frontend/` — React client app
  - `src/` — React source code
  - `src/components/` — reusable UI and page components
  - `src/api/` — API client helpers
  - `src/context/` — app auth context

## Setup and run

### Backend

1. Open terminal in `crm-pro/backend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend server:
   ```bash
   npm run dev
   ```
4. The API should run at:
   ```
   http://localhost:5000
   ```

### Frontend

1. Open terminal in `crm-pro/frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend app:
   ```bash
   npm run dev
   ```
4. The UI should open at:
   ```
   http://localhost:5173
   ```

## Notes

- The backend uses SQLite for local data storage.
- The frontend expects the API to be available on `http://localhost:5000`.
- If port `5000` is already in use, stop the existing process or change the backend port.

## AI-assisted help

I wrote this project with AI help for troubleshooting and polishing the app flow. AI helped me:

- identify missing dependencies
- fix startup issues and port conflicts
- clean up the frontend build warnings
- make the README clear and easy to follow

## Quick tip

Run backend first, then frontend. That way the React app can connect to the API without any errors.
