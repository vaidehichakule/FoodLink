# FoodLink — Complete Technical Interview Master Guide

This guide covers **every feature**, **how it is coded** (exact files, classes, endpoints, and frontend/backend flow), **which languages/tools were used vs. NOT used**, and **why each method was chosen over alternatives** — tailored specifically for technical interviews and viva exams.

---

## 1. Tech Stack: What Was Used vs. What Was NOT Used

Be 100% accurate about your stack. Interviewers often ask trick questions to check if you actually know what is inside your codebase.

### Used in FoodLink
| Layer | Technology / Language | Exact Version / Detail | Purpose |
| :--- | :--- | :--- | :--- |
| **Backend Language** | **Java** | OpenJDK 21 (`pom.xml` sets `<java.version>21</java.version>`) | Server-side OOP business logic, REST APIs, security, scheduling |
| **Backend Framework** | **Spring Boot** | `3.4.3` (Embedded Tomcat, Web, Data JPA, Security, Validation) | Dependency injection, REST controllers, ORM, transaction management |
| **Authentication** | **JJWT + BCrypt** | `io.jsonwebtoken:jjwt-*` `0.12.6`, `BCryptPasswordEncoder` | Stateless HMAC-SHA256 JWT tokens + salted password hashing |
| **Database & Querying** | **MySQL + SQL / JPQL** | MySQL Server `8.0`, `mysql-connector-j`, Hibernate ORM | 9 normalized relational tables, ACID transactions, aggregate queries |
| **Frontend Language** | **TypeScript + HTML5 + CSS3** | TypeScript `~5.9.2` | Strongly typed SPA components, reactive services, responsive UI |
| **Frontend Framework** | **Angular** | `21.2.0` (Standalone Components + Zoneless Change Detection) | Routing, reactive state (`RxJS 7.8`), HTTP interceptors, role guards |
| **UI & Charts** | **Bootstrap + Chart.js** | Bootstrap `5.3.8`, Bootstrap Icons `1.13.1`, Chart.js `4.5.1` | Responsive grid/modals/badges, Doughnut & Bar/Line analytics charts |
| **Build & Package Tools** | **Apache Maven & npm** | Maven `3.9.6`, Node `22.14.0`, npm `11.6.0` | Dependency resolution, compilation, bundling (`ng build` / Vite) |

### NOT Used in FoodLink (Do Not Claim These!)
* **NO Machine Learning / AI frameworks:** No Python, TensorFlow, PyTorch, scikit-learn, or LLM API calls. The recommendation engine is a **deterministic weighted rule-based scoring algorithm** in Java.
* **NO Node.js / Express backend:** Node.js is only used as the build/dev-server runtime for the Angular CLI frontend.
* **NO NoSQL (MongoDB / Firebase):** All data lives in relational MySQL (`foodlink_db`).
* **NO WebSockets / Server-Sent Events (SSE):** Real-time notifications use RxJS **HTTP polling every 15 seconds** (`interval(15000)`).
* **NO Zone.js or legacy Angular `NgModule`:** Uses `provideZonelessChangeDetection()` and `standalone: true` components.
* **NO binary file/image upload server (AWS S3 / disk storage):** Food photos and proof images store external URL strings (`imageUrl`, `proofImageUrl`) in `VARCHAR(500)` columns.

---

## 2. Architecture & Core Design Patterns (And Why)

### Pattern 1: 3-Tier Layered Architecture (Controller -> Service -> Repository -> Entity)
* **How it's coded:**
  * `controller/` handles HTTP routing, `@Valid` payload checks, and extracting the logged-in user (`@AuthenticationPrincipal UserPrincipal`).
  * `service/` contains all business rules, ownership checks, status transitions, and `@Transactional` boundaries.
  * `repository/` extends `JpaRepository<Entity, Long>` for database CRUD and custom `@Query` JPQL statements.
  * `entity/` maps Java classes (`@Entity`) to MySQL tables (`@Table`).
* **Why this instead of writing logic inside Controllers?**
  * **Separation of Concerns & Testability:** Controllers stay thin (HTTP-only), services are reusable across controllers and background jobs (e.g., `NotificationService` is called by `AuthService`, `DonationService`, `RequestService`, `PickupService`, and `ExpirySchedulerService`), and database access is isolated.

### Pattern 2: DTO (Data Transfer Object) Pattern
* **How it's coded:** Separate `dto/` classes (`CreateDonationRequest`, `DonationDto`, `AuthResponse`, `UserDto`, `RecommendationDto`, etc.) instead of returning `@Entity` classes directly.
* **Why this instead of returning JPA Entities directly?**
  1. **Security:** Prevents leaking sensitive fields like `User.password` (BCrypt hash) in JSON responses.
  2. **Decoupling & Flattening:** Joins data from multiple tables cleanly (e.g., `DonationDto` combines `FoodDonation` + `DonorProfile.organizationName` + active `PickupTask` info) and avoids Hibernate lazy-loading / circular JSON serialization errors.
  3. **Input Control:** `CreateDonationRequest` restricts what fields a client can submit (prevents mass-assignment attacks like setting `status = COMPLETED` or `donorId = someoneElse`).

### Pattern 3: Constructor Injection (over `@Autowired` Field Injection)
* **How it's coded:** Every controller and service declares `private final` dependencies injected through its constructor.
* **Why this instead of `@Autowired` on fields?**
  * Guarantees immutability (`final`), makes dependencies explicit, prevents `NullPointerException` during unit testing (you can instantiate services with plain `new` or mocks without Spring container), and surfaces circular dependencies at startup.

### Pattern 4: Angular Standalone Components + Zoneless Change Detection
* **How it's coded:** Every component uses `standalone: true` with explicit `imports: [...]`, lazy-loaded in `app.routes.ts` via `loadComponent: () => import(...).then(...)`, and configured in `app.config.ts` with `provideZonelessChangeDetection()`.
* **Why this instead of `NgModule` + `Zone.js`?**
  * **Smaller bundle & lazy loading:** Each route downloads only the JS chunk for that dashboard when visited.
  * **Less boilerplate & faster runtime:** No `app.module.ts` declarations needed, and skipping `zone.js` reduces bundle overhead and avoids unnecessary monkey-patching of browser async APIs.

---

## 3. Feature-by-Feature Deep Dive (Code + "Why This Method?")

### Feature 1: Authentication, Registration & Role-Based Access Control (RBAC)
* **Backend Files:** `AuthController.java`, `AuthService.java`, `SecurityConfig.java`, `JwtTokenProvider.java`, `JwtAuthenticationFilter.java`, `CustomUserDetailsService.java`, `UserPrincipal.java`
* **Frontend Files:** `auth.service.ts`, `auth.interceptor.ts`, `auth.guard.ts`, `role.guard.ts`, `login.component.ts`, `register.component.ts`
* **How it works step-by-step:**
  1. **Register (`POST /api/auth/register`):**
     * Blocks `ROLE_ADMIN` public registration (`BadRequestException`).
     * Checks duplicate email (`userRepository.existsByEmail`).
     * Hashes password with `BCryptPasswordEncoder`, saves `User`. If `ROLE_NGO`, sets `UserStatus.PENDING_VERIFICATION` and notifies admins; otherwise sets `ACTIVE`.
     * Creates a linked 1:1 profile row in `donors`, `ngos`, or `volunteers`.
     * Authenticates and returns `AuthResponse` containing a signed JWT.
  2. **Login (`POST /api/auth/login`):**
     * `AuthenticationManager` verifies credentials against `BCryptPasswordEncoder`.
     * Rejects `UserStatus.INACTIVE` accounts (`UnauthorizedException`).
     * `JwtTokenProvider.generateToken()` builds an HMAC-SHA256 JWT (`jjwt`) with `subject` (email), `userId`, `role`, `name`, and 24-hour expiration (`86400000` ms).
  3. **Request Verification (`JwtAuthenticationFilter extends OncePerRequestFilter`):**
     * Intercepts every request once, extracts `Authorization: Bearer <token>`, validates signature & expiry, loads `UserDetails`, and sets `SecurityContextHolder`.
     * `SecurityConfig` sets `SessionCreationPolicy.STATELESS`, permits `/api/auth/**`, `/api/donations/public/**`, `/api/admin/reports/public`, locks `/api/admin/**` to `ADMIN`, and requires authentication on all other endpoints.
  4. **Frontend Session & Routing:**
     * `AuthService` stores JWT + user summary in `localStorage` and broadcasts state via RxJS `BehaviorSubject<UserSummary | null>`.
     * `authInterceptor` clones outgoing `/api/` HTTP requests and attaches `Authorization: Bearer ${token}`.
     * `authGuard` checks `isLoggedIn()`; `roleGuard` checks `route.data['role']` and redirects mismatched roles to their own dashboard.
* **Why these methods (and not alternatives)?**
  * **Stateless JWT vs. Server HTTP Sessions (`JSESSIONID`):** JWT requires zero server-side session memory, scales cleanly across stateless REST APIs, and pairs naturally with decoupled SPAs (`localhost:4200` -> `localhost:8080`). *(Tradeoff: Cannot invalidate a single token server-side before expiry without a token blacklist.)*
  * **BCrypt vs. MD5 / SHA-256:** BCrypt automatically generates a unique per-user random salt and has a configurable work factor (slow by design), defeating rainbow-table and brute-force GPU attacks.
  * **Table-per-Role Profile (`users` + `donors`/`ngos`/`volunteers`) vs. Single `users` Table:** Avoids dozens of nullable columns (like `vehicle_type` on an NGO or `registration_number` on a donor), keeping normalization clean while sharing one login/auth table.
  * **Frontend `localStorage` vs. `HttpOnly` Cookies:** `localStorage` is simple for cross-origin SPA development with `Authorization: Bearer` headers, though in high-security production `HttpOnly; Secure; SameSite` cookies are preferred to mitigate XSS token theft.

---

### Feature 2: Food Donation Listing, Filtering & Lifecycle Management
* **Backend Files:** `DonationController.java`, `DonationService.java`, `FoodDonation.java`, `FoodDonationRepository.java`
* **Enums:** `DonationCategory`, `FoodType`, `FoodCondition`, `DonationStatus`
* **Frontend Files:** `donation.service.ts`, `create-donation.component.ts`, `my-donations.component.ts`, `browse-food.component.ts`
* **How it works step-by-step:**
  1. **Create (`POST /api/donations`):** Validates role (`ROLE_DONOR` or `ROLE_ADMIN`), checks `expiryDateTime` is in the future, defaults `status = AVAILABLE`, saves to `food_donations`, and broadcasts a `DONATION_CREATED` notification to all `ROLE_NGO` users.
  2. **Browse & Filter (`GET /api/donations` & `/public/available`):** Queries `findByStatusAndExpiryDateTimeAfterOrderByCreatedAtDesc(AVAILABLE, now)` (so even if the 30-sec scheduler hasn't run yet, expired items are immediately excluded!), then filters by `search`, `category`, `foodType`, and `city`.
  3. **Update / Cancel / Delete (`PUT`, `PUT /cancel`, `DELETE`):** Enforces ownership (`d.getDonor().getId().equals(currentUserId)` unless Admin). Blocks editing once accepted/in-transit; blocks cancelling once `DELIVERED` or `COMPLETED`. Cancelling cascades `CANCELLED` to all `PENDING` requests and notifies affected NGOs.
* **Why these methods?**
  * **Java `Enum` (`@Enumerated(EnumType.STRING)`) vs. Free-Text Strings or Integer Ordinals:** `STRING` enums reject invalid categories at JSON deserialization, remain human-readable in MySQL, and won't silently corrupt data if enum order changes (unlike `EnumType.ORDINAL`).
  * **Dual Expiry Check (Query filter + Scheduler):** Checking `expiryDateTimeAfter(now)` inside the browse query closes the 30-second gap between scheduler ticks.
  * **Scale Tradeoff to Know:** `getAvailableDonations()` currently filters `search`/`city` in Java `.stream().filter(...)`. For small/medium datasets it's clean and simple; for large production scale, you would replace it with JPA `Specification` or SQL `WHERE` + `Pageable` pagination.

---

### Feature 3: NGO Food Request & Donor Acceptance Workflow
* **Backend Files:** `RequestController.java`, `RequestService.java`, `DonationRequest.java`, `DonationRequestRepository.java`
* **Frontend Files:** `request.service.ts`, `donor-requests.component.ts`, `my-requests.component.ts`
* **How it works step-by-step:**
  1. **Request (`POST /api/requests`):** Verifies `ROLE_NGO`, checks donation isn't expired and is `AVAILABLE` or `REQUESTED`, prevents duplicate `PENDING` request from the same NGO (`existsByDonationIdAndNgoIdAndStatus`), saves `DonationRequest` (`PENDING`), sets donation status to `REQUESTED`, and notifies the donor.
  2. **Accept (`PUT /api/requests/{id}/accept`) — Atomic `@Transactional`:**
     * Verifies caller owns the donation.
     * Marks chosen request `ACCEPTED`.
     * **Auto-rejects all other `PENDING` requests** on that same donation (`REJECTED`) and notifies those NGOs.
     * Updates donation status to `ACCEPTED`.
     * **Automatically creates a `PickupTask`** (`TaskStatus.ASSIGNED`), assigns the first available volunteer (`volunteerProfileRepository.findByIsAvailable(true)` — or leaves `volunteer = null` for the open pool), and sends notifications to both the NGO and Volunteer(s).
  3. **Reject (`PUT /api/requests/{id}/reject`):** Marks request `REJECTED`; if no other `PENDING` requests remain, reverts donation status back to `AVAILABLE`.
* **Why this method?**
  * **`@Transactional` Atomicity:** Accepting a request performs 4+ DB writes (update accepted request, reject competing requests, update donation status, create pickup task, insert notifications). `@Transactional` guarantees **all succeed or all roll back** — preventing partial corrupt states if any step fails.
  * **Multiple NGOs can request, only one wins:** Setting donation to `REQUESTED` (rather than locking on first request) lets donors review competing requests and pick the best fit, while auto-rejecting the rest on acceptance.

---

### Feature 4: Volunteer Pickup & Multi-Stage Delivery Tracking
* **Backend Files:** `PickupController.java`, `PickupService.java`, `PickupTask.java`, `PickupTaskRepository.java`
* **Frontend Files:** `pickup.service.ts`, `volunteer-dashboard.component.ts`, `volunteer-tasks.component.ts`, `received-donations.component.ts`
* **How it works step-by-step:**
  * **Volunteer Task Feed (`GET /api/pickups/volunteer`):** Combines tasks directly assigned to that volunteer + unassigned pool tasks (`volunteer IS NULL`).
  * **State Machine Transitions:**
    1. `ASSIGNED` -> Volunteer clicks Accept (`PUT /api/pickups/{id}/accept`) -> Task becomes `ACCEPTED`, Donation becomes `PICKUP_SCHEDULED`.
    2. `PUT /api/pickups/{id}/status` with `ON_THE_WAY` -> Notifies donor.
    3. `FOOD_COLLECTED` -> Stamps `collectedAt`, sets Donation to `PICKED_UP`, notifies Donor & NGO.
    4. `DELIVERED` -> Stamps `deliveredAt`, sets Donation to `DELIVERED`, asks NGO to confirm receipt.
    5. `PUT /api/pickups/{id}/confirm-receipt` (NGO only) -> Stamps `completedAt`, sets Task & Donation to `COMPLETED`, increments `VolunteerProfile.totalDeliveries`, and notifies Volunteer & Donor.
* **Why this method?**
  * **Two-Sided Confirmation (`DELIVERED` -> `confirm-receipt`):** A volunteer cannot unilaterally close a donation as `COMPLETED` without the recipient NGO confirming physical delivery (accountability against false deliveries).
  * **Separate `PickupTask` Entity vs. putting fields on `DonationRequest`:** Keeps request negotiation decoupled from physical delivery timestamps (`assignedAt`, `collectedAt`, `deliveredAt`, `completedAt`), `proofImageUrl`, and volunteer vehicle metadata.

---

### Feature 5: Smart Weighted Compatibility Recommendation Engine
* **Backend Files:** `RecommendationController.java`, `RecommendationService.java`, `NgoRequirement.java`, `RecommendationDto.java`
* **Frontend Files:** `recommendation.service.ts`, `ngo-recommendations.component.ts`
* **How it works step-by-step:**
  * Fetches `NgoRequirement` for the logged-in NGO (or creates a default based on `NgoProfile` city/area), or runs ad-hoc analysis via `POST /api/recommendations/analyze`.
  * For every unexpired `AVAILABLE` donation, `scoreDonation()` computes 4 equally weighted (`25%` each) sub-scores (`0-100`):
    1. **Category & Dietary (`categoryMatch`):** `0.65 * categoryScore + 0.35 * dietaryScore` (e.g., Vegan satisfies Vegetarian = `100`, Non-Veg when Vegetarian/Vegan requested = `15`).
    2. **Quantity Fit (`quantityFit`):** Ratio `dServings / targetServings` (`0.85-1.25` = `100`; `0.60-1.60` = `90`; larger batch = `80`; smaller batch = pro-rated).
    3. **Urgency Risk (`urgencyRisk`):** Prioritizes batches in the `2-6` hour rescue window (`90-100`) to minimize waste before spoilage.
    4. **Location Proximity (`locationProximity`):** `100` if same city + neighborhood substring match, `90` if same city, `40` otherwise.
  * **Outputs:** Composite score (`10-100`), Match Tier (`EXCEPTIONAL` >= 90, `STRONG` >= 80, `GOOD` >= 65, `MODERATE` < 65), pro-rated `recommendedQuantity`, **ImpactMetrics** (`mealsProvided`, `foodWastePreventedKg`, `co2eSavedKg = weight * 2.5` UNEP factor), `keyStrengths`, `recommendationReason` (natural language explanation), and `suggestedMessage` for one-click requesting. Sorted by score descending, then shortest time to expiry.
* **Why Deterministic Weighted Scoring instead of ML?**
  * Solves the **cold-start problem** (works with 0 historical records), ensures **100% explainability** (charities see exact score breakdowns), and enforces strict **food safety/dietary rules** deterministically.

---

### Feature 6: Automated Food Safety Expiry Scheduler
* **Files:** `FoodLinkApplication.java` (`@EnableScheduling`), `ExpirySchedulerService.java`, `application.properties` (`spring.task.scheduling.pool.size=2`)
* **How it works:**
  * `@Scheduled(fixedRate = 30000)` executes `checkForExpiredDonations()` every **30 seconds** on Spring's scheduling thread pool.
  * Queries `findByStatusInAndExpiryDateTimeBefore([AVAILABLE, REQUESTED], now)`.
  * Flips matching rows to `EXPIRED` and sends a `DONATION_EXPIRED` notification to the donor.
* **Why `@Scheduled` inside Spring Boot vs. MySQL Event / OS Cron Job?**
  * Keeps business logic (updating status + triggering `NotificationService`) in one testable Java codebase, avoids database-vendor lock-in, and runs automatically whenever the app starts without OS-level cron setup. *(Tradeoff: In a multi-instance horizontal cluster, you'd add ShedLock or Quartz so multiple servers don't run duplicate jobs simultaneously.)*

---

### Feature 7: In-App Notification System
* **Backend Files:** `NotificationController.java`, `NotificationService.java`, `Notification.java`, `NotificationRepository.java`
* **Frontend Files:** `notification.service.ts`, `navbar.component.ts`, `notification-modal.component.ts`
* **How it works:**
  * Every workflow event persists a `Notification` row in MySQL (`title`, `message`, `type`, `link`, `isRead`).
  * Angular's `NotificationService` uses RxJS `interval(15000).pipe(startWith(0), filter(() => authService.isLoggedIn()), switchMap(() => getUnreadCount()))` to poll `/api/notifications/unread-count` every **15 seconds** and update the navbar badge via `BehaviorSubject`.
* **Why REST Polling + DB Persistence vs. WebSockets?**
  * **Simpler & Reliable:** Requires no sticky WebSocket connection state, works cleanly with stateless JWT headers and `CorsConfig`, and automatically preserves unread notifications across browser refreshes/logouts. *(Tradeoff: Up to 15s latency vs. instant WebSocket push, plus extra periodic HTTP requests at high user counts.)*

---

### Feature 8: Admin Governance, NGO Verification & Impact Analytics
* **Backend Files:** `AdminController.java`, `AdminService.java`, `FoodDonationRepository.java`
* **Frontend Files:** `admin-dashboard.component.ts`, `admin-users.component.ts`, `admin-ngo-verification.component.ts`, `admin-donations.component.ts`
* **How it works:**
  * Protected by **two layers**: URL rules in `SecurityConfig` (`.requestMatchers("/api/admin/**").hasRole("ADMIN")`) AND method-level `@PreAuthorize("hasRole('ADMIN')")` via `@EnableMethodSecurity`. (Exception: `/api/admin/reports/public` is permitted publicly for landing page counters.)
  * **NGO Verification (`PUT /api/admin/ngos/{id}/verify`):** Updates `NgoProfile.isVerified`, flips `User.status` to `ACTIVE`, and notifies the NGO.
  * **Analytics (`getDashboardStats()`):** Runs JPQL `SUM()` and `GROUP BY` queries (`sumCompletedQuantity()`, `sumCompletedServings()`, `countDonationsByCategory()`, `countDonationsByStatus()`) and renders interactive Doughnut & Bar/Line charts in Angular using **Chart.js**.
* **Why Chart.js vs. D3.js or Server-Side Image Charts?**
  * Lightweight, responsive Canvas rendering out of the box, easy JSON binding from Spring Boot `Map<String, Long>`, and zero heavy D3 DOM manipulation overhead.

---

### Feature 9: Global Exception Handling & CORS
* **Files:** `GlobalExceptionHandler.java`, `ErrorResponse.java`, `CorsConfig.java`
* **How it works:**
  * `@RestControllerAdvice` catches custom exceptions (`ResourceNotFoundException` -> 404, `BadRequestException` -> 400, `UnauthorizedException` / `BadCredentialsException` -> 401, `AccessDeniedException` -> 403, `MethodArgumentNotValidException` -> 400 with field-level validation map) and returns a consistent JSON `ErrorResponse`.
  * `CorsConfig` enables cross-origin requests so the Angular dev server (`http://localhost:4200`) can call Spring Boot (`http://localhost:8080`).
* **Why `@RestControllerAdvice` instead of `try/catch` in every Controller?**
  * Eliminates duplicated error-handling code across all 8 controllers and guarantees the Angular frontend always receives a predictable JSON error format.

---

## 4. "What Would You Improve for Production?" (Bonus Interview Gold)

Senior interviewers almost always ask: *"If you took this to production with 100,000 users, what would you change?"* Mentioning these proactively proves deep engineering maturity:

1. **Move secrets out of `application.properties`:** Externalize `app.jwt.secret` and MySQL credentials into environment variables / a secret manager.
2. **Restrict `CorsConfig`:** Replace `allowedOriginPatterns("*")` with the exact deployed frontend domain.
3. **Database-level Pagination & Filtering:** Convert Java `.stream().filter(...)` in `DonationService` / `AdminService` to Spring Data JPA `Specification` + `Pageable` so filtering happens inside MySQL with indexes.
4. **Geographic Distance Matching:** Add `latitude`/`longitude` columns and Haversine/spatial distance calculation instead of string matching city/neighborhood names, and assign the *nearest* available volunteer instead of `availableVolunteers.get(0)`.
5. **Database Migrations:** Replace `spring.jpa.hibernate.ddl-auto=update` with **Flyway** or **Liquibase** versioned SQL migrations.
6. **Real-time Push & Cloud Storage:** Upgrade 15-second notification polling to **WebSockets (STOMP)** or **SSE**, and store uploaded food/proof images in **AWS S3 / Cloud Storage** instead of external URL strings.
