<<<<<<< HEAD
# Sewa Sathi

Sewa Sathi is a full-stack home services platform for browsing services, booking technicians, managing applications, handling payments, and tracking bookings from a web dashboard.

The repository contains two applications:

- `SewaSathi-BackendCode/project` - Spring Boot backend API
- `SewaSathi-FrontendCode/SewaSathi-Frontend-main` - React + TypeScript frontend

## Features

- User authentication with JWT
- Service browsing and filtering
- Booking flow and checkout
- Provider and admin dashboards
- Application and booking management
- Reviews and service ratings
- Payment integration hooks for Esewa and Khalti
- Email support for account and application workflows

## Tech Stack

- Frontend: React 19, TypeScript, Vite, React Router, Axios
- Backend: Spring Boot, Spring Security, Spring Data JPA, JWT, MySQL
- Tooling: Maven, ESLint

## Repository Structure

```text
SewaSathi-BackendCode/
  project/
    src/main/java/com/sewasathi/project/
    src/main/resources/
    pom.xml

SewaSathi-FrontendCode/
  SewaSathi-Frontend-main/
    src/
    public/
    package.json
```

## Prerequisites

- Java 17 or later
- Node.js 18 or later
- npm
- MySQL 8 or later

## Backend Setup

1. Open the backend project folder:

```bash
cd SewaSathi-BackendCode/project
```

2. Configure `src/main/resources/application.properties` with your local environment values:

- Database URL, username, and password
- JWT secret and expiration
- SMTP settings for email delivery

3. Start the backend:

```bash
./mvnw spring-boot:run
```

On Windows, you can use:

```bash
mvnw.cmd spring-boot:run
```

The backend API runs by default on `http://localhost:8080`.

## Frontend Setup

1. Open the frontend project folder:

```bash
cd SewaSathi-FrontendCode/SewaSathi-Frontend-main
```

2. Install dependencies:

```bash
npm install
```

3. Configure the API URL in `.env.development` or `.env.production`:

```bash
VITE_API_URL=http://localhost:8080/api
```

4. Start the development server:

```bash
npm run dev
```

The frontend runs by default on `http://localhost:5173`.

## Build Commands

Backend:

```bash
./mvnw clean package
```

Frontend:

```bash
npm run build
```

## Important Configuration Notes

- Replace any sample or local credentials before publishing the repository.
- Do not commit real database passwords, JWT secrets, or SMTP app passwords.
- Update CORS settings in the backend if the frontend runs on a different host or port.

## API Connection

The frontend Axios client reads the backend base URL from `VITE_API_URL` and attaches the saved JWT token automatically when present.

## Common Endpoints

The backend includes controllers for:

- Authentication
- Admin operations
- Applications
- Bookings
- Services
- Reviews
- Payments
- Technician assignment

## License

No license has been specified yet. Add one before public distribution if needed.
=======
# SewaSathi
this is my final year project
>>>>>>> e1590600ede1204fbe666138af38dc4d6dce0b07
