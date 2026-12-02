# Flutter Library UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive member/admin Flutter client that matches the supplied library designs and consumes the existing Docker-backed API.

**Architecture:** A feature-first Flutter application uses a shared typed API client, repository interfaces, `ChangeNotifier` controllers, and responsive shells. Server data remains authoritative; unsupported backend features render honest empty states.

**Tech Stack:** Flutter 3/Dart 3, Material 3, `http`, `provider`, `shared_preferences`, `google_sign_in`, Spring Cloud Gateway.

## Global Constraints

- Flutter Web runs on `http://localhost:50831`.
- API requests target `http://localhost:8080` unless `API_BASE_URL` overrides it.
- Cards use at most an 8px radius.
- Member and admin layouts must work at 390px and 1440px widths.
- No fabricated values may be presented as server data.
- Production behavior is written only after its failing test is observed.

---

### Task 1: Application Foundation and Session Routing

**Files:**
- Modify: `library-ui/mobile/pubspec.yaml`
- Replace: `library-ui/mobile/lib/main.dart`
- Create: `library-ui/mobile/lib/app.dart`
- Create: `library-ui/mobile/lib/core/config/app_config.dart`
- Create: `library-ui/mobile/lib/core/theme/app_theme.dart`
- Create: `library-ui/mobile/lib/core/network/api_client.dart`
- Create: `library-ui/mobile/lib/core/session/session_controller.dart`
- Create: `library-ui/mobile/lib/core/session/session_store.dart`
- Create: `library-ui/mobile/lib/core/models/user_profile.dart`
- Test: `library-ui/mobile/test/core/session/session_controller_test.dart`
- Test: `library-ui/mobile/test/app_test.dart`

**Interfaces:**
- Produces: `AppConfig.apiBaseUrl`, `ApiClient`, `SessionStore`,
  `SessionController`, `UserProfile`, and `LibraryApp`.

- [ ] Write tests proving a restored member opens the member shell, an admin
  opens the admin shell, and a missing session opens login.
- [ ] Run the focused tests and confirm they fail because the application
  foundation does not exist.
- [ ] Add dependencies, theme, configuration, API client, models, session
  persistence, and role-aware root routing.
- [ ] Run focused tests and all existing tests until green.

### Task 2: Authentication

**Files:**
- Create: `library-ui/mobile/lib/features/auth/data/auth_repository.dart`
- Create: `library-ui/mobile/lib/features/auth/presentation/auth_controller.dart`
- Create: `library-ui/mobile/lib/features/auth/presentation/login_screen.dart`
- Create: `library-ui/mobile/lib/core/widgets/brand_mark.dart`
- Modify: `library-ui/mobile/web/index.html`
- Test: `library-ui/mobile/test/features/auth/login_screen_test.dart`
- Test: `library-ui/mobile/test/features/auth/auth_controller_test.dart`

**Interfaces:**
- Consumes: `ApiClient`, `SessionController`, and `AppConfig.googleClientId`.
- Produces: `AuthRepository`, `AuthController`, and `LoginScreen`.

- [ ] Write widget tests for the minimalist login composition and controller
  tests for success, invalid credentials, and Google token exchange.
- [ ] Run focused tests and confirm the expected missing-class failures.
- [ ] Implement Google login plus an accessible email/password fallback panel.
- [ ] Persist successful auth responses and route by server role.
- [ ] Run focused and full tests until green.

### Task 3: Catalog Models, Repository, and Shared Book UI

**Files:**
- Create: `library-ui/mobile/lib/features/catalog/domain/book.dart`
- Create: `library-ui/mobile/lib/features/catalog/domain/category.dart`
- Create: `library-ui/mobile/lib/features/catalog/data/catalog_repository.dart`
- Create: `library-ui/mobile/lib/features/catalog/presentation/catalog_controller.dart`
- Create: `library-ui/mobile/lib/features/catalog/presentation/book_cover.dart`
- Create: `library-ui/mobile/lib/features/catalog/presentation/book_card.dart`
- Create: `library-ui/mobile/lib/features/catalog/presentation/catalog_screen.dart`
- Test: `library-ui/mobile/test/features/catalog/book_test.dart`
- Test: `library-ui/mobile/test/features/catalog/catalog_controller_test.dart`
- Test: `library-ui/mobile/test/features/catalog/catalog_screen_test.dart`

**Interfaces:**
- Produces: `Book.fromJson`, `Category.fromJson`, `CatalogRepository`,
  `CatalogController.filteredBooks`, and reusable book widgets.

- [ ] Write decoding tests and filtering tests for title, ISBN, type, and
  category.
- [ ] Run tests and confirm failures come from missing catalog behavior.
- [ ] Implement typed catalog requests, deterministic cover visuals, search,
  filter controls, grid/list responsiveness, and detail sheets.
- [ ] Run focused and full tests until green.

### Task 4: Member Experience

**Files:**
- Create: `library-ui/mobile/lib/features/member/domain/loan.dart`
- Create: `library-ui/mobile/lib/features/member/domain/notification_item.dart`
- Create: `library-ui/mobile/lib/features/member/data/member_repository.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/member_controller.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/member_shell.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/member_home_screen.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/my_library_screen.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/notifications_screen.dart`
- Create: `library-ui/mobile/lib/features/member/presentation/profile_screen.dart`
- Create: `library-ui/mobile/lib/core/widgets/app_state_view.dart`
- Test: `library-ui/mobile/test/features/member/member_home_screen_test.dart`
- Test: `library-ui/mobile/test/features/member/member_shell_test.dart`

**Interfaces:**
- Consumes: current `UserProfile`, catalog data, `/api/loans`, and
  `/api/notifications`.
- Produces: responsive `MemberShell` and all five member destinations.

- [ ] Write tests for phone bottom navigation, desktop top navigation, derived
  loan counts, retry, empty state, and logout.
- [ ] Run tests and confirm the expected failures.
- [ ] Implement the responsive hero, reading statistics, trending/latest book
  sections, category domains, due reminders, library actions, notifications,
  and profile.
- [ ] Wire renew and mark-read mutations with inline progress and feedback.
- [ ] Run focused and full tests until green.

### Task 5: Admin Experience

**Files:**
- Create: `library-ui/mobile/lib/features/admin/domain/member_summary.dart`
- Create: `library-ui/mobile/lib/features/admin/domain/fine_policy.dart`
- Create: `library-ui/mobile/lib/features/admin/data/admin_repository.dart`
- Create: `library-ui/mobile/lib/features/admin/presentation/admin_controller.dart`
- Create: `library-ui/mobile/lib/features/admin/presentation/admin_shell.dart`
- Create: `library-ui/mobile/lib/features/admin/presentation/admin_dashboard_screen.dart`
- Create: `library-ui/mobile/lib/features/admin/presentation/admin_members_screen.dart`
- Create: `library-ui/mobile/lib/features/admin/presentation/admin_settings_screen.dart`
- Test: `library-ui/mobile/test/features/admin/admin_dashboard_screen_test.dart`
- Test: `library-ui/mobile/test/features/admin/admin_shell_test.dart`

**Interfaces:**
- Consumes: books, `/api/admin/members`, and
  `/api/admin/fine-policies`.
- Produces: role-protected responsive admin navigation and dashboard screens.

- [ ] Write tests for sidebar/bottom navigation breakpoints, real-response
  metrics, member rows, and fine policy states.
- [ ] Run tests and confirm the expected failures.
- [ ] Implement KPI tiles, borrowing visual, category distribution, recent
  catalog, members, quick actions, system health, and settings.
- [ ] Run focused and full tests until green.

### Task 6: Gateway CORS and End-to-End Verification

**Files:**
- Modify: `library-api/api-gateway/src/main/resources/application.yml`
- Modify: `library-ui/mobile/README.md`

**Interfaces:**
- Allows origin `http://localhost:50831`.
- Documents the exact Docker and Flutter launch commands.

- [ ] Add the fixed Flutter Web origin to Gateway CORS.
- [ ] Run `docker compose config` from `library-api`.
- [ ] Run `flutter test` and confirm all tests pass.
- [ ] Run `flutter analyze` and resolve all diagnostics.
- [ ] Run `flutter build web --dart-define=API_BASE_URL=http://localhost:8080`.
- [ ] Launch Chrome on port `50831` and inspect desktop and phone-sized
  screenshots for clipping, overlap, blank regions, and broken controls.

### Task 7: Synchronize Flutter With the React Visual Source

**Files:**
- Modify: `library-api/api-gateway/src/main/resources/application.yml`
- Modify: `library-ui/mobile/lib/core/theme/app_theme.dart`
- Modify: `library-ui/mobile/lib/features/auth/presentation/login_screen.dart`
- Modify: `library-ui/mobile/lib/features/member/presentation/member_shell.dart`
- Modify: `library-ui/mobile/lib/features/member/presentation/member_home_screen.dart`
- Modify: `library-ui/mobile/lib/features/admin/presentation/admin_shell.dart`
- Modify: `library-ui/mobile/lib/features/admin/presentation/admin_dashboard_screen.dart`
- Modify: `library-ui/mobile/test/responsive_screens_test.dart`
- Create: `library-ui/mobile/test/web_visual_parity_test.dart`

**Interfaces:**
- Consumes: visual tokens and section hierarchy from `library-ui/web/src`.
- Produces: mobile-adapted Login, Member Home, and Admin Dashboard screens with
  the same visual identity and content hierarchy as React.

- [ ] Add tests for the React section names, mobile/desktop overflow, theme
  colors, and admin dashboard modules.
- [ ] Run focused tests and observe failures against the current blue Flutter
  theme and incomplete section hierarchy.
- [ ] Replace Gateway fixed-port CORS entries with localhost and loopback origin
  patterns.
- [ ] Port the React theme, Login composition, Member Home sections, and Admin
  Dashboard modules to responsive Flutter widgets.
- [ ] Run focused tests, all Flutter tests, analyzer, web build, Docker config,
  API health, login preflight from a random port, and fixed-port runtime checks.
