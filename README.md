# 🎓 Sarthak SkillBuilder — Mentoring Platform

> An Infosys Mysore DC Spring Boot + React/TypeScript project by Sarthak.

---

## 📋 Project Overview

**Skill Builder** connects students/early-career professionals with experienced industry mentors.
Built with Spring Boot microservice architecture and a React TypeScript frontend.

---

## 🏗️ Technology Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Auth | JWT (jjwt 0.12.3), BCrypt |
| Database | MySQL 8.x |
| ORM | Hibernate, ModelMapper |
| API Docs | Swagger / SpringDoc OpenAPI |
| Logging | SLF4J + AOP LoggingAspect |
| Testing | JUnit 5, Mockito (80%+ coverage target) |
| Frontend | React 18, TypeScript, Bootstrap 5 |
| HTTP Client | Axios |
| Routing | React Router v6 |

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.x running on port 3306
- Node.js 18+ and npm

---

### Step 1 — Configure MySQL

```sql
CREATE DATABASE skillbuilder_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=YOUR_MYSQL_USER
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

---

### Step 2 — Run the Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend starts on **http://localhost:8080/api**

**Swagger UI**: http://localhost:8080/api/swagger-ui.html

Sample data is seeded automatically on first run.

---

### Step 3 — Run the Frontend

```bash
cd frontend
npm install
npm start
```

Frontend starts on **http://localhost:3000**

---

## 🔑 Demo Credentials (seeded automatically)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@skillbuilder.com | Admin@123 |
| Mentor | priya.sharma@mentor.com | Mentor@123 |
| Mentor | rahul.mehta@mentor.com | Mentor@123 |
| Mentor | anjali.singh@mentor.com | Mentor@123 |
| Mentee | arjun.patel@mentee.com | Mentee@123 |
| Mentee | sneha.reddy@mentee.com | Mentee@123 |

---

## 📂 Project Structure

```
skillbuilder/
├── backend/
│   ├── src/main/java/com/sarthak/skillbuilder/
│   │   ├── config/          # SecurityConfig, AppConfig, LoggingAspect
│   │   ├── controller/      # Auth, Mentor, Session, Review, Favorite
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Custom exceptions + GlobalExceptionHandler
│   │   ├── repository/      # Spring Data JPA repositories
│   │   ├── security/        # JwtUtil, JwtAuthFilter, UserDetailsServiceImpl
│   │   └── service/         # Business logic services
│   └── src/test/            # JUnit5 + Mockito tests
└── frontend/
    └── src/
        ├── components/      # Navbar, MentorCard
        ├── context/         # AuthContext (JWT state)
        ├── pages/           # Login, Register, Dashboard, Mentors, Sessions, Favorites
        ├── services/        # Axios API layer
        └── types/           # TypeScript interfaces
```

---

## 🔌 REST API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login, returns JWT |

### Mentors
| Method | URL | Access |
|--------|-----|--------|
| GET | /api/mentors | Public |
| GET | /api/mentors/{id} | Public |
| GET | /api/mentors/search/skill?skill=Java | Public |
| GET | /api/mentors/search/industry?industry=FinTech | Public |
| GET | /api/mentors/top-rated | Public |
| PUT | /api/mentors/profile/{userId} | MENTOR only |

### Sessions
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/sessions/book?menteeId= | Book a session |
| PUT | /api/sessions/{id}/respond | Accept/reject |
| PUT | /api/sessions/{id}/cancel | Cancel |
| PUT | /api/sessions/{id}/reschedule | Reschedule |
| GET | /api/sessions/user/{userId} | Get user sessions |

### Reviews & Favorites
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/reviews?menteeId= | Submit review |
| PUT | /api/reviews/{id}/respond | Mentor reply |
| GET | /api/reviews/mentor/{mentorId} | Get reviews |
| POST | /api/favorites | Add favourite |
| DELETE | /api/favorites | Remove favourite |
| GET | /api/favorites/mentee/{id} | Get favourites |

---

## 🧪 Running Tests

```bash
cd backend
mvn test
```

Tests use H2 in-memory database (no MySQL required for tests).

Target: **80% code coverage** (configured in SonarQube).

---

## 📦 Build for Deployment

### Backend JAR
```bash
cd backend
mvn clean package -DskipTests
# Output: target/skillbuilder-1.0.0.jar
java -jar target/skillbuilder-1.0.0.jar
```

### Frontend Production Build
```bash
cd frontend
npm run build
# Output: build/ folder → deploy to Nginx / Apache / Netlify
```

---

## ⚙️ Implementation Guidelines (as per Infosys spec)

- ✅ Lombok for models and logging
- ✅ Lambda & Streams for data processing
- ✅ Layered architecture: Controller → Service → Repository
- ✅ DTOs with ModelMapper (entities never exposed directly)
- ✅ Spring Dependency Injection throughout
- ✅ Centralized exception handling via `@RestControllerAdvice`
- ✅ AOP LoggingAspect for service-layer logging
- ✅ Bean Validation (`@Valid`, `@NotBlank`, `@Email`, etc.)
- ✅ JWT + Spring Security stateless authentication
- ✅ Swagger UI for API documentation
- ✅ JUnit5 + Mockito tests with Mockito
- ✅ H2 in-memory DB for test profile

---

## 🛡️ Security

- Passwords hashed with **BCrypt**
- Stateless **JWT** authentication (24h expiry)
- Role-based access: `MENTOR`, `MENTEE`, `ADMIN`
- Method-level security with `@PreAuthorize`
- CORS configured for React dev server

---

*Developed as part of Infosys Mysore DC — Sarthak SkillBuilder Project*
