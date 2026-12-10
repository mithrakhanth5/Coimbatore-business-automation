/**
 * Mithran Automations — Free ($0/month) Google Sheet Lead Sync
 *
 * Setup (60 seconds):
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this code and click Deploy -> New deployment -> Web app.
 * 3. Execute as: "Me" | Who has access: "Anyone".
 * 4. Copy the Web App URL and add it in Render Environment as GOOGLE_SHEET_WEBHOOK_URL.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var headers = [
      'Updated At',
      'Sender ID',
      'IG Username',
      'Contact Name',
      'Company / Business',
      'Industry',
      'City',
      'Pain Point',
      'Monthly Scale',
      'WhatsApp / Phone',
      'Email ID',
      'Preferred Date / Time',
      'Google Meet Requested',
      'Stage',
      'Channel',
      'Latest Message'
    ];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }

    var data = JSON.parse(e.postData.contents || '{}');
    var rowValues = [
      data.updatedAt || new Date().toISOString(),
      String(data.senderId || ''),
      data.username ? '@' + String(data.username).replace(/^@/, '') : '',
      data.name || '',
      data.businessName || '',
      data.industryName || data.topic || '',
      data.city || '',
      data.painPoint || '',
      data.monthlyScale || '',
      data.phoneOrWhatsapp || '',
      data.email || '',
      data.preferredDateTime || '',
      data.meetRequested ? 'YES (15-min Sync)' : 'WhatsApp Only',
      data.stage || '',
      data.channel || '',
      data.latestMessage || ''
    ];

    // Upsert by Sender ID (Column B) so each prospect stays on one clean row
    var lastRow = sheet.getLastRow();
    var targetRow = -1;
    if (lastRow > 1 && data.senderId) {
      var ids = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === String(data.senderId)) {
          targetRow = i + 2;
          break;
        }
      }
    }

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, row: targetRow > 0 ? targetRow : sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
