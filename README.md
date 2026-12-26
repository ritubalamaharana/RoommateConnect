# RoomMate Connect

*Find Your Space. Find Your People.*

RoomMate Connect is a full-stack web application that helps people find compatible roommates and rental homes in one place.

**Live demo:** https://roommate-connect-sigma.vercel.app

> The backend runs on a free hosting plan. If it has been idle, the first request can take a few minutes.

## Features

**Users (room seekers and tenants)**
- Registration with email verification, login and password reset
- Profile with photo
- Roommate matching based on budget, location, move-in date, accommodation and lifestyle
- Connection requests, blocking and reporting
- Chat with message reactions, pinning and deleting
- Roommate groups with invitations
- Explore homes, save favourites and request property visits
- Notifications, settings, light and dark themes

**Property owners**
- Add and manage property listings with photos
- Accept or reject visit requests

**Admin**
- Separate admin login
- Approve property listings
- Manage users and review reports
- Overview dashboard

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, Lucide icons |
| Backend | Java 21, Spring Boot 4.1.2, Spring Security, Spring Data JPA |
| Database | MySQL 8 (local), TiDB Cloud (production) |
| Authentication | JWT access token with rotating refresh token |
| Images | Cloudinary |
| Email | Brevo |
| Hosting | Vercel (frontend), Render with Docker (backend) |

## Architecture

```
Browser -> Vercel (React app) -> /api proxy -> Render (Spring Boot) -> TiDB Cloud
                                                      |-> Cloudinary (images)
                                                      |-> Brevo (email)
```

## Project structure

```
backend/    Spring Boot REST API (controller, service, repository, entity, dto)
frontend/   React application (pages, components, layouts, api)
```

## Run locally

**Requirements:** Java 21, MySQL 8, Node.js 20.19 or newer, Git. Maven is included through the wrapper.

### Backend
1. Create a MySQL database `roommate_connect` and a user `roommate_user` with access to it.
2. In `backend/src/main/resources`, copy `application-local.properties.example` to `application-local.properties` and fill in your values (database password, JWT secret, Cloudinary and Brevo keys).
3. Start the server:
   ```
   cd backend
   mvnw spring-boot:run        (Windows)
   ./mvnw spring-boot:run      (macOS / Linux)
   ```
4. Check http://localhost:8080/api/v1/health

### Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Production environment variables

**Render (backend)**

| Variable | Purpose |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | Database connection |
| `APP_JWT_SECRET` | Token signing key |
| `APP_CLOUDINARY_CLOUD_NAME`, `APP_CLOUDINARY_API_KEY`, `APP_CLOUDINARY_API_SECRET` | Image storage |
| `APP_MAIL_API_KEY`, `APP_MAIL_FROM` | Email sending |
| `APP_FRONTEND_URL`, `APP_CORS_ALLOWED_ORIGINS` | Frontend address |

**Vercel (frontend)**

| Variable | Value |
|---|---|
| `VITE_API_URL` | `/api/v1` |

Never commit passwords or API keys to the repository.

## Future improvements
- Instant chat over WebSocket (messages currently refresh every few seconds)
- Automated tests
- Custom domain and always-on hosting

## Branching
`main` is the deployed branch and `develop` is for ongoing work.