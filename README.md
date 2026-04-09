# Digital Wallet Platform Implementation

**MHB Bank — Take-Home Task**

A full-stack digital wallet platform enabling P2P transfers, wallet top-ups, and transaction history — powered by a Spring Boot backend with PostgreSQL, Redis, and RabbitMQ, a Flutter mobile app, and a React web dashboard.

---

## Table of Contents

- [Digital Wallet Platform Implementation](#digital-wallet-platform-implementation)
  - [Table of Contents](#table-of-contents)
  - [Architecture Overview](#architecture-overview)
  - [Tech Stack](#tech-stack)
  - [Prerequisites](#prerequisites)
  - [Setup \& Run Instructions](#setup--run-instructions)
    - [1. Backend + Infrastructure (Docker)](#1-backend--infrastructure-docker)
    - [2. Backend (Local Development — without Docker for the API)](#2-backend-local-development--without-docker-for-the-api)
    - [3. React Web App](#3-react-web-app)
    - [4. Flutter Mobile App](#4-flutter-mobile-app)
  - [Environment Variables](#environment-variables)
  - [Running Tests](#running-tests)
    - [Backend (Java / Spring Boot)](#backend-java--spring-boot)
    - [React Web App](#react-web-app)
    - [Flutter Mobile App](#flutter-mobile-app)
  - [API Reference (Swagger / OpenAPI)](#api-reference-swagger--openapi)
    - [Postman Collection](#postman-collection)
  - [API Endpoints](#api-endpoints)
    - [Authentication — `/api/v1/auth`](#authentication--apiv1auth)
    - [Wallets — `/api/v1/wallets`](#wallets--apiv1wallets)
    - [Transfers — `/api/v1/transfers`](#transfers--apiv1transfers)
    - [Top-Up Requests — `/api/v1/top-up-requests`](#top-up-requests--apiv1top-up-requests)
  - [Request \& Response Examples](#request--response-examples)
    - [Register a New User](#register-a-new-user)
    - [Login](#login)
    - [Get My Wallet](#get-my-wallet)
    - [P2P Transfer](#p2p-transfer)
    - [Admin Top-Up](#admin-top-up)
    - [Error Response (RFC 7807)](#error-response-rfc-7807)
  - [Seeded Credentials](#seeded-credentials)
  - [Assumptions](#assumptions)
  - [Key Technical Decisions](#key-technical-decisions)
  - [Project Structure](#project-structure)
  - [Docker Cold-Start QA Checklist](#docker-cold-start-qa-checklist)
  - [License](#license)
- [Mwanga-Hakika-Bank-Take-Home-Task---Robin-Jeremiah](#mwanga-hakika-bank-take-home-task---robin-jeremiah)

---

## Architecture Overview

```
┌──────────────┐  ┌──────────────┐       ┌──────────────────────┐       ┌───────────────┐
│  Flutter App  │  │  React Web   │       │  Spring Boot API      │       │  PostgreSQL   │
│  (Mobile)     │  │  (Dashboard) │──────▶│  (JWT + Rate Limit)   │──────▶│  (Flyway)     │
└──────┬───────┘  └──────┬───────┘  HTTP  └──────┬───────┬────────┘  JPA  └───────────────┘
       │                 │                       │       │
       └────────────────▶│             ┌─────────┘       └─────────┐
                                       ▼                           ▼
                                ┌─────────────┐            ┌─────────────┐
                                │   Redis     │            │  RabbitMQ   │
                                │  (Cache +   │            │  (Bulk      │
                                │   Rate Lim) │            │   Transfers)│
                                └─────────────┘            └─────────────┘
```

## Tech Stack

| Layer      | Technology                                                     |
|------------|----------------------------------------------------------------|
| Backend    | Java 17, Spring Boot 3.2.5, JPA/Hibernate, Flyway             |
| Security   | JWT (JJWT 0.12.5), BCrypt(12), Spring Security                 |
| Database   | PostgreSQL 16                                                  |
| Cache      | Redis 7 (idempotency, token blacklist, rate limiting)          |
| Messaging  | RabbitMQ 3 (bulk transfers, Dead Letter Queue)                 |
| Rate Limit | Bucket4j 8.10 + Redis                                         |
| API Docs   | SpringDoc OpenAPI 2.5 (Swagger UI)                             |
| Web App    | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Zustand  |
| Mobile App | Flutter 3.19+, Dart 3.3+, Riverpod, GoRouter, Dio             |
| Testing    | JUnit 5, Mockito, Testcontainers, JaCoCo, Mocktail            |

## Prerequisites

- **Java 17+** (JDK)
- **Docker & Docker Compose** v2+
- **Maven 3.9+** (or use `./mvnw` wrapper)
- **Node.js 18+** & **pnpm** (for the React web app)
- **Flutter 3.19+** & Dart 3.3+ (for the mobile app)

---

## Setup & Run Instructions

### 1. Backend + Infrastructure (Docker)

```bash
# Clone and enter the project
git clone https://github.com/robinjere/Mwanga-Hakika-Bank-Take-Home-Task---Robin-Jeremiah.git && cd Mwanga-Hakika-Bank-Take-Home-Task---Robin-Jeremiah

# Create environment file from template
cp .env.example .env
# Edit .env to set production secrets (JWT_SECRET, passwords, etc.)

# Start all services: PostgreSQL, Redis, RabbitMQ, and the API
docker compose up --build -d

# Verify all containers are healthy
docker compose ps

# Check API health
curl http://localhost:5000/actuator/health
# → {"status":"UP"}
```

**Services started by Docker Compose:**

| Service      | Port(s)        | Description                           |
|--------------|----------------|---------------------------------------|
| `wallet-api` | `5000`         | Spring Boot API                       |
| `postgres`   | `5001`         | PostgreSQL 16 database                |
| `redis`      | `5002`         | Redis 7 (cache, rate limiting, tokens)|
| `rabbitmq`   | `5003`, `5004` | RabbitMQ broker + management UI       |

### 2. Backend (Local Development — without Docker for the API)

```bash
# Start only infrastructure
docker compose up -d postgres redis rabbitmq

# Run the API locally
mvn spring-boot:run
# Or with a specific profile:
# mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### 3. React Web App

```bash
cd web

# Install dependencies
pnpm install

# Create local environment config
cp .env.example .env.local   # set VITE_API_BASE_URL=http://localhost:5000/api/v1

# Start development server
pnpm dev
# → http://localhost:5005
```

### 4. Flutter Mobile App

```bash
cd wallet_app

# Configure API URL
cp assets/.env.example assets/.env   # set API_BASE_URL

# Install dependencies and run
flutter pub get
flutter run
```

---

## Environment Variables

All backend configuration is driven by environment variables defined in `.env`. Copy `.env.example` to get started:

```bash
# Server
SERVER_PORT=5000

# PostgreSQL
POSTGRES_HOST=localhost
POSTGRES_PORT=5001
POSTGRES_DB=wallet_db
POSTGRES_USER=wallet_user
POSTGRES_PASSWORD=changeme          # ⚠ Change in production
DB_POOL_SIZE=20

# Redis
REDIS_HOST=localhost
REDIS_PORT=5002

# RabbitMQ
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5003
RABBITMQ_USER=guest
RABBITMQ_PASSWORD=changeme          # ⚠ Change in production

# JWT
JWT_SECRET=dev-secret-change-in-production-min-256-bits   # ⚠ Change in production
JWT_ACCESS_EXPIRY_MINUTES=15
JWT_REFRESH_EXPIRY_DAYS=7

# Wallet Business Rules (amounts in TZS)
WALLET_TRANSFER_MIN_AMOUNT=1000
WALLET_TRANSFER_MAX_AMOUNT=5000000
WALLET_TRANSFER_DAILY_LIMIT=10000000
WALLET_TOPUP_MAX_AMOUNT=50000000
WALLET_RATE_LIMIT_PER_MIN=10
```

---

## Running Tests

### Backend (Java / Spring Boot)

```bash
# Run all unit tests
mvn test

# Run tests with JaCoCo coverage report
mvn verify -P coverage

# View coverage report
open target/site/jacoco/index.html
```

**Coverage enforcement:** The `coverage` profile requires ≥ 80% branch coverage on `tz.mhbbank.wallet.service.*`.

**Test suite overview:**

| Test Class                     | Scope               | What it verifies                                                   |
|--------------------------------|----------------------|--------------------------------------------------------------------|
| `WalletControllerTest`         | Controller (WebMvc)  | Auth enforcement (401/403), wallet retrieval, admin top-up         |
| `GlobalExceptionHandlerTest`   | Exception handling   | RFC 7807 responses for all custom exceptions (400–500)             |
| `TransferServiceTest`          | Service              | P2P transfer logic, balance updates, insufficient funds, self-transfer |
| `IdempotencyServiceTest`       | Service              | Redis-backed deduplication, cache hit/miss, serialization fallback |
| `BulkTransferConsumerTest`     | Messaging            | RabbitMQ consumer ACK/NACK, DLQ routing, IO error resilience       |

### React Web App

```bash
cd web
pnpm lint        # ESLint checks
pnpm build       # TypeScript compilation + production build
```

### Flutter Mobile App

```bash
cd wallet_app
flutter test                # Unit & widget tests
flutter test --coverage     # With coverage
```

---

## API Reference (Swagger / OpenAPI)

Interactive API documentation is available via **Swagger UI** once the API is running:

| Resource         | URL                                          |
|------------------|----------------------------------------------|
| **Swagger UI**   | http://localhost:5000/swagger-ui.html         |
| **OpenAPI JSON** | http://localhost:5000/api-docs                |

The Swagger UI groups endpoints by domain (Auth, Wallets, Transfers, Top-Up Requests) and includes request/response schemas, auth requirements, and the ability to execute requests directly.

### Postman Collection

A ready-to-use Postman collection is included at [`docs/MHB_Digital_Wallet.postman_collection.json`](docs/MHB_Digital_Wallet.postman_collection.json).

**Features:**
- All endpoints organized by domain (Auth, Wallets, Transfers, Top-Up Requests, Health)
- **Auto-saved tokens** — Login responses automatically store `access_token` and `refresh_token` as collection variables
- **Auto-generated Idempotency-Key** — Pre-request scripts generate a unique UUID for every state-mutating request
- **Test assertions** — Built-in tests validate response status codes, required fields, and transaction ID format
- **Admin login preset** — Seeded admin credentials ready to use

**Import:**
1. Open Postman → **Import** → select `docs/MHB_Digital_Wallet.postman_collection.json`
2. The `base_url` variable defaults to `http://localhost:5000/api/v1`
3. Run **Login (Admin)** or **Register → Login** to auto-populate tokens
4. Set `receiver_wallet_id` before running transfers

---

## API Endpoints

All endpoints are prefixed with `/api/v1`. Errors follow [RFC 7807 Problem Detail](https://www.rfc-editor.org/rfc/rfc7807) format.

### Authentication — `/api/v1/auth`

| Method | Endpoint         | Auth   | Description                                 |
|--------|------------------|--------|---------------------------------------------|
| POST   | `/auth/register` | Public | Register new user (wallet auto-created)     |
| POST   | `/auth/login`    | Public | Login and receive JWT access + refresh tokens |
| POST   | `/auth/refresh`  | Header | Refresh access token via `X-Refresh-Token` header |
| POST   | `/auth/logout`   | Bearer | Blacklist current token in Redis            |

### Wallets — `/api/v1/wallets`

| Method | Endpoint               | Auth        | Description                                     |
|--------|------------------------|-------------|-------------------------------------------------|
| GET    | `/wallets/me`          | USER, ADMIN | Get authenticated user's own wallet             |
| GET    | `/wallets/{id}`        | ADMIN       | Get any wallet by ID                            |
| GET    | `/wallets`             | ADMIN       | List all wallets (paginated, default 20/page)   |
| POST   | `/wallets/{id}/top-up` | ADMIN       | Credit a wallet (`Idempotency-Key` header required) |

### Transfers — `/api/v1/transfers`

| Method | Endpoint             | Auth        | Description                                        |
|--------|----------------------|-------------|----------------------------------------------------|
| POST   | `/transfers`         | USER, ADMIN | P2P transfer (`Idempotency-Key` header required)   |
| POST   | `/transfers/bulk`    | ADMIN       | Queue bulk transfer via RabbitMQ (async, HTTP 202)  |
| GET    | `/transfers/history` | USER, ADMIN | Paginated transaction history (default 20/page)    |

### Top-Up Requests — `/api/v1/top-up-requests`

| Method | Endpoint                          | Auth  | Description                     |
|--------|-----------------------------------|-------|---------------------------------|
| POST   | `/top-up-requests`                | USER  | Submit a top-up request         |
| GET    | `/top-up-requests`                | ADMIN | List pending requests (paginated)|
| POST   | `/top-up-requests/{id}/approve`   | ADMIN | Approve a top-up request        |
| POST   | `/top-up-requests/{id}/reject`    | ADMIN | Reject a top-up request         |

**Rate limiting:** Transfer endpoints are limited to **10 requests/minute per user**. Exceeding this returns HTTP `429 Too Many Requests`.

---

## Request & Response Examples

### Register a New User

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+255712345678",
    "password": "SecurePass@123"
  }'
```

```json
// 201 Created
{
  "id": "a1b2c3d4-...",
  "fullName": "John Doe",
  "email": "john@example.com",
  "role": "USER"
}
```

### Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass@123"
  }'
```

```json
// 200 OK
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

### Get My Wallet

```bash
curl http://localhost:5000/api/v1/wallets/me \
  -H "Authorization: Bearer <accessToken>"
```

```json
// 200 OK
{
  "id": "wallet-uuid-...",
  "balance": 0.0000,
  "currency": "TZS"
}
```

### P2P Transfer

```bash
curl -X POST http://localhost:5000/api/v1/transfers \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{
    "receiverWalletId": "receiver-wallet-uuid",
    "amount": 50000,
    "description": "Payment for services"
  }'
```

```json
// 201 Created
{
  "referenceId": "TXN4K2MNPQ",
  "status": "COMPLETED",
  "amount": 50000
}
```

### Admin Top-Up

```bash
curl -X POST http://localhost:5000/api/v1/wallets/<wallet-id>/top-up \
  -H "Authorization: Bearer <admin-accessToken>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 660e8400-e29b-41d4-a716-446655440001" \
  -d '{
    "amount": 1000000,
    "description": "Initial deposit"
  }'
```

```json
// 201 Created
{
  "transactionId": "A3Z9QRWX7B",
  "status": "COMPLETED",
  "amount": 1000000,
  "balanceAfter": 1000000
}
```

### Error Response (RFC 7807)

```json
// 422 Unprocessable Entity
{
  "type": "about:blank",
  "title": "Insufficient Balance",
  "status": 422,
  "detail": "Wallet balance 5000 is less than transfer amount 50000"
}
```

---

## Seeded Credentials

Flyway `V2` migration seeds a default admin account:

| Field    | Value                 |
|----------|-----------------------|
| Email    | `admin@mhbbank.co.tz` |
| Password | `Admin@2026`          |
| Role     | `ADMIN`               |

---

## Assumptions

- **Single Currency** — All wallets operate in TZS (Tanzanian Shilling). Multi-currency is out of scope.
- **One Wallet per User** — Each user has exactly one wallet, created atomically during registration.
- **Transfer Limits** — Minimum 1,000 TZS, maximum 5,000,000 TZS per transfer, daily limit 10,000,000 TZS. Configurable via environment variables.
- **Admin Top-Up Only** — Only admin users can directly credit wallets; regular users submit top-up requests that require admin approval.
- **Biometric Gate** — The Flutter app requires biometric authentication for transfers ≥ 100,000 TZS (graceful fallback if hardware is unavailable).
- **No External Payment Gateway** — Top-ups are approved manually by admins. Integration with M-Pesa or bank APIs is a future enhancement.

---

## Key Technical Decisions

| # | Decision | Rationale |
|---|----------|-----------|
| 1 | **Pessimistic Locking with UUID Ordering** | Wallets are locked in consistent UUID-sorted order during transfers to prevent deadlocks under concurrent access. |
| 2 | **Dual Idempotency Strategy** | Transfers use Redis-backed idempotency (24h TTL) via `IdempotencyService`; top-ups use DB-backed idempotency via `idempotency_key` column on transactions. |
| 3 | **Stateless JWT with Redis Blacklist** | HS256 tokens (15-min access, 7-day refresh) with O(1) logout via Redis—blacklists revoked tokens until their natural expiry. |
| 4 | **RabbitMQ for Bulk Transfers** | Bulk transfers are queued asynchronously with manual ACK. Failed messages route to a Dead Letter Queue (DLQ) without requeuing to prevent poison-message loops. |
| 5 | **Bucket4j + Redis Rate Limiting** | Transfer endpoints are rate-limited per user, backed by Redis for distributed enforcement across multiple API instances. |
| 6 | **Flyway Migrations** | All schema changes are version-controlled (`V1`: schema + enums + indexes, `V2`: admin seed). `ddl-auto: validate` ensures Hibernate never modifies the schema. |
| 7 | **RFC 7807 ProblemDetail** | All error responses use Spring's `ProblemDetail` standard for consistent, machine-readable error payloads. |
| 8 | **MapStruct for DTO Mapping** | Compile-time code generation for entity↔DTO mapping—zero reflection overhead at runtime. |
| 9 | **10-char Alphanumeric Transaction IDs** | Cryptographically secure, URL-safe, human-readable IDs (`^[A-Z0-9]{10}$`) with ~3.65 trillion combinations. |
| 10| **Structured JSON Logging** | Logstash-logback-encoder produces machine-parsable structured logs for ELK/Grafana stack integration. |

---

## Project Structure

```
app.mhb/
├── docker-compose.yml              # PostgreSQL, Redis, RabbitMQ, API
├── Dockerfile                       # Multi-stage build (JDK 21 → JRE 21)
├── pom.xml                          # Maven config, dependencies, JaCoCo
├── .env.example                     # Environment variable template
│
├── src/main/java/tz/mhbbank/wallet/
│   ├── controller/                  # REST controllers (Auth, Wallet, Transfer, TopUpRequest)
│   ├── service/                     # Business logic (TransferService, IdempotencyService, etc.)
│   ├── repository/                  # Spring Data JPA repositories
│   ├── entity/                      # JPA entities (User, Wallet, Transaction, TopUpRequest)
│   ├── dto/                         # Request/response DTOs
│   ├── mapper/                      # MapStruct mappers
│   ├── security/                    # JWT filter, SecurityConfig, JwtUtil
│   ├── messaging/                   # RabbitMQ producer/consumer
│   ├── config/                      # Redis, RabbitMQ, Bucket4j config
│   └── exception/                   # Custom exceptions + GlobalExceptionHandler
│
├── src/main/resources/
│   ├── application.yml              # Spring Boot configuration
│   └── db/migration/                # Flyway SQL migrations (V1, V2)
│
├── src/test/java/tz/mhbbank/wallet/ # JUnit 5 + Mockito test suite
│
├── wallet_app/                      # Flutter mobile app
│   ├── lib/                         # Dart source (features, core, shared)
│   └── test/                        # Flutter test suite
│
└── web/                             # React web dashboard
    ├── src/                         # TypeScript source
    ├── package.json                 # Dependencies (React 19, TanStack Query, Zustand)
    └── vite.config.ts               # Vite configuration
```

---

## Docker Cold-Start QA Checklist

| #  | Verification Step                                        | Expected Result                                      |
|----|----------------------------------------------------------|------------------------------------------------------|
| 1  | `cp .env.example .env && docker compose up --build -d`   | All 4 containers start; wallet-api healthy within 60s |
| 2  | `curl http://localhost:5000/actuator/health`              | HTTP 200 `{"status":"UP"}`                           |
| 3  | Open `http://localhost:5000/swagger-ui.html`              | Swagger UI loads all tag groups                      |
| 4  | POST `/api/v1/auth/register` with valid payload           | HTTP 201 + user ID                                   |
| 5  | POST `/api/v1/auth/login`                                 | HTTP 200 + accessToken + refreshToken                |
| 6  | GET `/api/v1/wallets/me` with Bearer token                | HTTP 200 + wallet with balance 0                     |
| 7  | Admin top-up with `Idempotency-Key` header                | HTTP 201 + 10-char caps transaction ID               |
| 8  | Same top-up with same `Idempotency-Key`                   | HTTP 201 — same body, balance unchanged              |
| 9  | P2P transfer: valid amount                                | HTTP 201 + referenceId matches `[A-Z0-9]{10}`        |
| 10 | P2P transfer: amount below 1000 TZS                       | HTTP 400 + validation error + no balance change      |
| 11 | Transfer without Authorization header                     | HTTP 401                                             |
| 12 | USER attempts admin top-up endpoint                       | HTTP 403                                             |
| 13 | Send 11 transfers in 60s (same user)                      | 11th request returns HTTP 429 TOO_MANY_REQUESTS      |
| 14 | POST `/api/v1/transfers/bulk` with payload                 | HTTP 202 + RabbitMQ management shows messages consumed |
| 15 | `http://localhost:5004` (RabbitMQ UI)                     | Management UI accessible, DLQ queue visible          |

## License

Internal — MHB Bank Innovation Division
# Mwanga-Hakika-Bank-Take-Home-Task---Robin-Jeremiah
