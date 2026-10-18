# JEEVA: Blood Donor & Emergency Blood Availability Portal
> **"Every Drop. Every Life."**

JEEVA is an accessible, privacy-first web platform engineered to connect voluntary blood donors, people searching for compatible blood, and participating hospitals/blood banks. The platform is neutral and is not owned or operated by any single hospital.

---

## ⚠️ Important Current Status & Medical Boundaries

- **No Hospital Affiliation Currently:** No hospital or commercial blood bank is currently affiliated with JEEVA.
- **No Fabricated Stock:** In strict accordance with healthcare integrity principles, live blood inventory is never fabricated or displayed as active unless officially verified with a timestamp by an authorized medical officer. Empty states are intentionally preserved.
- **Secure Data Recipient:** Voluntary donor registrations are stored securely in the configured JEEVA Supabase database. Registrations are **never** described as or transmitted to an unverified hospital.
- **Not an Emergency Medical Dispatch Service:** JEEVA is an auxiliary community directory. For acute trauma or life-threatening hemorrhage, call **112** or **108** immediately.
- **Clinical Assessment Integrity:** Donor registration forms do not determine physical eligibility. Clinical suitability (hemoglobin, vitals, vein health, deferral history) must be assessed exclusively by qualified medical professionals at donation time.

---

## 🏛️ System Architecture & Availability Tiers

JEEVA strictly separates and never conflates the following four clinical concepts:

```
┌────────────────────────────────────────────────────────┐
│ Tier 1: Registered Voluntary Donor                     │
│ Self-reported demographic record stored in JEEVA DB.   │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ Tier 2: Consented Voluntary Donor                      │
│ Explicitly granted consent for anonymous directory &   │
│ emergency brokered contact pathway.                    │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ Tier 3: Medically Assessed Donor                       │
│ Clinically screened at donation time by doctor.        │
└──────────────────────────┬─────────────────────────────┘
                           ▼
┌────────────────────────────────────────────────────────┐
│ Tier 4: Verified Available Blood Units                 │
│ Processed components (PRBC, FFP, Platelets) in blood   │
│ bank storage with verified authorized timestamps.      │
└────────────────────────────────────────────────────────┘
```

---

## 💻 Technology Stack

| Layer | Technology | Rationale & Configuration |
|---|---|---|
| **Frontend** | React 18 + TypeScript | Component-based, strictly typed, predictable state |
| **Build Tool** | Vite 5 | Fast HMR, optimized production bundling |
| **Styling** | Tailwind CSS v3 | Clean white background, deep crimson accents (`#9f1239`), accessible focus outlines |
| **Routing** | React Router v6 | Client-side routing with clean layout wrappers |
| **Validation** | Zod | Runtime schema validation matching clinical rules |
| **Icons** | Lucide React | Professional healthcare icons |
| **Database** | Supabase PostgreSQL | Relational integrity, constraints, triggers, and Row Level Security |
| **Auth** | Supabase Auth | Secure session handling; no passwords stored in application tables |
| **Backend Functions** | Supabase Edge Functions (Deno) | Sensitive brokered contact, registration processing, and admin verification |
| **Testing** | Vitest + React Testing Library | Fast unit and integration tests |
| **Hosting Target** | Cloudflare Pages / Vercel | Static frontend edge deployment |

---

## 📁 Repository Structure

```
JEEVA/
├── index.html                    # Main HTML5 entrypoint with Inter font
├── package.json                  # Dependencies, scripts, and engine specifications
├── tsconfig.json                 # TypeScript compiler configuration with path aliases
├── tsconfig.node.json            # Vite node config
├── vite.config.ts                # Bundler and Vitest configuration
├── tailwind.config.js            # Design tokens & deep red palette
├── postcss.config.js             # PostCSS with Tailwind & Autoprefixer
├── .env.example                  # Template environment variables (placeholders only)
├── .env                          # Local development environment configuration
│
├── src/
│   ├── main.tsx                  # React DOM root mounting
│   ├── App.tsx                   # Routes and global layout wrapper
│   ├── index.css                 # Global Tailwind and accessibility focus styles
│   ├── vite-env.d.ts             # Vite client types & environment interface
│   │
│   ├── types/
│   │   └── index.ts              # Domain TypeScript types (Donor, BloodBank, Request, etc.)
│   │
│   ├── lib/
│   │   ├── schemas.ts            # Zod validation schemas for forms & endpoints
│   │   └── supabase.ts           # Supabase client, queries, and fallback service
│   │
│   ├── context/
│   │   └── AuthContext.tsx       # Auth provider with multi-role switcher for evaluation
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx        # Navigation header with evaluation role switcher
│   │   │   ├── Footer.tsx        # Footer with emergency helplines and legal notices
│   │   │   └── DisclaimerBanner.tsx # Non-affiliation healthcare disclaimer banner
│   │   └── common/
│   │       ├── EmptyState.tsx    # Honest empty state component
│   │       ├── LoadingSpinner.tsx# Accessible loading indicator
│   │       └── BrokeredContactModal.tsx # Zero-PII donor contact broker modal
│   │
│   ├── pages/
│   │   ├── HomePage.tsx          # Hero, 4-tier education, limitations, quick actions
│   │   ├── DonorDirectoryPage.tsx# Public anonymous allowlist directory
│   │   ├── RegisterDonorPage.tsx # Validated donor onboarding with informed consents
│   │   ├── BloodAvailabilityPage.tsx # Hospital stock ledger (honest empty state)
│   │   ├── BloodRequestsPage.tsx # Emergency blood request board & modal
│   │   ├── PrivacyPolicyPage.tsx # GDPR/DPDP rights, consent withdrawal, medical boundaries
│   │   ├── DonorDashboardPage.tsx# 1-click consent management & erasure request
│   │   ├── HospitalDashboardPage.tsx # Scoped staff console & onboarding documentation
│   │   ├── AdminDashboardPage.tsx# Secure admin bootstrap guide & audit logs
│   │   ├── LoginPage.tsx         # Sign in with evaluation shortcuts
│   │   └── SignUpPage.tsx        # User registration with privilege escalation protection
│   │
│   └── test/
│       ├── setup.ts              # Testing library setup
│       ├── registration.test.ts  # Zod schema & clinical boundary tests
│       ├── privacy-and-roles.test.ts # PII strip verification & RBAC tests
│       ├── inventory-and-status.test.ts # Stale warnings & tier separation tests
│       └── components.test.tsx   # React rendering tests
│
├── supabase/
│   ├── migrations/
│   │   ├── 20261018000001_initial_schema.sql      # Core tables, constraints & triggers
│   │   ├── 20261018000002_rls_and_security.sql    # RLS policies & safe public view
│   │   └── 20261018000003_secure_rpc_and_admin.sql# Stored procedures & admin elevation
│   └── functions/
│       ├── register-donor/index.ts                # Validated registration Edge Function
│       ├── contact-donor/index.ts                 # Brokered contact dispatch
│       └── hospital-verify/index.ts               # Administrative hospital approval
│
├── README.md                     # Architecture, installation, and deployment
├── CODE_EXPLANATION.md           # Beginner-friendly code walkthrough for viva
├── DATABASE_GUIDE.md             # Schema, foreign keys, triggers, and RLS documentation
├── API_GUIDE.md                  # Edge Functions & service methods guide
├── VIVA_QUESTIONS.md             # 25+ academic viva questions with answers
└── DEVELOPMENT_LOG.md            # Verified execution logs, tests, and next actions
```

---

## 🔒 Security Architecture: Zero-PII Public Allowlist

Public users query only the `donor_directory_public` database view, created with strict column selection:

```sql
CREATE OR REPLACE VIEW public.donor_directory_public AS
SELECT 
    d.anonymous_donor_id,
    d.blood_group,
    d.state,
    d.district,
    d.city,
    CASE ... END AS broad_donation_interval,
    'Registered donor; eligibility and current availability not verified'::TEXT AS public_status,
    d.created_at
FROM public.donors d
WHERE d.consent_public_directory = TRUE 
  AND d.consent_data_processing = TRUE;
```

**Never Exposed Publicly:**
- Names, phone numbers, email addresses
- Date of birth or exact age
- Exact donation dates
- Weight in kilograms
- Health disclosures, chronic illnesses, medications
- Internal database UUIDs, auth IDs, or passwords

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18.0.0 or higher; tested on v24.22.0)
- npm (tested on v11.19.1)
- Git

### 1. Clone & Install Dependencies
```powershell
git clone <repository-url>
cd JEEVA
npm install
# Note: On Windows PowerShell if script execution is restricted, run:
npm.cmd install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```powershell
cp .env.example .env
```
Default `.env` contains safe demonstration placeholders. When connecting a live Supabase project, populate:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ENABLE_REAL_DATA_COLLECTION=false  # Toggle true only after security verification
```

### 3. Run Automated Tests
```powershell
npm.cmd test
```
All 25 unit and component tests run via Vitest.

### 4. Start Development Server
```powershell
npm.cmd run dev
```
Open your browser at `http://localhost:5173`.

### 5. Build for Production
```powershell
npm.cmd run build
```
Generates an optimized static bundle in `dist/`.

---

## 🗄️ Database Setup Instructions

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in the Supabase Dashboard.
3. Run the migrations in sequential order:
   - `supabase/migrations/20261018000001_initial_schema.sql`
   - `supabase/migrations/20261018000002_rls_and_security.sql`
   - `supabase/migrations/20261018000003_secure_rpc_and_admin.sql`
4. Verify that Row Level Security (RLS) is enabled on all tables in **Authentication > Policies**.

---

## 🛡️ Secure Initial-Admin Setup (No Hardcoded Credentials)

1. Register an account via the JEEVA signup interface (`/signup`).
2. In the Supabase SQL Editor, run the elevation procedure:
   ```sql
   SELECT public.promote_user_to_admin('your-registered-email@example.com');
   ```
3. Your account is elevated to `admin` and logged in the immutable `audit_logs` table.

---

## 📋 Production Deployment Checklist

- [ ] Configure custom domain with HTTPS enforcement.
- [ ] Set `VITE_ENABLE_REAL_DATA_COLLECTION=true` in Cloudflare Pages / Vercel environment variables.
- [ ] Connect production Supabase URL and Anon Key.
- [ ] Confirm RLS is enabled on all 10 database tables.
- [ ] Test the public directory view to ensure zero PII leakage.
- [ ] Confirm that public self-registration cannot grant `hospital_staff` or `admin` roles.
- [ ] Configure SMS/Email notification gateway credentials in Supabase Edge Function secrets.

---

## 🏥 Hospital Onboarding Checklist (Future Phases)

1. **Licensing Verification:** Receive and verify the institution's Form 28-C / State Blood Transfusion Council license.
2. **Entity Record:** Register institution in `blood_banks` table with verification status `verified`.
3. **Staff Assignment:** Link verified medical officers and coordinators in `staff_memberships`.
4. **Staff Training:** Ensure staff understand inventory freshness rules (>24h stale warnings) and audit logging.
5. **Zero Donor Scraping Policy:** Reiterate that bulk export of donor records is strictly blocked by backend RLS.
