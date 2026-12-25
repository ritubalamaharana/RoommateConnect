# RoomMate Connect – Development Progress

**Project:** Smart roommate matching and accommodation discovery platform (final-year project)
**Repository:** https://github.com/ritubalamaharana/roommate-connect
**Stack:** Java 21, Spring Boot 4.1.2 (Spring Security 7, Hibernate 7), MySQL 8.0.46, Maven wrapper, Cloudinary, Spring WebSocket (STOMP). Frontend: React + Vite + Tailwind (not started)
**Team:** Backend – Ritu (Developer 1) | Frontend – Arpit (Developer 2)
**Current phase:** Backend complete (all 13 modules). Remaining: final testing, documentation, frontend, deployment.

---

## Module status
| # | Module | Status |
|---|---|---|
| 0 | Project Setup | DONE (backend) |
| 1 | Authentication and Authorization | DONE and tested |
| 2 | User Profile Management | DONE and tested |
| 3 | Roommate Preferences | DONE and tested |
| 4 | Property Management (incl. Cloudinary images) | DONE and tested |
| 5 | Property Search and Filtering | DONE and tested |
| 6 | Roommate Matching Algorithm | DONE and tested (unit tests added) |
| 7 | Connection Requests | DONE and tested |
| 8 | Roommate Group Management | DONE and tested |
| 9 | Real-time Messaging (REST + WebSocket) | DONE and tested |
| 10 | Notifications (saved first, then pushed live) | DONE and tested |
| 11 | Property Visit Management | DONE and tested |
| 12 | Property Owner Dashboard | DONE and tested |
| 13 | Admin Dashboard (users, listings, reports, statistics) | DONE and tested |

Frontend: 0 of 17 screens.

---

## Database tables (22)
users, user_roles, verification_tokens, refresh_tokens, user_profiles, roommate_preferences,
properties, rooms, property_images, property_amenities, nearby_localities, user_blocks,
connection_requests, notifications, roommate_groups, group_members, group_invitations,
visit_requests, conversations, conversation_members, messages, reports.

Not created on purpose: roommate_matches. Scores are calculated live from the current profiles, so they are never out of date. (The brief lists this table; add it if the evaluator requires it.)

---

## API endpoints (base path /api/v1)
Every endpoint except those marked public needs "Authorization: Bearer <access token>".
Response shape everywhere: { success, message, data, timestamp }.

**Public:** GET /health; POST /auth/register, /auth/login, /auth/refresh, /auth/logout, /auth/verify-email, /auth/resend-verification

**Auth and profile**
- GET /auth/me; POST /auth/roles (adds TENANT or OWNER, never ADMIN)
- GET and PUT /profiles/me; GET and PUT /profiles/preferences; GET /profiles/{userId}

**Properties**
- POST /properties; GET /properties (search, filters, sort, pagination); GET /properties/my-listings; GET /properties/{id}
- PUT and DELETE /properties/{id}; PATCH /properties/{id}/availability
- POST /properties/{id}/images (multipart "file"); DELETE /properties/{id}/images/{imageId}

**Matching and connections**
- GET /matches/recommendations; GET /matches/{userId}
- POST and DELETE /blocks/{userId}
- POST /connections; GET /connections; GET /connections/received; GET /connections/sent; PATCH /connections/{id}/accept and /reject

**Groups**
- POST and GET /groups; GET and PUT /groups/{id}; PATCH /groups/{id}/close
- POST /groups/{id}/invitations; DELETE /groups/{id}/members/me
- GET /invitations/received; PATCH /invitations/{id}/accept and /reject

**Messaging**
- POST and GET /conversations; GET and POST /conversations/{id}/messages; PATCH /conversations/{id}/read
- WebSocket: connect to /ws (STOMP). Subscribe to /topic/conversations/{id} and /user/queue/notifications. Send to /app/chat.send with header "conversationId" and the text as body.

**Notifications:** GET /notifications; GET /notifications/unread-count; PATCH /notifications/{id}/read and /read-all

**Visits:** POST /visits; GET /visits/my-requests; PATCH /visits/{id}/accept, /reject, /reschedule, /cancel

**Reports and dashboards:** POST /reports; GET /owner/dashboard

**Admin (ADMIN role):** GET /admin/stats; GET /admin/users; PATCH /admin/users/{id}/suspend and /reactivate; GET /admin/listings; PATCH /admin/listings/{id}/approve and /reject; GET /admin/reports; PATCH /admin/reports/{id}/resolve and /dismiss

---

## Architectural decisions

**General**
- Monorepo: /backend and /frontend. Layers: config, controller, service, repository, entity, dto, security, websocket, exception.
- DTOs only at the API; entities are never returned. Money is BigDecimal (DECIMAL 10,2). Timestamps are stored in UTC.
- Secrets (DB password, JWT secret, Cloudinary keys) only in the gitignored application-local.properties; the committed .example file has placeholders.
- Spring Boot 4.1.x (3.5.x is out of open-source support; 4.0 ends in December 2026).
- SecurityConfig: specific rules first, anyRequest().authenticated() last.
- hibernate default_batch_fetch_size=20 avoids one query per listing.

**Authentication**
- JWT through Spring's resource server (Nimbus), HS256, access token 30 minutes (claims: sub, email, roles).
- Refresh tokens: random, stored only as SHA-256, rotated on every use; reuse of a revoked token revokes all tokens of that user.
- 401 = not authenticated, 403 = no permission or suspended; both return JSON.
- Same login error for unknown email and wrong password. Email is lowercased everywhere. ADMIN can never be chosen or added through the API; admins are created by SQL.

**Ownership and privacy**
- The user id always comes from the token, never the URL or body.
- ActiveUserService is the one place that checks "exists and not suspended". Admin and owner rights are read from the DATABASE roles, not the token.
- Hidden or missing things return the same 404 (profiles, listings, groups, conversations, visits, matches), so ids cannot be probed.
- Public views never contain email. Only administrators see emails.

**Matching (Module 6)**
- MatchingService is pure logic (no database) and has unit tests. Weights 0.30 / 0.25 / 0.15 / 0.15 / 0.15 come from application.properties and must add up to 1.0.
- Budget = overlap of the two ranges, relative to the narrower range. Location: same locality 100, nearby 75, same city 40, different city 0. Move-in date: bands 100/85/65/40/20/0. Accommodation: same 100, ANY 80, different 40. Lifestyle: only questions both answered; closeness on a scale; no common answers gives a neutral 50.
- The score is symmetric. Every result carries a reason for each factor.
- Eligibility filters run before scoring: not self, active, opted in, visible to members, complete profile, not blocked, not already connected.

**Properties, groups, visits**
- Soft delete for properties. A listing is visible to others only when AVAILABLE or FILLED, not REJECTED, and the owner is ACTIVE.
- Verification is set only by an admin; editing or changing photos turns VERIFIED back to UNVERIFIED. No listing is called safe or guaranteed.
- Images: file type read from the first bytes (JPEG, PNG, WEBP), max 5 MB, max 10 per listing. Only ImageStorageService talks to Cloudinary.
- Groups: the last free place is protected with a row lock (PESSIMISTIC_WRITE). The creator cannot leave, only close the group.
- Visits: a small state machine (PENDING, ACCEPTED, REJECTED, RESCHEDULED, CANCELLED). Times are wall-clock times at the property (India).

**Messaging and real time**
- A message is saved first; the push happens only after the database commit (TransactionSynchronization.afterCommit). A failed push is logged and ignored because the data is safe in MySQL.
- STOMP login happens on the CONNECT frame (JWT); subscriptions are checked on the server; sending is only allowed to /app/chat.send.
- Direct chats only between accepted connections; group chats only for ACTIVE group members.

---

## Known limits and pending work
**Before deployment**
- Remove /ws-test.html (static page) and its permitAll line in SecurityConfig; remove the extra localhost:8080 origin in WebSocketConfig.
- Replace the [EMAIL STUB] log line with a real email sender (the link is a credential).
- Change ddl-auto=update (use a migration tool or validate).
- Set production values for app.cors.allowed-origins, the JWT secret and the database.

**Security and robustness**
- No rate limiting on login and resend-verification.
- Tokens of suspended users still pass the JWT filter for up to 30 minutes (services re-check in the database).
- A WebSocket subscription is checked only when it is made: someone who leaves a group stays subscribed until the connection closes. The JWT is checked only at CONNECT, so the client must reconnect about every 30 minutes.
- Access tokens stay valid after logout until they expire.
- No cleanup job for expired tokens. Photos stay in Cloudinary after a listing is soft-deleted.
- Two simultaneous uploads could exceed the 10-photo limit by one.
- A very busy system would need an external message broker instead of the in-memory one.

**Other**
- City and locality matching ignores case, but there is no spelling correction.
- Nearby localities exist only for rows inserted into nearby_localities.
- Automated tests: only MatchingServiceTest (9 tests) plus the default context test.
- Frontend not started. Arpit needs an API contract sheet.

---

## Testing status
- All 13 modules: manual tests passed (reported by the developer).
- Unit tests: MatchingServiceTest.
- Frontend: not started.

## How to run (backend)
1. Create database `roommate_connect` and user `roommate_user` in MySQL.
2. In backend/src/main/resources copy application-local.properties.example to application-local.properties and fill in: DB password, app.jwt.secret (32+ random characters), and the three Cloudinary values.
3. cd backend, then mvnw spring-boot:run
4. Check http://localhost:8080/api/v1/health
5. Optional live-chat test page (development only): http://localhost:8080/ws-test.html

## Git workflow
- main (stable), develop (integration), feature/<name> (work). Commit format: type(scope): description.
- Before every push: git status, and git ls-files | findstr "application-local" must show only the .example file.

## Next steps
1. Final regression: run the full demo flow from a clean start (register, verify, profile, listing, search, match, connect, message, visit, admin).
2. Frontend with Arpit (API contract sheet needed).
3. Project report and viva preparation.
4. Deployment if required.