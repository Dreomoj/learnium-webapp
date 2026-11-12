# Learnium Web App

Multitenant web app for Learnium. Front end only for now, built on mock data (`src/data/mock.js`).

- **Student / parent** (`/app`): home, learn and lesson player, assignments, progress, my children, live classes, Talk (translation), messages, settings
- **School admin / teacher** (`/school`): home, classes, people (invite, CSV import), live classes, assignments, library, reports, messages, plan and billing, audit log, settings
- **Learnium super admin** (`/admin`): dashboard, tenants, waitlist, users, plans and billing, content library, review queue, support, staff, audit log, system status
- **Live room** (`/live/:id`): join check, video tiles, captions, signing view, translation, hand raise, chat, people, recording consent
- **Auth** (`/login`, `/join`, `/signup/school`): one-time code sign in, invitation, school setup

## Run

```
npm install
npm run dev     # http://localhost:5200
npm run build
```

On the sign-in page choose "Try the demo as someone" to enter as any role. Use the account menu, bottom left, to switch roles.

Stack: Vue 3, Vite, Tailwind 4, vue-router, lucide. Design follows the Learnium Design System (Inter, pill controls, white cards with a soft gradient wash).

PRD: Google Doc "Learnium PRD: Sign to Speech App", tab "Web App (Multitenant) PRD".
