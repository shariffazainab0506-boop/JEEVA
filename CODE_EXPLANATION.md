# JEEVA: Code Architecture & Beginner-Friendly Explanation Guide
> **Prepared for Academic Evaluation & Project Viva Defense**

---

## 1. High-Level System Architecture

JEEVA is built on a **3-Tier Full-Stack Architecture**:

```
 ┌────────────────────────────────────────────────────────────┐
 │ 1. PRESENTATION TIER (Frontend SPA)                        │
 │ React 18, TypeScript, Tailwind CSS, Vite                   │
 │ Handles routing, forms, client validation, empty states    │
 └────────────────────────────┬───────────────────────────────┘
                              │
               HTTPS / REST   │   Supabase SDK & Edge Functions
                              ▼
 ┌────────────────────────────────────────────────────────────┐
 │ 2. APPLICATION & LOGIC TIER (Serverless Edge Backend)      │
 │ Supabase Edge Functions (Deno TypeScript)                  │
 │ Server-side schema validation, brokered contact relay,     │
 │ administrative verification, token verification            │
 └────────────────────────────┬───────────────────────────────┘
                              │
                 PostgreSQL   │   Row Level Security (RLS)
                              ▼
 ┌────────────────────────────────────────────────────────────┐
 │ 3. DATA TIER (PostgreSQL Database)                         │
 │ Relational tables, Foreign Keys, Triggers, Check           │
 │ Constraints, Safe Public Views, Immutable Audit Logs       │
 └────────────────────────────────────────────────────────────┘
```

---

## 2. Key Directories & What They Do

| Directory | Purpose |
|---|---|
| `src/types/` | Defines shared TypeScript interfaces (`DonorRecord`, `BloodBank`, `BloodRequest`, `PublicDonorDirectoryItem`). Ensures compile-time type safety across the entire application. |
| `src/lib/schemas.ts` | Contains runtime validation schemas using **Zod**. Every form input (registration, requests, brokered contact) is validated before hitting database queries. |
| `src/lib/supabase.ts` | Supabase API client layer. Executes database queries and contains safe demonstration fallbacks when external database credentials are in preview mode. |
| `src/context/AuthContext.tsx` | Global React Context managing Supabase authentication, session persistence, role-based authorization (`visitor`, `donor`, `hospital_staff`, `admin`), and an evaluation mode role switcher. |
| `src/components/layout/` | Structural UI components: `Navbar.tsx` (top navigation with role switcher), `Footer.tsx` (emergency hotlines and compliance links), `DisclaimerBanner.tsx` (mandatory healthcare notice). |
| `src/components/common/` | Reusable UI atoms: `EmptyState.tsx` (honest empty states), `LoadingSpinner.tsx`, `BrokeredContactModal.tsx` (zero-PII contact dispatch). |
| `src/pages/` | All application views: Home, Donor Directory, Registration, Availability, Requests, Dashboard, Admin, Login. |
| `supabase/migrations/` | Versioned SQL scripts creating tables, constraints, RLS policies, safe public views, and stored procedures. |
| `supabase/functions/` | Deno-based Supabase Edge Functions for sensitive operations (`register-donor`, `contact-donor`, `hospital-verify`). |

---

## 3. Important Functions & Code Breakdown

### A. Donor Registration Form Validation (`src/lib/schemas.ts`)
```typescript
export const donorRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  dob: z.string().refine((val) => {
    // Calculates exact age: must be between 18 and 65
    const date = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - date.getFullYear();
    // ... month/day adjustment
    return age >= 18 && age <= 65;
  }, 'Donors must be between 18 and 65 years of age'),
  weightKg: z.number().min(45, 'Weight must be at least 45 kg for whole blood safety assessment'),
  // ...
  consentDataProcessing: z.boolean().refine(val => val === true, 'Consent is required'),
});
```
- **Why weight >= 45 kg?** Clinical standard: withdrawing 350ml of whole blood from an individual weighing under 45 kg can trigger hypovolemic fainting or adverse hemodynamic reactions.
- **Why DOB validation?** In India and according to WHO guidelines, voluntary blood donors must be legal adults (18+) and generally under 65 for donor cardiovascular safety.

### B. Safe Public Donor Directory Transformation (`src/lib/supabase.ts`)
```typescript
export async function getPublicDonorDirectory(params) {
  // Queries the database VIEW, NOT the raw table!
  let query = supabase
    .from('donor_directory_public')
    .select('*', { count: 'exact' });
  // ...
}
```
- **Inputs:** `bloodGroup`, `state`, `district`, `page`, `pageSize`.
- **Output:** Array of `PublicDonorDirectoryItem` (contains ONLY `anonymous_donor_id`, `blood_group`, coarse location, coarse interval, and public status).
- **Security:** Even if an attacker attempts `SELECT phone, full_name FROM donor_directory_public`, PostgreSQL rejects the query with an error because those columns do not exist on the view.

### C. Brokered Contact Relay (`supabase/functions/contact-donor/index.ts`)
- **Problem:** How can a person in critical need contact a voluntary donor without the platform leaking the donor's personal phone number or email?
- **Solution:**
  1. Requester enters their own verified name, hospital, phone number, and patient urgency.
  2. Requester specifies only the donor's `anonymous_donor_id` (e.g. `JEV-D-7K4M92`).
  3. The Edge Function verifies that the donor granted `consent_contact = true`.
  4. The Edge Function dispatches an internal SMS or email to the donor containing the hospital and requester's contact details.
  5. The voluntary donor decides whether to call back or visit the hospital. The donor's private identity is never disclosed to the requester.

### D. Data Collection Safeguard Flag (`src/lib/supabase.ts`)
```typescript
export const isRealDataCollectionEnabled = 
  import.meta.env.VITE_ENABLE_REAL_DATA_COLLECTION === 'true';
```
- **Purpose:** Prevents accidental storage of real citizens' medical disclosures or phone numbers on staging, demo, or uncertified environments.
- When set to `false`, the registration form undergoes full client validation and displays the generated anonymous ID in preview mode without committing PII to live storage.

---

## 4. Multi-Role Authorization & Evaluation Helper (`src/context/AuthContext.tsx`)

To make college demonstrations and viva testing simple without needing four separate email accounts:
- The top navigation bar includes an **Evaluation Role Switcher**:
  - `Visitor`: Experience the public directory, service limitations, and public requests.
  - `Donor`: Access the private dashboard, toggle consents, test erasure request.
  - `Staff`: Access the hospital inventory ledger and view onboarding documentation.
  - `Admin`: Access platform oversight, audit logs, and secure elevation instructions.

In production, role elevation is strictly guarded by PostgreSQL RLS and the `promote_user_to_admin` stored procedure.
