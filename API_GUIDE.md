# JEEVA: API & Backend Services Guide
> **Edge Functions & Client Service Layer Documentation**

---

## 1. Supabase Edge Functions (Serverless Backend)

Edge Functions run on Deno at the edge and handle operations requiring server-side secrets (`SUPABASE_SERVICE_ROLE_KEY`), validation, and brokered notifications.

### Function 1: `register-donor`
- **Path:** `/functions/v1/register-donor`
- **Method:** `POST`
- **Headers:**
  - `Content-Type: application/json`
  - `apikey: <supabase-anon-key>`
  - `Authorization: Bearer <user-jwt>` (optional, if user is logged in)

#### Request Payload:
```json
{
  "fullName": "Rahul Sharma",
  "dob": "1995-06-15",
  "weightKg": 65,
  "bloodGroup": "B+",
  "phone": "+919876543210",
  "email": "rahul.sharma@example.com",
  "state": "Maharashtra",
  "district": "Pune",
  "city": "Pune",
  "pincode": "411001",
  "donationHistoryStatus": "never",
  "lastDonationDate": null,
  "healthDisclosures": {
    "hasChronicIllness": false,
    "hasRecentInfection": false,
    "recentSurgeryOrTattoo": false,
    "currentMedications": "",
    "additionalNotes": ""
  },
  "consents": {
    "dataProcessing": true,
    "publicDirectory": true,
    "contactConsent": true
  }
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "message": "Donor registration completed successfully.",
  "anonymousDonorId": "JEV-D-7K4M92",
  "publicDirectoryEnabled": true
}
```

#### Error Response (`400 Bad Request`):
```json
{
  "error": "Valid weight in kilograms (minimum 40 kg for whole blood safety assessment) is required."
}
```

---

### Function 2: `contact-donor`
- **Path:** `/functions/v1/contact-donor`
- **Method:** `POST`
- **Purpose:** Brokered notification pathway. Transmits an emergency dispatch notification to the voluntary donor **without revealing the donor's private phone number or email to the requester**.

#### Request Payload:
```json
{
  "anonymousDonorId": "JEV-D-7K4M92",
  "requesterName": "Dr. Rajesh Sharma",
  "requesterPhone": "+919876501234",
  "requesterHospital": "City General Hospital, Trauma ICU",
  "patientBloodGroupNeeded": "B+",
  "urgencyLevel": "critical_emergency",
  "message": "Immediate requirement for emergency orthopedic surgery"
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "message": "Emergency contact request successfully registered and routed to voluntary donor.",
  "anonymousDonorId": "JEV-D-7K4M92",
  "notificationGatewayStatus": "queued_in_system (SMS gateway unconfigured in development)"
}
```

---

### Function 3: `hospital-verify`
- **Path:** `/functions/v1/hospital-verify`
- **Method:** `POST`
- **Authorization:** Requires Platform Administrator JWT in `Authorization` header.
- **Purpose:** Approves, suspends, or revokes institution status after manual license review.

#### Request Payload:
```json
{
  "bloodBankId": "c9a05b38-2a1f-4cb1-8051-789012345678",
  "action": "approve",
  "verificationNotes": "State Blood Transfusion Council license Form 28-C verified valid until 2028."
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "message": "Hospital verification status updated to verified.",
  "bloodBank": {
    "id": "c9a05b38-2a1f-4cb1-8051-789012345678",
    "verification_status": "verified",
    "onboarded_at": "2026-10-18T12:00:00Z"
  }
}
```

---

## 2. Client Service Layer (`src/lib/supabase.ts`)

| Function | Parameters | Return Type | Description |
|---|---|---|---|
| `getPublicDonorDirectory()` | `{ bloodGroup?, state?, district?, page?, pageSize? }` | `Promise<{ data: PublicDonorDirectoryItem[], total: number }>` | Queries `donor_directory_public` view with pagination. |
| `registerDonor()` | `formData: DonorRegistrationFormData, userId?` | `Promise<{ success: boolean, anonymousDonorId: string, message: string }>` | Submits validated registration, writes consents and audit log. |
| `submitBrokeredContact()` | `data: BrokeredContactFormData` | `Promise<{ success: boolean, message: string }>` | Submits request to `contact-donor` Edge Function. |
| `getBloodBanks()` | `{ state?, district? }` | `Promise<BloodBank[]>` | Returns verified blood banks. Empty state if none affiliated. |
| `getBloodInventory()` | `{ bloodBankId?, bloodGroup? }` | `Promise<BloodInventoryItem[]>` | Retrieves verified stock with verification timestamps. |
| `getBloodRequests()` | `{ bloodGroup?, status?, limit? }` | `Promise<BloodRequest[]>` | Fetches public active blood requests. |
| `createBloodRequest()` | `formData: BloodRequestFormData, userId?` | `Promise<{ success: boolean, requestNumber: string }>` | Creates tracking request and assigns `REQ-YYYYMMDD-XXXX`. |
| `updateConsentSetting()` | `donorId: string, consentType, granted: boolean` | `Promise<boolean>` | 1-click consent toggle updating database and audit log. |
| `getAuditLogs()` | `limit?: number` | `Promise<AuditLogItem[]>` | Restricted audit trail query for administrators. |
