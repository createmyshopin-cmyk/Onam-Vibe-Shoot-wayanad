/**
 * ONAM STRANGERS VIBE 2026 - Google Apps Script Web App Backend
 * 
 * Instructions:
 * 1. Open Google Sheets -> Extensions -> Apps Script.
 * 2. Replace ALL code in Code.gs with this complete script.
 * 3. Click Deploy -> Manage deployments -> Edit -> New Version.
 * 4. Set "Execute as": "Me".
 * 5. Set "Who has access": "Anyone" (CRITICAL STEP!).
 * 6. Click Deploy.
 */

const SHEET_NAME = "Bookings";

// Connected Google Sheet ID (from: docs.google.com/spreadsheets/d/1mpPL1xzvuvzeZXtCdn8dnMj4m2NbCIx7mqLI0IDnR0M/edit)
const SPREADSHEET_ID = "1mpPL1xzvuvzeZXtCdn8dnMj4m2NbCIx7mqLI0IDnR0M"; 

const ADULT_PRICE = 999;
const KID_PRICE = 499;
const UNDER12_PRICE = 0;
const ADULT_ADVANCE_PRICE = 500;
const KID_ADVANCE_PRICE = 250;

function doGet(e) {
  const params = e ? e.parameter : {};
  
  if (params.action === "createBooking" || (params.name && params.whatsapp)) {
    const result = createBooking(params);
    return createJsonResponse(result);
  }
  
  if (params.action === "checkBooking" && params.whatsapp) {
    const result = checkBooking(params);
    return createJsonResponse(result);
  }
  
  return createJsonResponse({
    success: true,
    message: "ONAM STRANGERS VIBE 2026 Google Apps Script Backend is Live!"
  });
}

function doPost(e) {
  try {
    let contents = {};
    if (e && e.postData && e.postData.contents) {
      try {
        contents = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        contents = e.parameter || {};
      }
    } else if (e && e.parameter) {
      contents = e.parameter;
    }

    const action = contents.action || "createBooking";

    if (action === "createBooking") {
      const result = createBooking(contents);
      return createJsonResponse(result);
    } else if (action === "checkBooking") {
      const result = checkBooking(contents);
      return createJsonResponse(result);
    } else {
      return createJsonResponse({ success: false, error: "Invalid action: " + action });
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
 * Gets target spreadsheet by explicit ID
 */
function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.toString().trim() !== "") {
    return SpreadsheetApp.openById(SPREADSHEET_ID.toString().trim());
  }
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {
    // Bound sheet lookup failed
  }
  throw new Error("No Google Sheet connected. Set SPREADSHEET_ID at top of Code.gs.");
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
 * Gets or creates the target sheet tab (defaults to first tab if "Bookings" tab doesn't exist)
 */
function getOrCreateSheet() {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    const sheets = ss.getSheets();
    if (sheets && sheets.length > 0) {
      sheet = sheets[0]; // Use active first tab
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  // Ensure header row exists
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
      "Created At",        // Col N
      "Age",               // Col O
      "Under 5"            // Col P
    ]);

    try {
      const headerRange = sheet.getRange(1, 1, 1, 16);
      headerRange.setBackground("#ea580c");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
    } catch (err) {
      // Ignore formatting error
    }
  } else {
    ensureAgeAndUnder12Columns(sheet);
  }

  return sheet;
}

function ensureAgeAndUnder12Columns(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 16);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (!headers[14] || String(headers[14]).trim() === "") {
    sheet.getRange(1, 15).setValue("Age");
  }
  if (!headers[15] || String(headers[15]).trim() === "" || String(headers[15]).trim() === "Under 12" || String(headers[15]).trim() === "11 & Under") {
    sheet.getRange(1, 16).setValue("Under 5");
  }
}

/**
 * Server-side creation of new booking with lock & duplicate check
 */
function createBooking(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const sheet = getOrCreateSheet();
    const rawPhone = data.whatsapp || "";
    const normalizedPhone = normalizePhone(rawPhone);

    if (!normalizedPhone || normalizedPhone.length !== 10) {
      return { success: false, error: "Invalid 10-digit WhatsApp phone number" };
    }

    const name = (data.name || "").toString().trim();
    const location = (data.location || "").toString().trim();
    if (!name || !location) {
      return { success: false, error: "Name and location are required" };
    }

    const adults = Math.max(0, parseInt(data.adults || 0, 10) || 0);
    const kids = Math.max(0, parseInt(data.kids || 0, 10) || 0);
    const under12 = Math.max(0, parseInt(data.under12 || 0, 10) || 0);
    const age = parseInt(data.age || 0, 10) || 0;

    if (age < 1 || age > 99) {
      return { success: false, error: "Valid age between 1 and 99 is required" };
    }

    if (adults + kids + under12 < 1) {
      return { success: false, error: "At least one guest is required" };
    }

    // 1. Check for duplicates in Column C (WhatsApp Number)
    const existing = findBookingByPhone(sheet, normalizedPhone);
    if (existing) {
      return {
        success: true,
        existing: true,
        booking: existing
      };
    }

    // 2. Server-side price: adults 12+ ₹999 + kids 5-11 ₹499; under 5 is free
    const adultAmount = adults * ADULT_PRICE;
    const kidsAmount = kids * KID_PRICE;
    const totalAmount = adultAmount + kidsAmount + (under12 * UNDER12_PRICE);

    const advanceAlreadyPaid = String(data.advanceAlreadyPaid || "").toLowerCase() === "true" || data.advanceAlreadyPaid === true;
    const advanceAmount = advanceAlreadyPaid
      ? (adults * ADULT_ADVANCE_PRICE) + (kids * KID_ADVANCE_PRICE)
      : 0;
    const balanceAmount = Math.max(0, totalAmount - advanceAmount);

    // 3. Generate Next Entry ID safely (SWOV001, SWOV002, ...)
    const nextId = generateNextEntryId(sheet);
    const bookingStatus = "Confirmed";
    const paymentStatus = advanceAlreadyPaid ? "Advance Paid" : "Not Paid";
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
      createdAt,
      age,
      under12
    ]);

    const newBooking = {
      entryId: nextId,
      name: name,
      whatsapp: normalizedPhone,
      age: age,
      adults: adults,
      kids: kids,
      under12: under12,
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

  const colCount = Math.max(sheet.getLastColumn(), 16);
  const data = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();

  for (var i = 0; i < data.length; i++) {
    var row = data[i];
    var sheetPhone = normalizePhone(row[2]);

    if (sheetPhone === targetPhone) {
      var adultsCount = Number(row[3]) || 0;
      var kidsCount = Number(row[4]) || 0;
      var adultAmt = Number(row[6]);
      var kidsAmt = Number(row[7]);
      var totalAmt = Number(row[8]);
      var advanceAmt = Number(row[9]) || 0;
      var paymentStat = row[12] || "Not Paid";
      var ageVal = row.length > 14 ? Number(row[14]) || 0 : 0;
      var under12Count = row.length > 15 ? Number(row[15]) || 0 : 0;

      var balanceAmt = paymentStat === "Full Paid" ? 0 : Math.max(0, totalAmt - advanceAmt);

      return {
        entryId: String(row[0]),
        name: String(row[1]),
        whatsapp: sheetPhone,
        age: ageVal,
        adults: adultsCount,
        kids: kidsCount,
        under12: under12Count,
        location: String(row[5]),
        adultAmount: adultAmt,
        kidsAmount: kidsAmt,
        totalAmount: totalAmt,
        advanceAmount: advanceAmt,
        balanceAmount: balanceAmt,
        bookingStatus: String(row[11] || "Confirmed"),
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

/**
 * Built-in test function to verify sheet connection directly inside Apps Script editor.
 * Select 'testScript' in Apps Script toolbar and click 'Run'.
 */
function testScript() {
  const res = createBooking({
    name: "Test User",
    whatsapp: "9999988888",
    adults: 2,
    kids: 1,
    under12: 1,
    age: 24,
    location: "Test Location"
  });
  Logger.log(JSON.stringify(res));
}
