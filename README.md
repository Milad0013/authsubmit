# AuthSubmit

A full-stack task-submission web application. Managers assign tasks and receive verifiable
proof of completion, with role-based access for three user tiers (admin, manager,
employee). Built with Node.js, Express and MongoDB.

## Features

- **Role-based access control** across three tiers: admin, manager, employee.
- Task assignment with proof-of-completion submission and manager review.
- Authentication with hashed passwords (bcrypt) and JWT sessions.
- File uploads handled via Multer / GridFS.
- Email notifications via Nodemailer.

## Tech stack

- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT, bcrypt, cookie-parser
- **Uploads:** Multer, multer-gridfs-storage
- **Email:** Nodemailer
- **Frontend:** HTML, CSS, vanilla JavaScript (`public/`, `Views/`)

## Project structure

| Path | Responsibility |
|------|----------------|
| `index.js` | App entry point. |
| `Config/` | Database and upload configuration. |
| `Controllers/` | Request handlers (users, assignments, feedback, views). |
| `Models/` | Mongoose schemas (User, Assignment, Comment). |
| `Middlewares/` | Auth middleware. |
| `Routes/` | Route definitions. |
| `Views/` + `public/` | Frontend pages, styles and scripts. |

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root with your own values:
   ```
   PORT=
   MONGO_DB_URI=
   JWT_SECRET=
   ADMIN_EMAIL=
   ADMIN_PASS=
   EMAIL_HOST=
   EMAIL_PORT=
   EMAIL_USER=
   EMAIL_PASSWORD=
   TECNICAL_TEAM_MAIL=
   ```
3. Run the app:
   ```bash
   npm start      # or: npm run dev  (with nodemon)
   ```

> **Security note:** never commit your real `.env` — it holds database credentials and
> secrets. This repository's `.gitignore` already excludes `.env` and `node_modules/`.

## Author

Milad Alkhatib
