---
description: "Task list for JWT Authentication Integration implementation"
---

# Tasks: JWT Authentication Integration

**Input**: Design documents from `/specs/002-jwt-auth-integration/`
**Prerequisites**: plan.md (architecture), spec.md (user stories), research.md (decisions), data-model.md (entities), contracts/ (API specs), quickstart.md (setup)

**Tests**: Tests are NOT explicitly requested in the feature specification, so test tasks are EXCLUDED. Focus is on implementation only.

**Organization**: Tasks are grouped by user story (P1-P4) to enable independent implementation and testing of each authentication workflow.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

This is a **full-stack web application** using:
- `frontend/` for Next.js App Router application
- `backend/` for FastAPI API (existing, minimal updates)
- Paths follow structure defined in plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create Next.js application in frontend/ directory using create-next-app with TypeScript, Tailwind CSS, App Router, and no src directory
- [X] T002 Install frontend dependencies in frontend/: better-auth, axios (npm install better-auth axios)
- [X] T003 [P] Create frontend/.env.example with template environment variables (NEXT_PUBLIC_API_URL, BETTER_AUTH_SECRET, DATABASE_URL)
- [X] T004 [P] Create frontend/.env.local from .env.example with actual values (use same BETTER_AUTH_SECRET and DATABASE_URL as backend)
- [X] T005 [P] Update backend/.env to add BETTER_AUTH_SECRET (must equal JWT_SECRET_KEY value)
- [X] T006 [P] Create frontend/README.md with setup instructions from quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core authentication infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T007 Create Better Auth configuration in frontend/lib/auth.ts with BETTER_AUTH_SECRET, JWT HS256 algorithm, httpOnly cookie caching, 30-minute expiration, and Neon PostgreSQL database adapter
- [X] T008 Create API client in frontend/lib/api-client.ts as Axios instance with baseURL from NEXT_PUBLIC_API_URL, request interceptor to attach JWT token from Better Auth session to Authorization header, and response interceptor to handle 401 errors with signout and redirect to signin
- [X] T009 [P] Create TypeScript types in frontend/lib/types.ts for User (id, email), Task (id, user_id, title, description, completed, created_at, updated_at), and API responses
- [X] T010 [P] Create useAuth hook in frontend/hooks/useAuth.ts that wraps Better Auth getSession, signUp, signIn, signOut methods with React state management
- [X] T011 [P] Create useTasks hook in frontend/hooks/useTasks.ts with methods to fetch tasks (GET), create task (POST), update task (PUT), delete task (DELETE), toggle completion (PATCH) using api-client
- [X] T012 Create Next.js middleware in frontend/middleware.ts to protect /dashboard routes by checking Better Auth session and redirecting to /signin if unauthenticated
- [X] T013 Create Better Auth API route handler in frontend/app/api/auth/[...all]/route.ts that exports Better Auth handlers for signup, signin, logout, and session management
- [X] T014 [P] Create reusable UI components: frontend/components/ui/Button.tsx, frontend/components/ui/Input.tsx, frontend/components/ui/ErrorMessage.tsx with TypeScript props and Tailwind styling
- [X] T015 Update backend CORS configuration in backend/app/main.py to verify CORS_ORIGINS includes http://localhost:3000 (should already be configured from feature 001)
- [X] T016 Verify backend JWT verification in backend/app/utils/security.py accepts user_id claim and matches BETTER_AUTH_SECRET configuration (should already work from feature 001, just verify)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - User Registration and First Login (Priority: P1) 🎯 MVP

**Goal**: Enable new users to create accounts and receive JWT tokens for API access

**Independent Test**: User can visit /signup, register with email/password, receive JWT token in httpOnly cookie, then make authenticated API call to GET /api/{user_id}/tasks successfully. Delivers immediate value by enabling secure user onboarding.

### Implementation for User Story 1

- [X] T017 [US1] Create SignupForm component in frontend/components/auth/SignupForm.tsx with email and password input fields, client-side validation (email format, password 8+ chars with complexity), form submission calling useAuth().signUp, error display using ErrorMessage component, and loading state during submission
- [X] T018 [US1] Create signup page in frontend/app/signup/page.tsx that renders SignupForm component with page layout, title "Create Account", and link to signin page for existing users
- [ ] T019 [US1] Test signup flow: submit form with valid credentials, verify JWT token stored in httpOnly cookie (DevTools > Application > Cookies), verify user created in database (check Neon console or psql), verify redirect to dashboard after signup (REQUIRES MANUAL TESTING)
- [ ] T020 [US1] Test authenticated API call after signup: use api-client to call GET /api/{user_id}/tasks, verify Authorization header includes Bearer token, verify backend returns 200 OK (empty array for new user) (REQUIRES MANUAL TESTING)

**Checkpoint**: New users can signup and immediately access authenticated API endpoints

---

## Phase 4: User Story 2 - Existing User Login (Priority: P2)

**Goal**: Enable returning users to signin with credentials and receive JWT tokens

**Independent Test**: User can visit /signin, enter existing credentials, receive JWT token, and access dashboard. Invalid credentials return error without token.

### Implementation for User Story 2

- [X] T021 [US2] Create SigninForm component in frontend/components/auth/SigninForm.tsx with email and password input fields, form submission calling useAuth().signIn, error display for invalid credentials (401 response), and loading state during authentication
- [X] T022 [US2] Create signin page in frontend/app/signin/page.tsx that renders SigninForm component with page layout, title "Sign In", and link to signup page for new users
- [ ] T023 [US2] Test signin flow with valid credentials: submit form, verify JWT token stored in cookie, verify redirect to dashboard (REQUIRES MANUAL TESTING)
- [ ] T024 [US2] Test signin error handling: submit form with invalid password, verify error message displayed ("Invalid email or password"), verify no JWT token issued, verify no redirect (REQUIRES MANUAL TESTING)

**Checkpoint**: Returning users can signin and access their account

---

## Phase 5: User Story 3 - Authenticated API Access (Priority: P3)

**Goal**: Enable logged-in users to make API requests with automatic JWT attachment

**Independent Test**: User logs in, makes API calls (create/read/update/delete tasks), verifies all requests include JWT token, and receives successful responses. Missing/invalid tokens return 401.

### Implementation for User Story 3

- [X] T025 [P] [US3] Create TaskList component in frontend/components/tasks/TaskList.tsx that uses useTasks().fetchTasks hook, displays tasks in a list with TaskItem components, shows loading spinner while fetching, and displays error message if API call fails
- [X] T026 [P] [US3] Create TaskItem component in frontend/components/tasks/TaskItem.tsx that displays task title, description, completed status with checkbox to toggle completion (calls useTasks().toggleCompletion), and delete button (calls useTasks().deleteTask)
- [X] T027 [P] [US3] Create CreateTaskForm component in frontend/components/tasks/CreateTaskForm.tsx with title and description input fields, form submission calling useTasks().createTask, and success feedback when task created
- [X] T028 [US3] Create dashboard page in frontend/app/dashboard/page.tsx as protected route (middleware enforces auth) that renders TaskList component, CreateTaskForm component, and logout button, with page title "My Tasks"
- [ ] T029 [US3] Test authenticated API access: login, create a task, verify POST request includes Authorization header with Bearer token, verify task appears in list, verify backend associates task with correct user_id from JWT token (REQUIRES MANUAL TESTING)
- [ ] T030 [US3] Test 401 error handling: manually delete auth_token cookie from DevTools, attempt to create task, verify API call returns 401, verify frontend redirects to signin page with error message (REQUIRES MANUAL TESTING)

**Checkpoint**: Users can perform all task operations with automatic JWT authentication

---

## Phase 6: User Story 4 - User Logout (Priority: P4)

**Goal**: Enable users to logout, clearing JWT token and preventing further API access

**Independent Test**: User logs in, logs out, verifies cookie cleared, and confirms API calls fail with 401. User must signin again to access protected routes.

### Implementation for User Story 4

- [X] T031 [US4] Create LogoutButton component in frontend/components/auth/LogoutButton.tsx that calls useAuth().signOut when clicked, shows loading state during logout, and redirects to signin page after successful logout
- [X] T032 [US4] Add LogoutButton to dashboard page layout in frontend/app/dashboard/page.tsx positioned in header/navbar area for easy access
- [ ] T033 [US4] Test logout flow: login user, click logout button, verify auth_token cookie cleared from browser (DevTools > Application > Cookies), verify redirect to signin page, attempt to access /dashboard and verify redirect to signin (middleware protection) (REQUIRES MANUAL TESTING)
- [ ] T034 [US4] Test API access after logout: logout, attempt API call (useTasks().fetchTasks), verify request fails with 401 because no JWT token, verify frontend shows signin page (REQUIRES MANUAL TESTING)

**Checkpoint**: Users can securely logout and API access is properly restricted

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T035 [P] Add loading states to all auth forms: SignupForm, SigninForm show "Signing up..." / "Signing in..." text with disabled button during API calls
- [X] T036 [P] Add form validation feedback: show real-time validation errors for email format (invalid email icon), password complexity (requirements checklist), and field-level error messages
- [X] T037 [P] Add success feedback: show success toast/message after signup ("Account created successfully!") and after signin ("Welcome back!")
- [X] T038 Create error boundary in frontend/app/error.tsx to catch React errors and display user-friendly error page with "Something went wrong" message and retry button
- [X] T039 Add root layout in frontend/app/layout.tsx with Better Auth SessionProvider wrapper, global styles import, and metadata (title, description)
- [X] T040 Create landing page in frontend/app/page.tsx with app description, "Get Started" button linking to signup, and "Sign In" button for existing users
- [X] T041 Verify environment configuration: check backend/.env has BETTER_AUTH_SECRET matching JWT_SECRET_KEY, check frontend/.env.local has same BETTER_AUTH_SECRET, verify DATABASE_URL is identical in both files
- [ ] T042 Test end-to-end flow: signup new user → verify JWT cookie → create task → logout → signin → verify tasks persisted → delete task → logout (REQUIRES MANUAL TESTING)
- [ ] T043 Security review: verify no hardcoded secrets in code (should all be from env), verify passwords not logged, verify JWT tokens not logged, verify httpOnly cookie flags set correctly (REQUIRES MANUAL TESTING)
- [ ] T044 Documentation update: verify quickstart.md examples work correctly, update README.md with troubleshooting section for common BETTER_AUTH_SECRET mismatch issues (REQUIRES MANUAL TESTING)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-6)**: All depend on Foundational phase completion
  - User stories CAN proceed in parallel if team capacity allows (different pages/components)
  - OR sequentially in priority order: Signup (US1) → Signin (US2) → API Access (US3) → Logout (US4)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1) - Signup**: Can start after Foundational (Phase 2) - No dependencies on other stories - **MVP BASELINE**
- **User Story 2 (P2) - Signin**: Can start after Foundational (Phase 2) - Independent of US1 but logically follows signup flow
- **User Story 3 (P3) - API Access**: Can start after Foundational (Phase 2) - Requires US1 or US2 for authentication, but components can be built independently
- **User Story 4 (P4) - Logout**: Can start after Foundational (Phase 2) - Independent but requires auth state from US1/US2

### Within Each User Story

- Components before pages (reusability)
- Pages before testing
- Implementation before validation
- Core functionality before edge cases

### Parallel Opportunities

**Phase 1 (Setup)**: T003, T004, T005, T006 can run in parallel (different files)

**Phase 2 (Foundational)**:
- T009, T010, T011, T014 can run in parallel (different files, no dependencies)
- T007, T008, T012, T013 must be sequential (dependencies on each other)

**Phase 3-6 (User Stories)**: Once Foundational phase completes, all 4 user story phases can run in parallel if different developers work on different pages/components

**Phase 7 (Polish)**: T035, T036, T037, T039 can run in parallel (different concerns)

---

## Parallel Example: Foundational Phase

```bash
# After T007 and T008 complete, launch these in parallel:
Task T009: "Create TypeScript types in frontend/lib/types.ts"
Task T010: "Create useAuth hook in frontend/hooks/useAuth.ts"
Task T011: "Create useTasks hook in frontend/hooks/useTasks.ts"
Task T014: "Create reusable UI components (Button, Input, ErrorMessage)"

# These can be developed simultaneously by different developers
```

## Parallel Example: User Stories (Multi-Developer)

```bash
# Once Foundational phase completes, different developers can work on different stories:
Developer A: Phase 3 (US1) - Signup flow (T017-T020)
Developer B: Phase 4 (US2) - Signin flow (T021-T024)
Developer C: Phase 5 (US3) - API Access & Dashboard (T025-T030)
Developer D: Phase 6 (US4) - Logout functionality (T031-T034)

# Each developer implements their user story independently
# Integration happens naturally since all use same auth infrastructure
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (6 tasks)
2. Complete Phase 2: Foundational (10 tasks - CRITICAL)
3. Complete Phase 3: User Story 1 (4 tasks)
4. **STOP and VALIDATE**: Test signup flow end-to-end
   - Signup with email/password
   - Verify JWT cookie in browser
   - Make authenticated API call
   - Verify backend returns 200 OK
5. Deploy/demo if ready - **Users can now signup and access API**

### Incremental Delivery

1. **Setup + Foundational** → Foundation ready (16 tasks, ~2-3 days)
2. **+ User Story 1** → Test independently → Deploy/Demo → **MVP: Signup with auth** (20 tasks total)
3. **+ User Story 2** → Test independently → Deploy/Demo → **Signin for returning users** (24 tasks total)
4. **+ User Story 3** → Test independently → Deploy/Demo → **Full task management UI** (30 tasks total)
5. **+ User Story 4** → Test independently → Deploy/Demo → **Logout functionality** (34 tasks total)
6. **+ Polish** → Final production-ready system (44 tasks total)

Each increment adds measurable value and is independently deployable.

### Parallel Team Strategy

With 4 developers after Foundational phase completes:

1. Team completes Setup + Foundational together (16 tasks, ~2-3 days)
2. Once Foundational is done, split into parallel streams:
   - **Developer A**: User Story 1 (Signup) - 4 tasks
   - **Developer B**: User Story 2 (Signin) - 4 tasks
   - **Developer C**: User Story 3 (API Access) - 6 tasks
   - **Developer D**: User Story 4 (Logout) - 4 tasks
3. All 4 stories complete in parallel (~1-2 days)
4. Team collaborates on Polish phase (10 tasks, ~1 day)

**Total time with parallel execution: ~4-6 days vs ~8-10 days sequential**

---

## Notes

- [P] tasks = different files, no dependencies, can run truly in parallel
- [Story] label maps task to specific user story for traceability
- Each user story delivers an independently testable authentication workflow
- User Story 1 (Signup) is the MVP baseline - establishes JWT issuance
- User Story 2 (Signin) builds on signup pattern but is independent
- User Story 3 (API Access) validates end-to-end flow with task UI
- User Story 4 (Logout) completes the auth lifecycle
- All user stories share the same infrastructure (Foundational phase)
- No test tasks included since not requested in specification
- Frontend uses App Router (not Pages Router per constitution)
- Backend requires minimal changes (just BETTER_AUTH_SECRET in .env)

## Validation Checklist (from spec.md Success Criteria)

After completing all tasks, verify:

- [ ] SC-001: Signup completes in <3 seconds (measure with DevTools)
- [ ] SC-002: Signin completes in <2 seconds (measure with DevTools)
- [ ] SC-003: 100% of API requests with valid JWT tokens succeed
- [ ] SC-004: 100% of API requests without tokens return 401 <100ms
- [ ] SC-005: JWT verification adds <50ms overhead (check backend logs)
- [ ] SC-006: 100% unauthorized access prevention (no false positives)
- [ ] SC-007: Logout clears token and subsequent API calls fail with 401
- [ ] BETTER_AUTH_SECRET identical in frontend and backend .env files
- [ ] JWT token has user_id, sub, iat, exp claims
- [ ] httpOnly cookie flag set (verify in DevTools)
- [ ] Backend extracts user_id from JWT (not from URL path)
- [ ] All functional requirements FR-001 to FR-015 implemented
