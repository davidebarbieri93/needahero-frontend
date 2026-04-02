# Need a Hero — Frontend Implementation

You are building the frontend for "Need a Hero", a freelancer marketplace web app. The API contract is at `docs/openapi.yaml` — consume it exactly.

## Project

- **Repo**: `needahero-frontend` (this repo)
- **Tech**: Angular 19+, TypeScript, Tailwind CSS 4, spartan/ui (shadcn for Angular), Keycloak, Stripe Elements
- **The backend is built separately** — use the OpenAPI contract as the source of truth for all API calls

## Architecture

### Angular 19+ Patterns (use everywhere)

- **Standalone components** only (no NgModule)
- **Signals**: `signal()`, `computed()`, `effect()` for all component state
- **New control flow**: `@if`, `@for`, `@switch` (no `*ngIf`, `*ngFor`)
- **`inject()` function** (not constructor injection)
- **Functional route guards**: `CanActivateFn` / `CanMatchFn`
- **Signal-based inputs/outputs**: `input()`, `output()`, `model()`

### UI Framework: Tailwind CSS 4 + spartan/ui

**spartan/ui** is the Angular equivalent of shadcn/ui:
- `@spartan-ng/brain` packages (headless, accessible primitives) installed via npm
- `helm` components (Tailwind-styled source copied into project) generated via CLI
- 30+ primitives: Dialog, Sheet, Menu, Tabs, Accordion, Table, Select, Toast, Card, etc.

**Additional libraries:**
- `lucide-angular` — icons
- `ngx-stripe` — Stripe Elements integration
- `ngxtension` — utility signals, `injectParams`, `injectQueryParams`
- `@angular/cdk` — overlay, virtual scrolling, a11y, breakpoints

**Color palette (CSS variables):**
```css
:root {
  --primary: 262 83% 58%;          /* heroic purple */
  --secondary: 174 62% 47%;        /* teal accent */
  --accent: 43 96% 56%;            /* gold / star ratings */
}
```

### Setup Commands

```bash
ng new needahero-frontend --style=scss --routing --ssr=false --standalone
cd needahero-frontend
npm install tailwindcss @tailwindcss/postcss postcss
npm install @spartan-ng/brain lucide-angular ngxtension ngx-stripe @angular/cdk
npm install -D tailwindcss-animate
npx @spartan-ng/cli init
```

### Folder Structure

```
src/app/
  core/
    auth/
      keycloak.config.ts         # provideKeycloak() configuration
      auth.guard.ts              # Functional route guard (createAuthGuard)
      auth.interceptor.ts        # HTTP Bearer token interceptor
      auth.service.ts            # Keycloak wrapper with signals (isAuthenticated, isHero, isCustomer, isAdmin)
    services/
      api.service.ts             # Base HTTP client (prefixes baseUrl)
      notification.service.ts    # Toast notifications
    interceptors/
      error.interceptor.ts       # Global HTTP error handler
    models/
      job.model.ts               # TypeScript interfaces matching OpenAPI schemas
      proposal.model.ts
      user.model.ts
      review.model.ts
      chat.model.ts
      payment.model.ts
      common.model.ts            # PagedResponse<T>, ErrorResponse, enums
  shared/
    components/
      star-rating/               # Reusable rating display/input
      avatar/                    # User avatar with fallback initials
      badge/                     # Status badges
      loading-spinner/
      empty-state/
      confirm-dialog/
      price-display/
    pipes/
      relative-time.pipe.ts      # "2 hours ago"
      truncate.pipe.ts
    layouts/
      main-layout/               # Header + footer + router-outlet (public pages)
      dashboard-layout/          # Sidebar nav + content area (authenticated pages)
  features/
    landing/                     # Public landing page
    jobs/
      job-list/                  # Search + filters + paginated grid
      job-detail/                # Single job view with proposals
      job-create/                # Multi-step wizard (category → details → requirements → review → publish)
      job-list.store.ts          # Signal-based store for job search state
    proposals/
      proposal-form/             # Submit proposal (slide-out sheet)
      proposal-list/             # Customer's received proposals view
    heroes/
      hero-profile/              # Public hero profile page
      hero-search/               # Browse/search heroes
    dashboard/
      customer-dashboard/        # My jobs, proposals received, payment summary
      hero-dashboard/            # Available jobs, my proposals, earnings
    chat/
      chat-list/                 # Conversations sidebar
      chat-window/               # Active conversation messages
    payments/
      escrow-payment/            # Stripe Elements payment form
      payment-release/           # Confirm & release escrow
      payment-history/           # Transaction log
    reviews/
      review-form/               # Leave a review (star rating + comment)
      review-list/               # Reviews on a hero profile
    admin/
      admin-dashboard/           # Platform metrics
      user-management/           # User table with filters
      job-moderation/            # Job moderation queue
      payment-oversight/         # Payment table
  app.component.ts
  app.config.ts                  # provideRouter, provideHttpClient, provideKeycloak, provideNgxStripe
  app.routes.ts                  # Top-level routes with lazy loading
```

### Routing (lazy-loaded)

```typescript
// app.routes.ts — structure
[
  { path: '', component: MainLayout, children: [
    { path: '', landing },           // public
    { path: 'jobs', jobRoutes },     // public list, auth for create
    { path: 'heroes', heroRoutes },  // public
  ]},
  { path: '', component: DashboardLayout, canActivate: [authGuard], children: [
    { path: 'dashboard', dashboardRoutes },
    { path: 'chat', chatRoutes },
    { path: 'payments', paymentRoutes },
  ]},
  { path: 'admin', adminRoutes, canActivate: [authGuard, roleGuard('ADMIN')] },
  { path: '**', redirectTo: '' },
]
```

### State Management: Signal-based Service Stores

No NgRx. Each feature has a store service:

```typescript
@Injectable({ providedIn: 'root' })
export class JobListStore {
  readonly jobs = signal<Job[]>([]);
  readonly filters = signal<JobFilters>(DEFAULT_FILTERS);
  readonly loading = signal(false);
  readonly pagination = signal<Pagination>({ page: 0, size: 20, total: 0 });
  readonly hasJobs = computed(() => this.jobs().length > 0);

  async loadJobs(): Promise<void> { /* HTTP call, update signals */ }
  updateFilters(filters: Partial<JobFilters>): void { /* update + reload */ }
}
```

### Auth: Keycloak (keycloak-angular v19+)

```typescript
// app.config.ts
provideKeycloak({
  config: { url: environment.keycloakUrl, realm: 'needahero', clientId: 'needahero-frontend' },
  initOptions: { onLoad: 'check-sso', silentCheckSsoRedirectUri: '...', checkLoginIframe: false },
  features: [withAutoRefreshToken({ sessionTimeout: 300000, onInactivityTimeout: 'logout' })],
})
```

- `check-sso`: don't force login on public pages
- Functional guard: `createAuthGuard()` from keycloak-angular
- Role guard factory: checks `keycloak.hasRealmRole()`
- HTTP interceptor: adds `Authorization: Bearer <token>` to API requests
- `AuthService` with signals: `isAuthenticated`, `userProfile`, `isHero`, `isCustomer`, `isAdmin`

### Key Pages

**Landing page:**
- Hero section (gradient, headline "Find Your Hero. Get It Done.", dual CTAs)
- How It Works (4 steps: Post, Match, Escrow, Deliver)
- Popular Categories grid
- Featured Heroes carousel
- Trust Signals (Secure Escrow, Verified Pros, Fair Commission)

**Job list:**
- Sidebar filters (category, location, budget range, remote, urgency) — slide-out Sheet on mobile
- Job cards grid (category icon, title, budget, location, proposal count)
- URL query params synced with filter state
- Sort by newest/budget/urgency

**Job creation wizard:**
- 5 steps: Category → Details → Requirements → Review → Publish
- `ReactiveFormsModule` with typed FormGroup
- Form state persisted to sessionStorage
- Progress indicator (stepper)

**Job detail:**
- Two-column: job info left, proposals right (stacked on mobile)
- Customer info card
- "Submit Proposal" CTA for heroes
- Proposal cards with hero avatar, price, rating

**Dashboards:**
- Customer: active jobs with status, pending proposals, payment summary
- Hero: matching jobs, my proposals, earnings overview
- Switch based on user role signal

**Chat:**
- Split pane: conversation list left, messages right (full-screen on mobile)
- REST polling for MVP (no WebSocket yet)
- Virtual scrolling for message list
- Unread badges

**Payment (Stripe Elements via ngx-stripe):**
- Job summary + price breakdown (amount, platform fee, hero amount)
- Stripe Payment Element (card, Apple Pay, Google Pay)
- Confirmation screen

**Reviews:**
- Star rating input (1-5)
- Text comment
- Read-only star display component

### Responsive Design (mobile-first)

- Bottom tab bar on mobile, side nav on desktop
- Filters: Sheet on mobile, sidebar on `lg:`
- Chat: full-screen on mobile, split-pane on desktop
- Tables: horizontal scroll or card layout on mobile
- Use `BreakpointObserver` from `@angular/cdk` wrapped in a signal-based `BreakpointService`

### Environment Config

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api/v1',
  keycloakUrl: 'http://localhost:9090',
  keycloakRealm: 'needahero',
  keycloakClientId: 'needahero-frontend',
  stripePublicKey: 'pk_test_...',
};
```

### TypeScript Models (from OpenAPI)

Generate TypeScript interfaces matching all schemas in `docs/openapi.yaml`. Place in `core/models/`. Key types:

```typescript
// common.model.ts
interface PagedResponse<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number; last: boolean; }
interface ErrorResponse { timestamp: string; status: number; error: string; message: string; path: string; }
enum UserRole { CUSTOMER = 'CUSTOMER', HERO = 'HERO', ADMIN = 'ADMIN' }
enum JobStatus { DRAFT = 'DRAFT', OPEN = 'OPEN', IN_PROGRESS = 'IN_PROGRESS', COMPLETED = 'COMPLETED', CANCELLED = 'CANCELLED', DISPUTED = 'DISPUTED' }
enum ProposalStatus { PENDING = 'PENDING', ACCEPTED = 'ACCEPTED', REJECTED = 'REJECTED', WITHDRAWN = 'WITHDRAWN' }
enum PaymentStatus { PENDING = 'PENDING', ESCROW_HELD = 'ESCROW_HELD', RELEASED = 'RELEASED', REFUNDED = 'REFUNDED', FAILED = 'FAILED' }
```

## Implementation Order

1. **Scaffold**: Angular CLI, Tailwind 4, spartan/ui, environment config
2. **Core**: ApiService, error interceptor, Keycloak config + guard + interceptor + AuthService
3. **Layouts**: MainLayout (header, responsive nav, footer), DashboardLayout (sidebar + content)
4. **Models**: All TypeScript interfaces from OpenAPI
5. **Landing page**: hero section, how-it-works, category grid, trust signals
6. **Jobs**: job-list (store, filters, cards, pagination), job-detail, job-create wizard
7. **Heroes**: hero-profile, hero-search
8. **Proposals**: proposal-form (sheet), proposal-list
9. **Dashboards**: customer-dashboard, hero-dashboard
10. **Chat**: chat-list, chat-window (REST polling)
11. **Payments**: escrow-payment (Stripe Elements), payment-release, payment-history
12. **Reviews**: review-form, review-list, star-rating component
13. **Admin**: admin-dashboard, user/job/payment management tables
14. **Polish**: mobile responsiveness, loading states, empty states, error handling

## API Contract

The complete API spec is at `docs/openapi.yaml`. All HTTP calls must match the contract exactly — endpoints, request bodies, query params, response shapes, and error format.
