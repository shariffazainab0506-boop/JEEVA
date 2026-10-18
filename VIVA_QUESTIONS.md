# JEEVA: Comprehensive Viva Voce Questions & Answers
> **25+ Technical & Conceptual Questions for College Examination & Project Defense**

---

### Q1. What is JEEVA and what problem does it solve?
**Answer:**  
JEEVA is an accessible, privacy-first Blood Donor and Emergency Blood Availability Coordination Portal (Tagline: *"Every Drop. Every Life."*). Unlike informal WhatsApp groups or social media posts that broadcast citizens' private phone numbers and medical details to the public, JEEVA provides a structured, secure platform. It connects voluntary donors, emergency blood seekers, and participating blood banks while strictly safeguarding donor personal identifiable information (PII).

---

### Q2. Why is there a prominent disclaimer that "No hospital is currently affiliated"?
**Answer:**  
In healthcare software, displaying fabricated hospital participation or artificial stock units is hazardous—it could lead an emergency patient attendant to visit a hospital that does not actually have blood. JEEVA adheres to strict medical data integrity: we never invent fake donor records or fake hospital inventory. Empty states are displayed honestly until an institution completes verified onboarding.

---

### Q3. Explain the 4 Availability Tiers in JEEVA. Why are they not interchangeable?
**Answer:**  
1. **Tier 1 - Registered Donor:** A voluntary citizen registered in the JEEVA database with self-reported details.
2. **Tier 2 - Consented Donor:** A registered donor who explicitly granted consent to be listed anonymously and receive brokered emergency alerts.
3. **Tier 3 - Medically Assessed Donor:** A donor who has been physically examined at clinical donation time (hemoglobin, vitals, vein health) by a doctor.
4. **Tier 4 - Verified Blood Units:** Tested, separated blood component units (PRBC, FFP, Platelets) physically present in a licensed blood bank refrigerator.

*Conflating a registered voluntary donor with verified shelf stock is medically inaccurate and dangerous, which is why JEEVA rigorously distinguishes them.*

---

### Q4. What technology stack was chosen and why?
**Answer:**  
- **Frontend:** React 18 + TypeScript + Vite. Provides component-driven architecture, fast development HMR, and compile-time type safety.
- **Styling:** Tailwind CSS. Enables clean, maintainable, accessible healthcare styling with deep red accents (`#9f1239`) and responsive design.
- **Database:** Supabase PostgreSQL. Supports robust relational modeling, ACID transactions, check constraints, and Row Level Security (RLS).
- **Backend/API:** Supabase Edge Functions (Deno). Provides serverless execution for sensitive tasks like brokered contact dispatch and admin verification.
- **Validation:** Zod. Provides runtime schema validation at form and API boundaries.
- **Testing:** Vitest and React Testing Library for fast automated testing.

---

### Q5. What is Row Level Security (RLS) in PostgreSQL and how is it used here?
**Answer:**  
Row Level Security is a PostgreSQL engine-level security feature where database queries automatically evaluate access conditions per row based on the executing user (`auth.uid()`).  
Even if a compromised frontend client sends `SELECT * FROM donors`, PostgreSQL will only return rows where `user_id = auth.uid()`. Unauthenticated public users receive zero rows from the raw `donors` table.

---

### Q6. How does JEEVA guarantee that donor phone numbers and real names are never exposed in the public directory?
**Answer:**  
The public directory queries an explicit, secure database view (`donor_directory_public`), not the underlying `donors` table.  
The view's `SELECT` statement explicitly specifies only: `anonymous_donor_id`, `blood_group`, `state`, `district`, `city`, coarse donation interval, and public status. Columns like `full_name`, `phone`, `email`, `dob`, `weight_kg`, and `health_disclosures` simply do not exist on the view.

---

### Q7. How does the "Brokered Contact Pathway" work?
**Answer:**  
If a patient attendant or coordinator needs blood from an anonymous donor (`JEV-D-XXXXXX`):
1. The requester submits their verified name, hospital, phone number, and urgency level via the Brokered Contact modal.
2. The request is processed by the `contact-donor` Edge Function.
3. The server looks up the donor's contact details internally and dispatches an emergency notification to the donor.
4. The requester never sees the donor's contact information. The donor chooses whether to respond, preserving privacy.

---

### Q8. Why does the donor registration form require a minimum weight of 45 kg?
**Answer:**  
According to clinical blood transfusion guidelines (WHO and National Blood Transfusion Council), a standard whole blood donation withdraws 350ml to 450ml of blood. Collecting this volume from an individual weighing under 45 kg creates a significant risk of hypovolemia, fainting, or cardiac strain.

---

### Q9. Can the registration form determine if a person is medically fit to donate?
**Answer:**  
No. Software forms cannot assess clinical eligibility. The form clearly states that final donor suitability (hemoglobin level, blood pressure, deferral criteria) can only be evaluated in person by qualified medical staff at an accredited blood bank.

---

### Q10. What is the difference between compile-time validation (TypeScript) and runtime validation (Zod)?
**Answer:**  
TypeScript types only exist during compilation and are stripped away in the production JavaScript bundle. If a malicious user bypasses the UI and posts invalid JSON directly to an endpoint, TypeScript cannot stop it.  
**Zod** executes at runtime in the browser or on the server, validating every data payload against schemas and throwing clear error messages.

---

### Q11. How is the initial Platform Administrator created? Are there default passwords?
**Answer:**  
There are **zero hardcoded passwords or default credentials**. To set up the first administrator:
1. The project owner registers normally through the application.
2. In the Supabase SQL editor (accessible only with master database credentials), the owner runs:
   ```sql
   SELECT public.promote_user_to_admin('owner@domain.com');
   ```
3. This procedure promotes the user to `admin` and logs an entry in `audit_logs`.

---

### Q12. Can a user elevate themselves to an Administrator or Hospital Staff role via public signup?
**Answer:**  
No. The `profiles` table has a `CHECK` constraint on role, and the insert trigger / RLS policies restrict newly created user profiles to `role = 'visitor'` or `'donor'`. Administrative roles require manual database elevation.

---

### Q13. How does JEEVA support donor rights under data protection laws (GDPR / DPDP Act)?
**Answer:**  
- **Informed Consent:** Consents for data processing, directory listing, and emergency contact are separate and explicit.
- **1-Click Consent Withdrawal:** Donors can withdraw their directory listing or contact consent instantly from their Donor Dashboard.
- **Right to Erasure:** Donors can initiate account and health disclosure deletion requests directly from their dashboard.
- **Audit Records:** Every consent grant and withdrawal is logged in `consent_records`.

---

### Q14. What are the private health disclosures in JEEVA and why are they stored separately?
**Answer:**  
They include optional questions about chronic illness, recent infections, surgeries, and medications. They are stored in a dedicated `donor_health_disclosures` table with the strictest RLS policy: accessible only to the donor themselves and verified compliance officers.

---

### Q15. What is a "stale inventory warning"?
**Answer:**  
In blood banking, component inventory changes rapidly. If a blood bank has not re-verified its stock within 24 hours, the system flags the inventory entry as **"Stale (>24h)"** to prevent clinical teams from relying on outdated records.

---

### Q16. How does JEEVA handle low stock?
**Answer:**  
Each inventory item has a configurable `low_stock_threshold` (default 5 units). When verified units fall at or below this threshold, the UI highlights the item with an amber alert tag.

---

### Q17. Why does JEEVA avoid fake statistics and seed records?
**Answer:**  
Fabricating fake donor numbers (e.g. "5,000 Donors Registered!") or artificial blood units creates false hope and violates healthcare software ethics. JEEVA uses honest empty states when no records exist.

---

### Q18. How is the frontend prepared for hosting?
**Answer:**  
Running `npm run build` compiles TypeScript and bundles the static single-page application into the `dist/` directory. This static bundle can be deployed to Cloudflare Pages, Vercel, or AWS S3/CloudFront with zero Node.js server dependencies.

---

### Q19. What automated tests were implemented?
**Answer:**  
25 automated tests across 4 test suites:
- `registration.test.ts`: Age calculation, weight checks, blood groups, required consents, valid/invalid inputs.
- `privacy-and-roles.test.ts`: PII exclusion from public views, RBAC boundary rules.
- `inventory-and-status.test.ts`: Stale-stock detection, low-stock thresholds, tier separation.
- `components.test.tsx`: Render tests for DisclaimerBanner, EmptyState, Navbar.

---

### Q20. What is the Data Collection Safeguard flag (`VITE_ENABLE_REAL_DATA_COLLECTION`)?
**Answer:**  
It is an environment variable safeguard. When set to `false`, the portal runs in safe staging/demo mode, processing form validation and simulating anonymous IDs without storing real citizens' personal data until legal and compliance audits are approved.
