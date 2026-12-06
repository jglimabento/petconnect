<div align="center">

# PetConnect

**Connecting rescued animals with responsible adopters**

A full-stack animal adoption MVP designed to simplify pet discovery, adoption applications, and shelter management.

![Angular](https://img.shields.io/badge/Angular-19-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Overview](#overview) · [Architecture](#architecture) · [Getting started](#getting-started) · [Quality engineering](#quality-engineering)

**[Guia de avaliação do MVP (Português)](AVALIACAO.md)** · **[Open the interactive MVP](https://jglimabento.github.io/petconnect/)**

</div>

---

## Final academic delivery

The interactive MVP in `docs/index.html` contains the final adoption workflow. See [the assessment guide](AVALIACAO.md) for the acceptance scenario and requirements, and [QA evidence](qa/README.md) for reproducible browser and API checks. If GitHub Pages is unavailable, download `docs/index.html` and open it directly in a modern browser.

## Overview

PetConnect addresses a practical challenge faced by animal welfare organisations: fragmented adoption listings and manual application management.

The platform brings adopters and shelters into a shared workflow, from discovering available animals to submitting, reviewing and tracking adoption applications.

Developed as a final-year project for the **Systems Analysis and Development programme at UniCEUB, Brazil (2026)**, PetConnect combines software engineering, responsive interface design, relational data modelling and API testing with a social-impact use case.

## Features

| Adopter experience | Shelter management |
| --- | --- |
| Account registration and authentication | Role-based dashboard |
| Search and filter available animals | Create and update animal profiles |
| Animal profiles and favourites | Review adoption applications |
| Submit adoption applications | Approve or reject applications |
| Track application status | Manage animal availability |

The project uses fictional organisations, accounts and animals. It is an academic MVP, not an operating adoption service.

## Architecture

```mermaid
flowchart LR
    U[Browser] --> W[Nginx]
    W --> F[Angular 19]
    W -->|/api| A[Node.js REST API]
    A -->|mysql2| D[(MySQL 8.4)]
```

| Layer | Technologies and responsibilities |
| --- | --- |
| Frontend | Angular 19, TypeScript, standalone components, reactive UI, responsive CSS |
| Backend | Node.js 22, JavaScript ES modules, HTTP REST API, validation and business rules |
| Persistence | MySQL 8.4, relational schema, foreign keys, uniqueness constraints and transactions |
| Infrastructure | Docker Compose, Nginx reverse proxy, environment-based database configuration |
| Testing | Node.js native test runner, HTTP-level tests and a separate integration test script |

### Engineering decisions

- **Role-based access:** separate adopter and shelter workflows, with server-side authorization.
- **Authentication:** salted scrypt password hashes and server-side hashed session tokens.
- **Data integrity:** parameterised SQL queries, relational constraints and transactional adoption decisions.
- **Separation of concerns:** frontend, API, domain logic and persistence are organised independently.
- **Reproducibility:** Docker Compose defines the local application environment.

## Getting started

### Full-stack application

**Prerequisites:** Git and Docker Desktop (or Docker Engine with Compose). Internet access is required for the initial build.

```bash
git clone https://github.com/jglimabento/petconnect.git
cd petconnect
docker compose up --build -d
docker compose ps
```

Open **http://localhost:8080**.

On Windows, `INICIAR-WINDOWS.bat` provides an alternative startup command.

View service logs:

```bash
docker compose logs -f db api web
```

Stop the application while preserving the database:

```bash
docker compose down
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Adopter | adotante@petconnect.demo | Demo123! |
| Shelter | ong@petconnect.demo | Demo123! |

These are intentionally public, fictional credentials for local development and demonstrations only. Do not enter real personal data.

### Lightweight interactive demo

A self-contained browser demo is available in [`docs/index.html`](docs/index.html). Open it locally in a modern browser to explore the adoption journey without installing dependencies.

The lightweight demo uses HTML, CSS, JavaScript and browser storage. It is separate from the Angular/Node.js/MySQL implementation and does not connect to a real database.

## Quality engineering

Testing focuses on the adoption lifecycle, authentication and authorization boundaries, and business-rule enforcement.

| Test coverage | Approach |
| --- | --- |
| Authentication | Password hashing, verification, session handling |
| Input validation | Animal data and request validation |
| Authorization | Role-based access and shelter isolation |
| Adoption lifecycle | Application creation, duplicate prevention, approval and availability updates |
| Additional workflows | Favourites, animal creation and editing, logout |

The final standalone MVP passed 13 groups of browser-level checks with Playwright/Chromium, using simulated browser storage. The checks include status history, duplicate prevention, concurrent application closure and preventing a pet with an approved application from being returned to the catalogue. See [QA results](qa/resultados.txt).

Run the automated API tests:

```bash
cd backend
npm test
```

**Recorded result:** 3 automated tests passed, with 0 failures. See [TESTES.txt](TESTES.txt) for the recorded execution output. These tests use a real HTTP server with an in-memory repository rather than MySQL.

Once the full-stack services are running, execute the integration test from the project root (Node.js 22 required):

```bash
node testar-integracao.mjs
```

This script exercises the running API and creates fictional test records. The Angular production build and live MySQL integration remain pending independent execution and verification.

## Repository structure

```text
petconnect/
├── frontend/              Angular application
├── backend/
│   ├── src/               REST API, domain logic and MySQL repository
│   └── test/              Automated HTTP tests
├── database/
│   └── schema.sql         Relational database schema
├── docs/                  Standalone interactive MVP
├── qa/                    Browser tests and recorded checks
├── AVALIACAO.md           Portuguese assessment guide
├── compose.yaml           Local infrastructure
├── testar-integracao.mjs  Integration test script
└── TESTES.txt             Recorded test results
```

## Project status and roadmap

PetConnect is an academic MVP with full-stack source code and a standalone interactive prototype. The next engineering milestones are:

- Verify the production Angular build and MySQL integration.
- Extend browser-level end-to-end testing and establish CI.
- Add secure image storage, shelter verification and accessibility checks.
- Harden deployment configuration, privacy controls and rate limiting before public operation.
- Validate the adoption workflow with real animal welfare organisations.

No production deployment or real-world shelter partnership is claimed.

## Author

**João Guilherme Lima Bento**

Software Quality Assurance · Test Automation · Full-Stack Development

[GitHub profile](https://github.com/jglimabento)

---

<div align="center">

**Technology with a purpose — supporting responsible animal adoption.**

</div>
