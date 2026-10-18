# JEEVA: Comprehensive Database & Security Guide
> **Database: Supabase PostgreSQL with Strict Row Level Security (RLS)**

---

## 1. Entity-Relationship (ER) Architecture

```mermaid
erDiagram
    auth_users ||--|| profiles : "has profile"
    auth_users ||--o{ donors : "registers as"
    auth_users ||--o{ staff_memberships : "assigned to"
    blood_banks ||--o{ staff_memberships : "employs"
    blood_banks ||--o{ blood_inventory : "maintains"
    donors ||--|| donor_health_disclosures : "discloses (private)"
    donors ||--o{ consent_records : "logs consent"
    blood_requests ||--o{ request_status_history : "tracks transitions"
    auth_users ||--o{ audit_logs : "triggers event"
```

---

## 2. Table Specifications & Data Dictionary

### Table 1: `public.profiles`
Links Supabase authenticated users (`auth.users`) to application-level roles and contact details.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY`, `REFERENCES auth.users(id) ON DELETE CASCADE` | User identity identifier |
| `email` | `TEXT` | Nullable | Primary account email |
| `full_name` | `TEXT` | Nullable | Legal full name |
| `phone` | `TEXT` | Nullable | Contact number |
| `role` | `TEXT` | `CHECK (role IN ('visitor', 'donor', 'hospital_staff', 'admin'))` | Role tier |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT now()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | Auto-updated via trigger | Modification timestamp |

---

### Table 2: `public.donors`
Contains private voluntary donor registration information. **Never directly queried by public callers.**

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Internal surrogate key |
| `user_id` | `UUID` | `REFERENCES auth.users(id) ON DELETE SET NULL` | Linked auth account (optional) |
| `anonymous_donor_id` | `TEXT` | `UNIQUE NOT NULL` | Public identifier (e.g. `JEV-D-7K4M92`) |
| `full_name` | `TEXT` | `NOT NULL` | Private full name |
| `dob` | `DATE` | `NOT NULL` | Date of birth |
| `weight_kg` | `NUMERIC(5,1)` | `CHECK (weight_kg >= 30 AND weight_kg <= 250)` | Weight in kilograms |
| `blood_group` | `TEXT` | `CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'))` | Self-reported blood group |
| `phone` | `TEXT` | `NOT NULL` | Private contact number |
| `email` | `TEXT` | Nullable | Private email |
| `state` | `TEXT` | `NOT NULL` | State |
| `district` | `TEXT` | `NOT NULL` | District |
| `city` | `TEXT` | `NOT NULL` | City or locality |
| `pincode` | `TEXT` | Nullable | Postal code |
| `donation_history_status` | `TEXT` | `CHECK (status IN ('never', 'known_date', 'unknown'))` | History status |
| `last_donation_date` | `DATE` | Nullable | Date of last donation |
| `consent_data_processing` | `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Mandatory processing consent |
| `consent_public_directory` | `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Consent for anonymous listing |
| `consent_contact` | `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Consent for emergency contact relay |
| `verification_status` | `TEXT` | `DEFAULT 'unverified'` | Clinical screening status |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT now()` | Registration timestamp |

---

### Table 3: `public.donor_health_disclosures`
Separated, isolated clinical health declarations. Highest sensitivity tier.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Internal key |
| `donor_id` | `UUID` | `REFERENCES donors(id) ON DELETE CASCADE UNIQUE NOT NULL` | 1:1 donor link |
| `has_chronic_illness` | `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Cardiac, diabetes, etc. |
| `has_recent_infection` | `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Fever or infection within 14d |
| `recent_surgery_or_tattoo`| `BOOLEAN` | `DEFAULT FALSE NOT NULL` | Procedure within 6 months |
| `current_medications` | `TEXT` | Nullable | Active medications |
| `additional_notes` | `TEXT` | Nullable | Confidential donor note |

---

### Table 4: `public.consent_records`
Immutable history of consent granting, versions, and withdrawals.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Record key |
| `donor_id` | `UUID` | `REFERENCES donors(id) ON DELETE CASCADE NOT NULL` | Donor reference |
| `consent_type` | `TEXT` | `CHECK (consent_type IN ('data_processing', 'public_directory_listing', 'emergency_contact'))` | Purpose |
| `version` | `TEXT` | `DEFAULT 'v1.0'` | Policy version consented to |
| `granted` | `BOOLEAN` | `NOT NULL` | Status |
| `withdrawn_at` | `TIMESTAMPTZ` | Nullable | Timestamp if consent withdrawn |
| `user_agent` | `TEXT` | Nullable | Browser client info |
| `recorded_at` | `TIMESTAMPTZ` | `DEFAULT now()` | Audit timestamp |

---

### Table 5: `public.blood_banks`
Accredited participating blood transfusion centers. **Initially empty in compliance with non-affiliation status.**

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Institution key |
| `name` | `TEXT` | `NOT NULL` | Hospital or blood bank name |
| `license_number` | `TEXT` | `UNIQUE NOT NULL` | State licensing authority ID |
| `state` | `TEXT` | `NOT NULL` | Operating state |
| `district` | `TEXT` | `NOT NULL` | Operating district |
| `city` | `TEXT` | `NOT NULL` | City |
| `address` | `TEXT` | `NOT NULL` | Physical address |
| `pincode` | `TEXT` | `NOT NULL` | Postal code |
| `contact_phone` | `TEXT` | `NOT NULL` | Landline/official contact |
| `emergency_phone` | `TEXT` | `NOT NULL` | 24/7 emergency dispatch line |
| `email` | `TEXT` | `NOT NULL` | Official email |
| `verification_status` | `TEXT` | `CHECK (verification_status IN ('pending', 'verified', 'suspended'))` | Approval status |
| `onboarded_at` | `TIMESTAMPTZ` | Nullable | Official approval date |

---

### Table 6: `public.blood_inventory`
Verified available component units at licensed blood banks.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Stock item key |
| `blood_bank_id` | `UUID` | `REFERENCES blood_banks(id) ON DELETE CASCADE` | Parent institution |
| `blood_group` | `TEXT` | `CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'))` | Blood group |
| `component` | `TEXT` | `CHECK (component IN ('Whole Blood', 'Packed Red Blood Cells (PRBC)', 'Fresh Frozen Plasma (FFP)', 'Platelet Concentrate (RDP)', 'Single Donor Platelet (SDP)', 'Cryoprecipitate'))` | Component |
| `units_available` | `INTEGER` | `CHECK (units_available >= 0)` | Verified units count |
| `low_stock_threshold`| `INTEGER` | `DEFAULT 5 CHECK (low_stock_threshold >= 0)` | Alert threshold |
| `last_verified_at` | `TIMESTAMPTZ` | `DEFAULT now() NOT NULL` | Last inspection time |
| `verified_by` | `UUID` | `REFERENCES auth.users(id)` | Authorized staff ID |

---

### Table 7: `public.blood_requests`
Clinical and emergency blood requests posted by coordinators or patient attendants.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Internal key |
| `request_number` | `TEXT` | `UNIQUE NOT NULL` | e.g. `REQ-20261018-8A39` |
| `hospital_name` | `TEXT` | `NOT NULL` | Facility name |
| `hospital_state` | `TEXT` | `NOT NULL` | State |
| `hospital_district` | `TEXT` | `NOT NULL` | District |
| `blood_group` | `TEXT` | `CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'))` | Group |
| `blood_component` | `TEXT` | `NOT NULL` | Component |
| `units_needed` | `INTEGER` | `CHECK (units_needed > 0 AND units_needed <= 100)` | Units count |
| `urgency` | `TEXT` | `CHECK (urgency IN ('routine', 'urgent', 'critical_emergency'))` | Urgency tier |
| `contact_person` | `TEXT` | `NOT NULL` | Coordinator name |
| `contact_phone` | `TEXT` | `NOT NULL` | Contact number |
| `status` | `TEXT` | `CHECK (status IN ('open', 'matched', 'in_progress', 'fulfilled', 'cancelled', 'expired'))` | State |
| `created_by` | `UUID` | `REFERENCES auth.users(id) ON DELETE SET NULL` | Creator user |

---

### Table 8: `public.audit_logs`
Tamper-evident audit trail of administrative, consent, and inventory changes.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Log key |
| `actor_id` | `UUID` | `REFERENCES auth.users(id) ON DELETE SET NULL` | User performing action |
| `actor_role` | `TEXT` | Nullable | Role of actor |
| `action` | `TEXT` | `NOT NULL` | Action code (e.g. `DONOR_REGISTRATION`) |
| `target_entity` | `TEXT` | `NOT NULL` | Affected table name |
| `target_id` | `TEXT` | `NOT NULL` | Affected record identifier |
| `details` | `JSONB` | Nullable | Structured event metadata |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT now() NOT NULL` | Event timestamp |

---

## 3. Row Level Security (RLS) Policy Matrix

| Table | `anon` (Public Visitor) | `authenticated` (Donor) | `hospital_staff` | `admin` |
|---|---|---|---|---|
| `profiles` | None | SELECT/UPDATE own | SELECT/UPDATE own | SELECT/UPDATE all |
| `donors` | **NO ACCESS** | SELECT/UPDATE own | Emergency dispatch lookup only | Full administrative SELECT |
| `donor_health_disclosures` | **NO ACCESS** | SELECT/UPDATE own | NO ACCESS (Medical officers only via RPC) | SELECT for audit |
| `consent_records` | None | SELECT/INSERT own | None | SELECT all |
| `blood_banks` | SELECT verified | SELECT verified | SELECT own institution | ALL |
| `blood_inventory` | SELECT verified | SELECT verified | INSERT/UPDATE for **own** institution | ALL |
| `blood_requests` | SELECT active | INSERT/SELECT own | SELECT/UPDATE status | ALL |
| `audit_logs` | None | None | None | SELECT all |
| `donor_directory_public` (View) | **SELECT permitted** | **SELECT permitted** | **SELECT permitted** | **SELECT permitted** |

---

## 4. Stored Procedures & Functions

### `public.promote_user_to_admin(target_email TEXT)`
- **Purpose:** Securely elevates an existing user to `admin` role without storing hardcoded default credentials in code or database seeds.
- **Security:** `SECURITY DEFINER`. Execution revoked from `PUBLIC`, `anon`, and `authenticated`. Callable only by the database superuser or service role.

### `public.withdraw_donor_consent(p_donor_id UUID, p_consent_type TEXT)`
- **Purpose:** Atomically sets donor consent flags to `FALSE`, logs a timestamped withdrawal entry in `consent_records`, and records an audit log entry.
- **Security:** Verifies `auth.uid() = user_id` before processing.
