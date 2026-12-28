<div align="center">

# Stella Maris Lost & Found Connect

**A campus web app that helps students report, find and claim lost belongings.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-API-777BB4?logo=php&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)

[Features](#features) · [Screenshots](#screenshots) · [Getting started](#getting-started-windows-with-xampp) · [Roadmap](#roadmap)

![Home page](screenshots/home.png)

</div>

## About
Lost items on campus are usually tracked through notice boards and word of mouth. This project brings the whole process into one place: a student reports an item, an admin verifies the report, and the owner claims the matching found item.

## Features

**Students**
- Register and log in
- Report lost or found items with photos
- Browse and search all reported items
- See matches for their lost reports
- Claim a found item and track the claim
- Edit and resubmit a rejected lost report

**Admins**
- Verify or reject lost item reports
- Approve or reject claims, comparing lost and found photos side by side
- Block or unblock users and create new admins
- View analytics on reports and claims

## How it works
1. A student reports a **lost** item.
2. An admin **verifies** the report.
3. Someone reports a matching **found** item.
4. The owner submits a **claim**.
5. An admin reviews it and **approves** or rejects it.

## Screenshots

| Student dashboard | Browse items |
|---|---|
| ![Student dashboard](screenshots/student-dashboard.png) | ![Browse items](screenshots/browse-items.png) |
| **Report an item** | **Admin dashboard** |
| ![Report item](screenshots/report-item.png) | ![Admin dashboard](screenshots/admin-dashboard.png) |
| **Claim management** | |
| ![Claim management](screenshots/claims-management.png) | |

*Screenshots use made-up demo data.*

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Axios, CSS |
| Backend | PHP |
| Database | PostgreSQL |

## Project structure
```
├── backend/        PHP API
├── frontend/       React app
├── screenshots/    Images used in this README
├── docs/           Demo version for GitHub Pages
└── database.sql    Database tables
```

## Getting started (Windows with XAMPP)

**You need:** [XAMPP](https://www.apachefriends.org/), [PostgreSQL](https://www.postgresql.org/download/) and [Node.js](https://nodejs.org/) (LTS).

1. Download this project (**Code → Download ZIP**) and unzip it.
2. Turn on PostgreSQL in PHP: open `C:\xampp\php\php.ini`, remove the `;` before `extension=pgsql`, and save.
3. Create the database. In pgAdmin, create a database named `lost_found_campus`, open its Query Tool, and run the contents of `database.sql`.
4. Copy the `backend` folder into `C:\xampp\htdocs\` and rename it to `lost-found-api`.
5. In `lost-found-api`, copy `db.example.php` to `db.php` and put your PostgreSQL password in it.
6. Start **Apache** in the XAMPP Control Panel. It must use port 80.
7. Create the first admin. In a terminal inside `lost-found-api`:
   `C:\xampp\php\php.exe create_first_admin.php "Your Name" you@example.com your-password`
8. In a terminal inside `frontend`: `npm install`, then `npm start`.
9. Open http://localhost:3000

## Demo version
`docs/` holds a demo that runs entirely in the browser, with made-up data and no server. Publish it with **Settings → Pages → Deploy from a branch → main → /docs**.

| Role | Email | Password |
|---|---|---|
| Student | test@gmail.com | 12345 |
| Admin | lfstu@gmail.com| lfstu123 |

To rebuild it after changing the code (PowerShell, inside `frontend`):

```powershell
$env:REACT_APP_DEMO="true"; $env:PUBLIC_URL="."; npm run build
```

Then replace the contents of `docs/` with `frontend/build/`, keeping the `.nojekyll` file. Close that PowerShell window afterwards so normal runs are not in demo mode.

## Roadmap
- [ ] Server-side sessions and permission checks on every API request
- [ ] Hashed passwords
- [ ] Stronger checks on registration and image uploads
- [ ] One shared category list across all forms

**Note:** this is a student project for running on your own computer. Until the first two items are done, do not host it online or use real passwords in it.

## Author
**Tanushree R**, BCA (Computer Applications)

This is a student project and not an official Stella Maris College service.
