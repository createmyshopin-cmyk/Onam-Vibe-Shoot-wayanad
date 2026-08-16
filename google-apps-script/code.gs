/**
 * ONAM STRANGERS VIBE 2026 - Google Apps Script Web App Backend
 * 
 * Instructions:
 * 1. Open Google Sheets -> Create spreadsheet named "Onam Strangers Vibe 2026".
 * 2. Ensure tab name is "Bookings".
 * 3. Go to Extensions -> Apps Script.
 * 4. Paste this complete script into Code.gs.
 * 5. If your script is NOT created via Extensions -> Apps Script, paste your Google Sheet ID in SPREADSHEET_ID below.
 * 6. Click Deploy -> New deployment.
 * 7. Select type: "Web App".
 * 8. Set "Execute as": "Me".
 * 9. Set "Who has access": "Anyone".
 * 10. Copy the Web App URL into your Next.js .env.local file as NEXT_PUBLIC_GOOGLE_SCRIPT_URL.
 */

const SHEET_NAME = "Bookings";

// OPTIONAL: If your script is unbound or created directly from script.google.com,
// paste your Google Sheet ID here (found in your sheet URL: docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit)
const SPREADSHEET_ID = ""; 

const ADULT_PRICE = 999;
const KID_PRICE = 499;
const ADULT_ADVANCE_PRICE = 500;
const KID_ADVANCE_PRICE = 250;

function doGet(e) {
  // Support simple GET parameters for checking booking
  const params = e ? e.parameter : {};
  if (params.action === "checkBooking" && params.whatsapp) {
    const result = checkBooking({ whatsapp: params.whatsapp });
    return createJsonResponse(result);
  }
  
  return createJsonResponse({
    success: true,
    message: "ONAM STRANGERS VIBE 2026 Google Apps Script Backend is Live!"
  });
}

function doPost(e) {
  try {
    let contents;
    if (e && e.postData && e.postData.contents) {
      contents = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      contents = e.parameter;
    } else {
      return createJsonResponse({ success: false, error: "No payload provided" });
    }

    const action = contents.action;

    if (action === "createBooking") {
      const result = createBooking(contents);
      return createJsonResponse(result);
    } else if (action === "checkBooking") {
      const result = checkBooking(contents);
      return createJsonResponse(result);
    } else {
      return createJsonResponse({ success: false, error: "Invalid action" });
    }
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

function createJsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Gets the target spreadsheet (bound or by ID)
 */
function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.toString().trim() !== "") {
    return SpreadsheetApp.openById(SPREADSHEET_ID.toString().trim());
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error("No Google Sheet connected. Open your Google Sheet, go to Extensions -> Apps Script, and paste Code.gs there, OR set SPREADSHEET_ID at top of Code.gs.");
}

/**
 * Normalizes Indian phone numbers into standard 10-digit format
 */
function normalizePhone(phone) {
  if (!phone) return "";
  var cleaned = String(phone).replace(/\D/g, "");
  if (cleaned.length === 12 && cleaned.indexOf("91") === 0) {
    return cleaned.substring(2);
  }
  if (cleaned.length === 11 && cleaned.indexOf("0") === 0) {
    return cleaned.substring(1);
  }
  return cleaned;
}

/**
 * Ensures header row exists in the Bookings sheet
 */
function getOrCreateSheet() {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Check if header row exists
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Entry ID",          // Col A
      "Name",              // Col B
      "WhatsApp Number",   // Col C
      "Adults",            // Col D
      "Kids",              // Col E
      "Location",          // Col F
      "Adult Amount",      // Col G
      "Kids Amount",       // Col H
      "Total Amount",      // Col I
      "Advance Amount",    // Col J
      "Balance Amount",    // Col K
      "Booking Status",    // Col L
      "Payment Status",    // Col M
      "Created At"         // Col N
    ]);

    // Apply header formatting
    const headerRange = sheet.getRange(1, 1, 1, 14);
    headerRange.setBackground("#ea580c");
    headerRange.setFontColor("#ffffff");
    headerRange.setFontWeight("bold");
  }

  return sheet;
}

/**
 * Server-side creation of new booking with lock & duplicate check
 */
function createBooking(data) {
  const lock = LockService.getScriptLock();
  try {
    // Wait up to 10 seconds for concurrent requests
    lock.waitLock(10000);

    const sheet = getOrCreateSheet();
    const rawPhone = data.whatsapp || "";
    const normalizedPhone = normalizePhone(rawPhone);

    if (!normalizedPhone || normalizedPhone.length !== 10) {
      return { success: false, error: "Invalid WhatsApp phone number" };
    }

    const name = (data.name || "").toString().trim();
    const location = (data.location || "").toString().trim();
    if (!name || !location) {
      return { success: false, error: "Name and location are required" };
    }

    const adults = Math.max(1, parseInt(data.adults || 1, 10));
    const kids = Math.max(0, parseInt(data.kids || 0, 10));

    // 1. Check for duplicates in Column C (WhatsApp Number)
    const existing = findBookingByPhone(sheet, normalizedPhone);
    if (existing) {
      return {
        success: true,
        existing: true,
        booking: existing
      };
    }

    // 2. Server-side price & advance calculation per person
    const adultAmount = adults * ADULT_PRICE;
    const kidsAmount = kids * KID_PRICE;
    const totalAmount = adultAmount + kidsAmount;

    const advanceAmount = (adults * ADULT_ADVANCE_PRICE) + (kids * KID_ADVANCE_PRICE);
    const balanceAmount = Math.max(0, totalAmount - advanceAmount);

    // 3. Generate Next Entry ID safely (SWOV001, SWOV002, ...)
    const nextId = generateNextEntryId(sheet);
    const bookingStatus = "Pending";
    const paymentStatus = "Not Paid";
    const createdAt = new Date().toISOString();

    // 4. Append row to sheet
    sheet.appendRow([
      nextId,
      name,
      normalizedPhone,
      adults,
      kids,
      location,
      adultAmount,
      kidsAmount,
      totalAmount,
      advanceAmount,
      balanceAmount,
      bookingStatus,
      paymentStatus,
      createdAt
    ]);

    const newBooking = {
      entryId: nextId,
      name: name,
      whatsapp: normalizedPhone,
      adults: adults,
      kids: kids,
      location: location,
      adultAmount: adultAmount,
      kidsAmount: kidsAmount,
      totalAmount: totalAmount,
      advanceAmount: advanceAmount,
      balanceAmount: balanceAmount,
      bookingStatus: bookingStatus,
      paymentStatus: paymentStatus,
      createdAt: createdAt
    };

    return {
      success: true,
      existing: false,
      booking: newBooking
    };
  } catch (err) {
    return { success: false, error: "Server error: " + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Searches sheet for booking by normalized phone number
 */
function checkBooking(data) {
  try {
    const sheet = getOrCreateSheet();
    const rawPhone = data.whatsapp || "";
    const normalizedPhone = normalizePhone(rawPhone);

    if (!normalizedPhone) {
      return { success: false, error: "WhatsApp number is required" };
    }

    const booking = findBookingByPhone(sheet, normalizedPhone);

    if (booking) {
      return {
        success: true,
        found: true,
        booking: booking
      };
    } else {
      return {
        success: true,
        found: false
      };
    }
  } catch (err) {
    return { success: false, error: "Failed to query booking: " + err.toString() };
  }
}

/**
 * Helper to search sheet rows for a phone match
 */
function findBookingByPhone(sheet, targetPhone) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null; // Only header exists

  const data = sheet.getRange(2, 1, lastRow - 1, 14).getValues();

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var sheetPhone = normalizePhone(row[2]);

    if (sheetPhone === targetPhone) {
      // Map row to Booking object
      var adultsCount = Number(row[3]);
      var kidsCount = Number(row[4]);
      var adultAmt = Number(row[6]);
      var kidsAmt = Number(row[7]);
      var totalAmt = Number(row[8]);
      
      // Calculate advance per person if not specified in row
      var advanceAmt = row[9] ? Number(row[9]) : ((adultsCount * ADULT_ADVANCE_PRICE) + (kidsCount * KID_ADVANCE_PRICE));
      var paymentStat = row[12] || "Not Paid";
      
      // Calculate dynamic balance based on current Payment Status in Sheet
      var balanceAmt = totalAmt - advanceAmt;
      if (paymentStat === "Full Paid") {
        balanceAmt = 0;
      } else if (paymentStat === "Advance Paid") {
        balanceAmt = Math.max(0, totalAmt - advanceAmt);
      }

      return {
        entryId: String(row[0]),
        name: String(row[1]),
        whatsapp: sheetPhone,
        adults: adultsCount,
        kids: kidsCount,
        location: String(row[5]),
        adultAmount: adultAmt,
        kidsAmount: kidsAmt,
        totalAmount: totalAmt,
        advanceAmount: advanceAmt,
        balanceAmount: balanceAmt,
        bookingStatus: String(row[11] || "Pending"),
        paymentStatus: String(paymentStat),
        createdAt: row[13] ? String(row[13]) : ""
      };
    }
  }

  return null;
}

/**
 * Generates unique sequential Entry ID (SWOV001, SWOV002, ...)
 */
function generateNextEntryId(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return "SWOV001";
  }

  // Get all existing Entry IDs from column A
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  var maxNum = 0;

  for (var i = 0; i < ids.length; i++) {
    var idStr = String(ids[i][0]);
    if (idStr.indexOf("SWOV") === 0) {
      var numPart = parseInt(idStr.replace("SWOV", ""), 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  }

  var nextNum = maxNum + 1;
  var paddedNum = ("000" + nextNum).slice(-3);
  return "SWOV" + paddedNum;
}
