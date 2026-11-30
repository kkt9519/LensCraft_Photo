# LensCraft — Photography Portfolio & Management Platform

> *"Capture Life's Beautiful Moments."*

LensCraft is a full-stack photography portfolio, private digital archive, and studio booking platform built with **Java 21**, **Spring Boot 3.3**, **Spring Security + JWT**, **MySQL 8.0**, **React 18**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

---

## Features

- **Split-Screen Authentication Entry (`/`, `/login`, `/register`, `/forgot-password`)**:
  - Minimalist white and warm-beige editorial layout with a full-height photography showcase panel.
  - Registration with BCrypt password hashing (`strength 12`), duplicate-email detection, and password-strength validation.
  - Stateless JWT authentication delivered via `HttpOnly` cookies (with `Bearer` header support for API/Postman clients) and Remember-Me expiration.
- **User Studio Dashboard (`/dashboard`)**:
  - Real-time counts for uploaded photographs, total bookings, and pending bookings.
  - Recent uploads preview, category breakdown, and Quick Upload action.
- **Secure Photo Upload & Private Vault (`/dashboard/upload`, `/dashboard/my-photos`)**:
  - Drag-and-drop and file-picker upload for `JPG`, `JPEG`, `PNG`, and `WEBP` up to 10 MB.
  - Server-side extension, size, and image magic-byte validation with UUID filenames and path-traversal protection.
  - Private photographs are never exposed publicly and are served exclusively to the authenticated owner or an `ADMIN`.
  - Masonry gallery with live search, category filter, date sorting, edit modal, deletion, and fullscreen lightbox with keyboard navigation.
- **Public Showcase (`/portfolio`, `/services`, `/about`, `/contact`)**:
  - 24 curated royalty-free Unsplash stock photographs across 7 categories (`Wedding`, `Portrait`, `Fashion`, `Nature`, `Wildlife`, `Travel`, `Events`) — cleanly replaceable with personal photographs.
  - 7 configurable photography services with `Book Now` session reservations.
  - Contact inquiry form persisted in MySQL.
- **Role-Based Admin Console (`/admin/dashboard`)**:
  - Protected on every endpoint via Spring Security (`ROLE_ADMIN`).
  - Manage users (roles & active state), moderate uploaded photographs, manage categories, approve/reject/complete bookings, update service starting prices, and triage contact messages.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, React Router 6, Tailwind CSS, Framer Motion, Axios, Lucide React |
| **Backend** | Java 21, Spring Boot 3.3.4, Spring MVC, Spring Security 6, Spring Data JPA, Hibernate, Jakarta Validation, JJWT 0.12.6, BCrypt |
| **Database** | MySQL 8.0 (`lenscraft_db`) |
| **Testing & Tooling** | JUnit 5, Spring MockMvc, H2 (MySQL-mode test profile), Maven, Postman |

---

## Project Architecture

```text
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/lenscraft/
│       ├── config/          # Startup seeding (categories, services, stock portfolio)
│       ├── controller/      # REST API controllers
│       ├── dto/             # Validated request & response records
│       ├── entity/          # JPA entities & enums
│       ├── exception/       # GlobalExceptionHandler & custom domain exceptions
│       ├── repository/      # Spring Data JPA repositories
│       ├── security/        # JWT service, filter, SecurityConfig, RBAC handlers
│       ├── service/         # Service interfaces & implementations
│       └── util/            # FileStorageUtil (magic bytes + path safety), DtoMapper
├── frontend/
│   └── src/
│       ├── assets/          # Replaceable stock media config
│       ├── components/      # Reusable modals, route guards, logo, loader
│       ├── context/         # AuthContext & ToastContext
│       ├── layouts/         # PublicLayout & DashboardLayout
│       ├── pages/           # All 13 application pages
│       └── services/        # Axios API client & domain services
├── database/
│   └── schema.sql           # MySQL 8.0 DDL schema for MySQL Workbench
└── postman/
    └── LensCraft_API.postman_collection.json
```

---

## Database Setup (MySQL 8.0)

1. Ensure MySQL Server 8.0 is running on `localhost:3306`.
2. Either run [`database/schema.sql`](database/schema.sql) in MySQL Workbench, or let Hibernate create/update tables automatically (`createDatabaseIfNotExist=true` is enabled in the JDBC URL).

---

## Environment Configuration

Never commit real database passwords or JWT secrets. Copy [`backend/src/main/resources/application.properties.example`](backend/src/main/resources/application.properties.example) for reference and export environment variables before starting the backend:

### PowerShell (Windows)

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/lenscraft_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "replace_with_a_strong_32_plus_character_random_secret"
$env:FILE_UPLOAD_DIR = "./uploads/photos"

# Optional: set initial seeded demo passwords (otherwise generated & logged at startup)
$env:SEED_ADMIN_PASSWORD = "YourInitialAdminPassword1!"
$env:SEED_USER_PASSWORD = "YourInitialUserPassword1!"
```

---

## Running the Application

### 1. Start the Backend (Port 8080)

```powershell
cd backend
mvn spring-boot:run
```

On first launch (when `users` is empty), `DataInitializer` seeds:
- **7 Categories**: Wedding, Portrait, Fashion, Nature, Wildlife, Travel, Events
- **7 Services**: Wedding, Pre-Wedding, Portrait, Fashion, Nature, Travel, Event Photography
- **24 Public Stock Photographs**
- **Initial Admin (`admin@lenscraft.studio`) & Demo User (`elena@lenscraft.studio`)** using `SEED_ADMIN_PASSWORD` / `SEED_USER_PASSWORD` (or a generated temporary password printed in the startup console logs).

### 2. Start the Frontend (Port 5173)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. Vite proxies `/api/*` requests directly to `http://localhost:8080`, preserving `HttpOnly` JWT cookies seamlessly.

---

## Key REST API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate & issue `HttpOnly` JWT cookie + token |
| `POST` | `/api/auth/logout` | Public | Clear JWT cookie |
| `GET` | `/api/auth/me` | Authenticated | Fetch current user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update profile details |
| `PUT` | `/api/auth/change-password` | Authenticated | Change password |
| `POST` | `/api/auth/forgot-password` | Public | Generate password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `POST` | `/api/photos/upload` | Authenticated | Upload image (`JPG/JPEG/PNG/WEBP`) |
| `GET` | `/api/photos/my-photos` | Authenticated | Search, filter, and sort own photos |
| `GET` | `/api/photos/public` | Public | List public portfolio photographs |
| `GET` | `/api/photos/{id}` | Public or Owner/Admin | Get photo metadata (enforces privacy) |
| `GET` | `/api/photos/{id}/file` | Public or Owner/Admin | Stream image file safely |
| `PUT` | `/api/photos/{id}` | Owner/Admin | Update photo metadata or visibility |
| `DELETE` | `/api/photos/{id}` | Owner/Admin | Delete photo record and file |
| `GET` | `/api/categories` | Public | List photography categories |
| `GET` | `/api/services` | Public | List active photography services |
| `POST` | `/api/bookings` | Authenticated | Create session booking |
| `GET` | `/api/bookings/my-bookings` | Authenticated | List own bookings |
| `GET` | `/api/bookings/{id}` | Owner/Admin | View single booking details |
| `PUT` | `/api/bookings/{id}/status` | `ADMIN` | Update booking status (`PENDING/APPROVED/REJECTED/COMPLETED`) |
| `POST` | `/api/contact` | Public | Submit contact inquiry |
| `GET` | `/api/admin/stats` | `ADMIN` | Platform overview metrics |
| `GET` | `/api/admin/users` | `ADMIN` | List all users |
| `PUT` | `/api/admin/users/{id}` | `ADMIN` | Update user role / active status |
| `GET` | `/api/admin/photos` | `ADMIN` | List all uploaded & portfolio photos |
| `DELETE` | `/api/admin/photos/{id}` | `ADMIN` | Remove any photograph |
| `POST/PUT/DELETE` | `/api/admin/categories` | `ADMIN` | Manage categories |
| `GET` | `/api/admin/bookings` | `ADMIN` | View all bookings |
| `GET/PUT/DELETE` | `/api/admin/messages` | `ADMIN` | Manage contact messages |
| `GET/PUT` | `/api/admin/services` | `ADMIN` | Manage service pricing & details |

---

## Testing

### Automated Backend Integration Tests

```powershell
cd backend
mvn test
```

The integration suite (`LensCraftIntegrationTest`) exercises seeding, duplicate registration rejection, invalid credentials, `HttpOnly` JWT cookies, multipart image upload & magic-byte validation, private photo ownership isolation, booking authorization, admin RBAC, contact messages, and password reset.

### Frontend Production Build Check

```powershell
cd frontend
npm run build
```

### Manual API Testing with Postman

Import [`postman/LensCraft_API.postman_collection.json`](postman/LensCraft_API.postman_collection.json) into Postman, set `baseUrl` to `http://localhost:8080`, and authenticate via `/api/auth/login`.

---

## Deploying to Vercel (Single Project via Vercel Services)

The repository is configured for **Vercel Services** using [`vercel.json`](vercel.json) and [`backend/Dockerfile`](backend/Dockerfile):

- **`frontend` service**: React + Vite static SPA built from `frontend/` with SPA catch-all rewrites (`/(.*) -> /index.html`).
- **`backend` service**: Java 21 Spring Boot 3.3.4 container built from `backend/Dockerfile`, binding dynamically to Vercel's injected `PORT` (default `80`) and reading `X-Forwarded-*` reverse-proxy headers.
- **Routing**: `/api/(.*)` routes to the Spring Boot `backend` container; all other routes serve the React `frontend`.

### Deployment Steps

1. **Provision an external MySQL 8 database** (e.g., Aiven for MySQL, AWS RDS, DigitalOcean Managed MySQL, Railway MySQL, or TiDB Cloud) and create `lenscraft_db` (or run [`database/schema.sql`](database/schema.sql)).
2. **Push your code to GitHub** (`github.com/kkt9519/LensCraft_Photo`).
3. **Import the repository in Vercel** (`https://vercel.com/new`), keeping the **Root Directory** at the repository root (`.`) so Vercel reads [`vercel.json`](vercel.json).
4. **Configure Environment Variables** in Vercel Project Settings (see [`.env.vercel.example`](.env.vercel.example)):
   - `DB_URL` (e.g., `jdbc:mysql://<host>:<port>/lenscraft_db?sslMode=REQUIRED&serverTimezone=UTC`)
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `JWT_SECRET` (strong random 32+ byte secret)
   - `COOKIE_SECURE=true`
   - `CORS_ALLOWED_ORIGINS=https://your-project.vercel.app` (Vercel's `VERCEL_URL` / `VERCEL_PROJECT_PRODUCTION_URL` are also recognized automatically)
   - `FILE_UPLOAD_DIR=/tmp/lenscraft-uploads`
   - `SEED_ENABLED=true`, `SEED_ADMIN_PASSWORD`, `SEED_USER_PASSWORD` (for first boot)
5. **Deploy & Verify**: Trigger a deployment in Vercel, then test `/api/health`, `/register`, `/login`, `/api/auth/me`, and `/dashboard`. Note that `/tmp/lenscraft-uploads` inside container instances is ephemeral—for permanent user photo persistence in production, configure cloud object storage (S3/R2/GCS).

---

## Future Improvements

- Cloud object storage adapter (S3 / MinIO / GCS) behind `FileStorageUtil`.
- Automated SMTP email notifications for password resets and booking status updates.
- Client gallery sharing with time-limited access links and watermarked previews.
- EXIF metadata extraction (camera model, focal length, aperture, shutter speed) on upload.
