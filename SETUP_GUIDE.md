# ONAM STRANGERS VIBE 2026 - Setup & Deployment Guide

This guide covers setting up the Google Sheet database, deploying the Google Apps Script backend Web App, configuring environment variables in Next.js, and running full end-to-end tests.

---

## 1. Google Sheet Setup

1. Open [Google Sheets](https://sheets.google.com) and create a **blank spreadsheet**.
2. Rename the spreadsheet to:
   ```
   Onam Strangers Vibe 2026
   ```
3. Rename the first tab/sheet to:
   ```
   Bookings
   ```
4. Create the following 14 columns in Row 1 (Header):
   - **Column A**: Entry ID
   - **Column B**: Name
   - **Column C**: WhatsApp Number
   - **Column D**: Adults
   - **Column E**: Kids
   - **Column F**: Location
   - **Column G**: Adult Amount
   - **Column H**: Kids Amount
   - **Column I**: Total Amount
   - **Column J**: Advance Amount
   - **Column K**: Balance Amount
   - **Column L**: Booking Status
   - **Column M**: Payment Status
   - **Column N**: Created At

> 💡 **Admin Tip (Data Validation)**:
> Add Data Validation dropdowns in Google Sheets for easy management:
> - **Booking Status (Column L)**: `Pending`, `Confirmed`, `Cancelled`, `Completed`
> - **Payment Status (Column M)**: `Not Paid`, `Advance Paid`, `Full Paid`

---

## 2. Google Apps Script Web App Setup

1. In your Google Sheet, click **Extensions** → **Apps Script**.
2. Delete any default code in `Code.gs`.
3. Copy and paste the entire content of [`google-apps-script/code.gs`](file:///e:/ONAM%20VIBE/vibe/google-apps-script/code.gs) into `Code.gs`.
4. Click **Save** (💾 icon).
5. Click **Deploy** → **New deployment**.
6. Select type: **Web app** (Click gear icon ⚙️ next to 'Select type').
7. Configure deployment settings:
   - **Description**: `Onam Vibe Backend v1`
   - **Execute as**: `Me (your account)`
   - **Who has access**: `Anyone`
8. Click **Deploy**.
9. Grant required Google authorizations when prompted.
10. Copy the **Web App URL** (looks like `https://script.google.com/macros/s/AKfycbx.../exec`).

---

## 3. Next.js Environment Setup

1. In your project root (`e:\ONAM VIBE\vibe`), open or create `.env.local`.
2. Add your deployed Web App URL and WhatsApp Helpline Number:

```env
# Replace with your actual deployed Google Apps Script Web App URL
NEXT_PUBLIC_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec

# Event Contact Helpline WhatsApp Number (Format: 91XXXXXXXXXX)
NEXT_PUBLIC_WHATSAPP_NUMBER=917356615100
```

3. Restart the Next.js development server:
```bash
npm run dev
```

---

## 4. End-to-End Testing Procedure

### Test 1: New Registration
- **Input**: Enter a new WhatsApp number (e.g. `9876543210`), Name `Goutham`, Adults `2`, Kids `1`, Location `Wayanad`.
- **Expected**:
  - Celebration modal appears with confetti 🎉.
  - Unique Entry ID generated (e.g. `SWOV001`).
  - Total: `₹2497`, Advance: `₹500`, Balance: `₹1997`.
  - Booking Status: `Pending`, Payment Status: `Not Paid`.
  - Row added to Google Sheet.

### Test 2: Duplicate WhatsApp Detection
- **Input**: Submit registration using the same WhatsApp number (`9876543210`).
- **Expected**:
  - Modal alerts: *"This WhatsApp number is already registered."*
  - No new row or Entry ID is created in Google Sheets.
  - Returns existing `SWOV001` booking details.

### Test 3: Admin Updates Payment Status to `Advance Paid`
- **Action**: In Google Sheets, change Column M (Payment Status) for `SWOV001` to `Advance Paid`.
- **Step**: On the website, click **Check Booking Status** → Enter `9876543210` or click **Refresh Status**.
- **Expected**:
  - Payment Status displays: **Advance Paid (₹500)**.
  - Balance displayed: **₹1997**.

### Test 4: Admin Updates Payment Status to `Full Paid`
- **Action**: In Google Sheets, change Column M to `Full Paid`.
- **Step**: Click **Refresh Status**.
- **Expected**:
  - Payment Status displays: **Full Paid ✓**.
  - Paid Amount: `₹2497`, Balance: **₹0 (Completed ✓)**.
  - User is no longer shown as owing any advance or balance.

### Test 5: Admin Updates Booking Status to `Confirmed`
- **Action**: In Google Sheets, change Column L (Booking Status) to `Confirmed`.
- **Step**: Click **Refresh Status**.
- **Expected**:
  - Booking Status badge changes to **Confirmed** (emerald badge).

### Test 6: Unknown Phone Lookup
- **Input**: Enter an unregistered WhatsApp number (e.g. `9111111111`) in **Already Registered?** status checker.
- **Expected**:
  - Message: *"No booking found for this WhatsApp number."*
  - Provides a **Register Now** button.

### Test 7: Phone Format Normalization
- **Input**: Test inputs like `+91 9876543210`, `91 9876543210`, `98765 43210`.
- **Expected**:
  - All resolve consistently to normalized 10-digit number `9876543210`.

---

## Architecture Summary

```
User Browser (Next.js Mobile-First UI)
          │
          ▼
Next.js API Route (/api/booking/create & /api/booking/check)
          │
          ▼ (Server-to-Server POST)
Google Apps Script Web App (LockService & Atomic ID Generation)
          │
          ▼
Google Sheets ("Onam Strangers Vibe 2026")
```
