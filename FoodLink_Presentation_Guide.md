# FoodLink — Technical Presentation & Architecture Reference

This document serves as your complete technical defense and reference guide for presenting the **FoodLink** project to teachers, professors, and external examiners.

---

## 1. Project Overview

* **Project Title:** FoodLink – Unified Surplus Food Redistribution Platform
* **Domain:** Web Application / Social Good & Sustainability / Supply-Chain Optimization
* **Core Problem:** Over 1.3 billion tons of edible food is wasted globally in commercial kitchens, hotels, and restaurants each year, while local charities and shelters face critical food shortages. The primary obstacle is logistical: lack of real-time coordination, urgent expiry windows, and transparent pickup logistics.
* **Solution:** A real-time, 4-tier role-based platform that automates the lifecycle of surplus food from commercial kitchens to dining plates through an intelligent recommendation engine, real-time delivery tracking, and automated expiry timers.

---

## 2. Complete Technology Stack Matrix

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Frontend)"]
        UI["Angular 21 (Standalone Components)\nTypeScript 5.9\nHTML5 / CSS3 / Bootstrap 5.3\nChart.js"]
    end

    subgraph SecurityLayer ["Security & Gateway Layer"]
        SEC["Spring Security 6\nStateless JWT (jjwt 0.12.6)\nBCrypt Hashing\nCORS Configuration"]
    end

    subgraph ServiceLayer ["Application Layer (Backend)"]
        API["Spring Boot 3.4.3 (Java 21)\nRESTful Controllers\nRecommendation Engine\nBackground Expiry Scheduler"]
    end

    subgraph DataLayer ["Data & Persistence Layer"]
        ORM["Spring Data JPA / Hibernate\nMySQL 8.0 Relational Database"]
    end

    UI -->|"HTTP / REST API (JSON) + JWT"| SEC
    SEC --> API
    API --> ORM
    ORM --> DataLayer
```

### 2.1 Programming Languages

| Language | Version / Spec | Where It Is Used | Purpose |
| :--- | :--- | :--- | :--- |
| **Java** | OpenJDK 21 / 24 | Backend (`foodlink-backend`) | Core business logic, REST APIs, scheduling daemon, security pipeline |
| **TypeScript** | 5.9.2 | Frontend (`foodlink-frontend`) | Strongly-typed client application logic, models, services, and UI components |
| **SQL** | MySQL Dialect (InnoDB) | Database (`foodlink_db`) | Relational data schema, relational constraints, ACID transactional queries |
| **HTML5** | Modern Web Spec | Frontend templates | Semantic structure of dashboards, landing pages, and input forms |
| **CSS3** | Modern CSS (Flexbox, Grid) | Frontend styling | Custom responsive layout, glassmorphic design system, CSS variables |

---

### 2.2 Frameworks, Libraries & Tools Breakdown

#### A. Frontend Architecture
* **Angular 21:** Modern single-page application (SPA) framework using **Standalone Components** (eliminating legacy `NgModule` boilerplate) and native **Zoneless Change Detection** (`provideZonelessChangeDetection()`).
* **RxJS 7.8:** Reactive programming library handling asynchronous HTTP communication, observables, and stream filtering.
* **Bootstrap 5.3 & Bootstrap Icons:** Mobile-responsive grid layout, responsive modals, form controls, and iconography.
* **Chart.js 4.5:** Interactive client-side analytics rendering admin metrics (monthly donation trends, category distributions, waste redirection charts).
* **Vite / Angular DevServer:** Fast Hot-Module Replacement (HMR) and optimized application bundling.

#### B. Backend Architecture
* **Spring Boot 3.4.3:** Production-grade Java framework providing rapid configuration, embedded Tomcat HTTP server, and enterprise-grade reliability.
* **Spring Data JPA & Hibernate:** Object-Relational Mapping (ORM) framework mapping Java entity classes to MySQL tables without manual SQL queries.
* **Spring Security 6:** Comprehensive defense layer enforcing role-based access control (RBAC) and URL protection.
* **JJWT (Java JWT 0.12.6):** Industry-standard implementation for generating and parsing stateless HS256-signed JSON Web Tokens.
* **Spring Scheduling (`@EnableScheduling`):** Dedicated background daemon thread executing periodic cron checks every 30 seconds for expired food.
* **Bean Validation (`spring-boot-starter-validation`):** Declarative constraint validation (`@NotNull`, `@NotBlank`, `@Min`, `@Email`) on all incoming request payloads.

#### C. Database & Infrastructure
* **MySQL Server 8.0:** Relational database management system providing ACID transactions, foreign-key relational integrity, and persistent storage.
* **Apache Maven 3.9:** Build automation tool managing backend compilation, plugin lifecycles, and dependency resolution.
* **Node.js 22 & npm 11:** Node runtime environment and package manager orchestrating frontend builds and dependencies.

---

## 3. Four-Tier Role-Based Architecture (RBAC)

The application implements strict Role-Based Access Control dividing the platform into four distinct user workflows:

```mermaid
flowchart LR
    Donor["1. DONOR\n(Hotels, Caterers,\nRestaurants)"] -->|"Posts Food Batch"| Food["Food Donation Record\n(Status: AVAILABLE)"]
    NGO["2. NGO / Charity\n(Food Banks,\nShelters)"] -->|"Finds & Submits Request"| Food
    Donor -->|"Accepts Request"| Task["Pickup Task Created"]
    Volunteer["3. VOLUNTEER\n(Vehicle Drivers,\nCouriers)"] -->|"Accepts & Transports Food"| Task
    Task -->|"Delivered & Confirmed"| NGO
    Admin["4. ADMIN\n(Platform Overseer)"] -.->|"Audits & Approves"| NGO
    Admin -.->|"Monitors Reports & Analytics"| Task
```

1. **Food Donor (`ROLE_DONOR`):**
   * Creates surplus donation listings (food type, category, quantity, expiry time, pickup address, temperature condition).
   * Reviews incoming NGO requests and accepts or declines them.
   * Tracks real-time pickup status as volunteers accept deliveries.

2. **NGO / Charity (`ROLE_NGO`):**
   * Configures organizational requirements (capacity, target servings, preferred dietary types, operating city).
   * Browses active food listings or receives AI-ranked recommendations.
   * Requests specific quantities of food and confirms receipt upon arrival.

3. **Delivery Volunteer (`ROLE_VOLUNTEER`):**
   * Browses unassigned pickup tasks in their vicinity.
   * Executes multi-stage delivery state transitions: `ASSIGNED` &rarr; `ON_THE_WAY` &rarr; `FOOD_COLLECTED` &rarr; `DELIVERED`.

4. **Administrator (`ROLE_ADMIN`):**
   * Verifies NGO legal documentation and credentials (`PENDING_VERIFICATION` &rarr; `ACTIVE`).
   * Manages user account statuses (Active / Suspended).
   * Views platform-wide social & environmental impact analytics.

---

## 4. Key Algorithms & Engineering Highlights

When presenting to examiners, highlight these technical features that go beyond a basic CRUD application:

### 1. Multi-Factor Weighted Recommendation Algorithm
* Located in `RecommendationService.java`.
* Evaluates active donations against an NGO's configured requirements using a composite weighted score ($0 - 100\%$):

$$\text{Composite Score} = (S_{\text{Category/Diet}} \times 0.25) + (S_{\text{Quantity}} \times 0.25) + (S_{\text{Urgency}} \times 0.25) + (S_{\text{Proximity}} \times 0.25)$$

* **Environmental Impact Calculation:** Automatically estimates carbon offset using the United Nations Environment Programme (UNEP) factor:
  $$\text{Estimated }\text{CO}_2\text{e saved} = \text{Food Weight (kg)} \times 2.5\text{ kg CO}_2\text{e}$$
* **Natural Language Explainability:** Dynamically generates plain-English justification sentences explaining to the charity why a specific donation is recommended.

### 2. Autonomous Expiry Scheduling Daemon
* Located in `ExpirySchedulerService.java`.
* Uses Spring's `@Scheduled(fixedRate = 30000)` running on a decoupled thread pool.
* Periodically scans all donations where `status IN ('AVAILABLE', 'REQUESTED') AND expiryDateTime <= NOW()`.
* Automatically updates expired records to `EXPIRED` status, preventing spoiled food distribution and triggering automated notifications to the donor.

### 3. Stateless Security Pipeline
* Passwords hashed using **BCrypt** with salted adaptive key derivation.
* Authentication generates a digitally signed **HMAC-SHA256 JWT** containing the user's ID, email, and authorities.
* Every subsequent HTTP request is validated through `JwtAuthenticationFilter.java`, populating the `SecurityContextHolder` without server-side session overhead.

---

## 5. Database Schema (Entity-Relationship)

```mermaid
erDiagram
    USERS ||--o| DONOR_PROFILES : "extends"
    USERS ||--o| NGO_PROFILES : "extends"
    USERS ||--o| VOLUNTEER_PROFILES : "extends"
    USERS ||--o{ NGO_REQUIREMENTS : "configures"
    USERS ||--o{ FOOD_DONATIONS : "donates"
    FOOD_DONATIONS ||--o{ DONATION_REQUESTS : "receives"
    USERS ||--o{ DONATION_REQUESTS : "submits"
    DONATION_REQUESTS ||--o| PICKUP_TASKS : "generates"
    USERS ||--o{ PICKUP_TASKS : "delivers"
    USERS ||--o{ NOTIFICATIONS : "receives"

    USERS {
        bigint id PK
        varchar email UK
        varchar password
        varchar full_name
        varchar role
        varchar status
    }

    FOOD_DONATIONS {
        bigint id PK
        bigint donor_id FK
        varchar food_name
        varchar category
        varchar food_type
        double quantity
        int servings_count
        datetime expiry_date_time
        varchar status
    }

    DONATION_REQUESTS {
        bigint id PK
        bigint donation_id FK
        bigint ngo_id FK
        double requested_quantity
        varchar status
    }

    PICKUP_TASKS {
        bigint id PK
        bigint request_id FK
        bigint volunteer_id FK
        varchar status
        datetime pickup_time
        datetime delivery_time
    }
```

---

## 6. Sample Teacher / Examiner Q&A Guide

### Q1: "Why did you choose Spring Boot for the backend instead of Node.js / Express?"
> **Answer:** Spring Boot provides an enterprise-grade architecture with built-in dependency injection, robust transaction management (`@Transactional`), mature ORM integration via Spring Data JPA, and industry-standard security through Spring Security. Java's strong static typing prevents entire classes of runtime errors in complex multi-entity workflows like pickup dispatching and scheduling.

### Q2: "Why use a Relational Database (MySQL) instead of NoSQL (MongoDB)?"
> **Answer:** Food redistribution requires strict relational integrity and ACID transactions. For example, a donation request cannot exist without a valid food listing, and a pickup task must be atomically tied to an accepted request. MySQL foreign keys and transactional locks prevent race conditions where two charities could claim the same food simultaneously.

### Q3: "How does the system ensure food safety?"
> **Answer:** Two mechanisms:
> 1. Donors specify mandatory food conditions (`FRESH_HOT`, `CHILLED`, `AMBIENT`, `FROZEN`) and precise preparation and expiry timestamps.
> 2. The backend runs an autonomous background scheduler (`ExpirySchedulerService`) every 30 seconds that automatically revokes listings once their expiry window passes, ensuring NGOs cannot request expired meals.

### Q4: "What makes the frontend modern compared to traditional Angular apps?"
> **Answer:** The frontend uses Angular 21 with **Standalone Components** (no legacy NgModules) and native **Zoneless Change Detection**, making the application lighter, faster to bootstrap, and compliant with modern Angular standards. Communication is decoupled using reactive **RxJS streams** and functional **HTTP interceptors** for automatic JWT token injection.
