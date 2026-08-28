/**
 * ONAM STRANGERS VIBE 2026 - Google Apps Script Web App Backend
 *
 * PASTE THIS ENTIRE FILE into Apps Script, then redeploy:
 * 1. Open the Google Sheet -> Extensions -> Apps Script.
 * 2. Replace ALL code in Code.gs with this script.
 * 3. Save.
 * 4. Deploy -> Manage deployments -> Edit (pencil) -> Version: New version.
 * 5. Execute as: Me
 * 6. Who has access: Anyone  (required or bookings will not save)
 * 7. Deploy.
 *
 * Pricing:
 *   Adult 12+     = ₹999
 *   Kid 5–11      = ₹499
 *   Under 5       = Free (₹0)
 *
 * Advance (only if advanceAlreadyPaid=true):
 *   ₹500 per adult + ₹250 per kid. Under 5 does not add advance.
 *
 * Booking Status: always Confirmed for new rows (Column L).
 * Age is YEARS only. Never treat Age as a ticket / pack quantity.
 *
 * Sheet columns:
 *   A Entry ID | B Name | C WhatsApp | D Adults | E Kids | F Location
 *   G Adult Amount | H Kids Amount | I Total | J Advance | K Balance
 *   L Booking Status | M Payment Status | N Created At | O Age | P Under 5
 */

const SHEET_NAME = "Bookings";

// Connected Google Sheet ID (from: docs.google.com/spreadsheets/d/1mpPL1xzvuvzeZXtCdn8dnMj4m2NbCIx7mqLI0IDnR0M/edit)
const SPREADSHEET_ID = "1mpPL1xzvuvzeZXtCdn8dnMj4m2NbCIx7mqLI0IDnR0M";

const ADULT_PRICE = 999;
const KID_PRICE = 499;
const UNDER5_PRICE = 0;
const ADULT_ADVANCE_PRICE = 500;
const KID_ADVANCE_PRICE = 250;
const MAX_GUESTS_PER_BAND = 30;

function doGet(e) {
  const params = e ? e.parameter : {};

  if (params.action === "createBooking" || (params.name && params.whatsapp)) {
    return createJsonResponse(createBooking(params));
  }

  if (params.action === "checkBooking" && params.whatsapp) {
    return createJsonResponse(checkBooking(params));
  }

  return createJsonResponse({
    success: true,
    message: "ONAM STRANGERS VIBE 2026 Google Apps Script Backend is Live!"
  });
}

function doPost(e) {
  try {
    var contents = {};
    if (e && e.postData && e.postData.contents) {
      try {
        contents = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        contents = e.parameter || {};
      }
    } else if (e && e.parameter) {
      contents = e.parameter;
    }

    var action = contents.action || "createBooking";

    if (action === "createBooking") {
      return createJsonResponse(createBooking(contents));
    }
    if (action === "checkBooking") {
      return createJsonResponse(checkBooking(contents));
    }
    return createJsonResponse({ success: false, error: "Invalid action: " + action });
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() });
  }
}

function createJsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.toString().trim() !== "") {
    return SpreadsheetApp.openById(SPREADSHEET_ID.toString().trim());
  }
  try {
    var active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {
    // Bound sheet lookup failed
  }
  throw new Error("No Google Sheet connected. Set SPREADSHEET_ID at top of Code.gs.");
}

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

function parseGuestCount(value) {
  var n = parseInt(value, 10);
  if (isNaN(n) || n < 0) return 0;
  return Math.min(MAX_GUESTS_PER_BAND, n);
}

function getOrCreateSheet() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    var sheets = ss.getSheets();
    if (sheets && sheets.length > 0) {
      sheet = sheets[0];
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Entry ID",          // A
      "Name",              // B
      "WhatsApp Number",   // C
      "Adults",            // D  (pack count, not age)
      "Kids",              // E  (age 5–11 pack count)
      "Location",          // F
      "Adult Amount",      // G
      "Kids Amount",       // H
      "Total Amount",      // I
      "Advance Amount",    // J
      "Balance Amount",    // K
      "Booking Status",    // L
      "Payment Status",    // M
      "Created At",        // N
      "Age",               // O  (years only)
      "Under 5"            // P  (free guest count)
    ]);

    try {
      var headerRange = sheet.getRange(1, 1, 1, 16);
      headerRange.setBackground("#ea580c");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
    } catch (err) {
      // Ignore formatting error
    }
  } else {
    ensureAgeAndUnder5Columns(sheet);
  }

  return sheet;
}

function ensureAgeAndUnder5Columns(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 16);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (!headers[14] || String(headers[14]).trim() === "") {
    sheet.getRange(1, 15).setValue("Age");
  }
  var colP = String(headers[15] || "").trim();
  if (!colP || colP === "Under 12" || colP === "11 & Under") {
    sheet.getRange(1, 16).setValue("Under 5");
  }
}

function createBooking(data) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    var sheet = getOrCreateSheet();
    var rawPhone = data.whatsapp || "";
    var normalizedPhone = normalizePhone(rawPhone);

    if (!normalizedPhone || normalizedPhone.length !== 10) {
      return { success: false, error: "Invalid 10-digit WhatsApp phone number" };
    }

    var name = (data.name || "").toString().trim();
    var location = (data.location || "").toString().trim();
    if (!name || !location) {
      return { success: false, error: "Name and location are required" };
    }

    // Age = years only. Packs come from adults / kids / under12 counters.
    var age = parseInt(data.age, 10) || 0;
    if (age < 1 || age > 99) {
      return { success: false, error: "Valid age between 1 and 99 is required" };
    }

    var adults = parseGuestCount(data.adults);
    var kids = parseGuestCount(data.kids);
    var under5 = parseGuestCount(data.under12 || data.under5 || 0);

    if (adults + kids + under5 < 1) {
      return { success: false, error: "At least one guest is required" };
    }

    var existing = findBookingByPhone(sheet, normalizedPhone);
    if (existing) {
      return {
        success: true,
        existing: true,
        booking: existing
      };
    }

    var adultAmount = adults * ADULT_PRICE;
    var kidsAmount = kids * KID_PRICE;
    var totalAmount = adultAmount + kidsAmount + (under5 * UNDER5_PRICE);

    var advanceAlreadyPaid =
      String(data.advanceAlreadyPaid || "").toLowerCase() === "true" ||
      data.advanceAlreadyPaid === true;

    var advanceAmount = advanceAlreadyPaid
      ? (adults * ADULT_ADVANCE_PRICE) + (kids * KID_ADVANCE_PRICE)
      : 0;
    var balanceAmount = Math.max(0, totalAmount - advanceAmount);

    var nextId = generateNextEntryId(sheet);
    var bookingStatus = "Confirmed";
    var paymentStatus = advanceAlreadyPaid ? "Advance Paid" : "Not Paid";
    var createdAt = new Date().toISOString();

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
      under5
    ]);

    var newBooking = {
      entryId: nextId,
      name: name,
      whatsapp: normalizedPhone,
      age: age,
      adults: adults,
      kids: kids,
      under12: under5,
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

function checkBooking(data) {
  try {
    var sheet = getOrCreateSheet();
    var rawPhone = data.whatsapp || "";
    var normalizedPhone = normalizePhone(rawPhone);

    if (!normalizedPhone) {
      return { success: false, error: "WhatsApp number is required" };
    }

    var booking = findBookingByPhone(sheet, normalizedPhone);

    if (booking) {
      return {
        success: true,
        found: true,
        booking: booking
      };
    }

    return {
      success: true,
      found: false
    };
  } catch (err) {
    return { success: false, error: "Failed to query booking: " + err.toString() };
  }
}

function findBookingByPhone(sheet, targetPhone) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;

  var colCount = Math.max(sheet.getLastColumn(), 16);
  var data = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();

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
      var under5Count = row.length > 15 ? Number(row[15]) || 0 : 0;
      var balanceAmt = paymentStat === "Full Paid" ? 0 : Math.max(0, totalAmt - advanceAmt);

      return {
        entryId: String(row[0]),
        name: String(row[1]),
        whatsapp: sheetPhone,
        age: ageVal,
        adults: adultsCount,
        kids: kidsCount,
        under12: under5Count,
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

function generateNextEntryId(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return "SWOV001";
  }

  var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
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
 * Select testScript in the Apps Script toolbar and click Run.
 */
function testScript() {
  var res = createBooking({
    name: "Test User",
    whatsapp: "9999988888",
    adults: 2,
    kids: 1,
    under12: 1,
    age: 24,
    location: "Test Location",
    advanceAlreadyPaid: "false"
  });
  Logger.log(JSON.stringify(res));
}
