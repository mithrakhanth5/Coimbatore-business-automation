/**
 * Mithran Automations 2.0 — Google Sheet Lead Sync (Upgraded Schema)
 * Upserts existing leads by Lead ID (Column A) without creating duplicate rows.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var headers = [
      'Lead ID',
      'Timestamp',
      'Instagram Username',
      'Customer Name',
      'Language',
      'Industry',
      'Business Requirement',
      'Tamil Summary',
      'Suggested Solutions',
      'Current Workflow',
      'WhatsApp Number',
      'Contact Consent',
      'Lead Status',
      'Follow-Up Status',
      'Conversation Summary'
    ];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }

    var data = JSON.parse(e.postData.contents || '{}');
    var leadId = String(data.leadId || data.senderId || '');
    var rowValues = [
      leadId,
      data.updatedAt || new Date().toISOString(),
      data.username ? '@' + String(data.username).replace(/^@/, '') : '',
      data.name || '',
      data.language || '',
      data.industryName || data.topic || '',
      data.painPoint || '',
      data.tamilSummary || '',
      data.suggestedSolutions || '',
      data.existingSoftware || '',
      data.phoneOrWhatsapp || '',
      data.contactConsent || 'Pending',
      data.leadStatus || data.stage || '',
      data.followUpStatus || '',
      data.conversationSummary || data.latestMessage || ''
    ];

    // Upsert by Lead ID (Column A) or fallback legacy Column B
    var lastRow = sheet.getLastRow();
    var targetRow = -1;
    if (lastRow > 1 && leadId) {
      var ids = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === leadId || String(ids[i][1]) === leadId) {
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

function doGet(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, leads: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var rows = sheet.getRange(2, 1, lastRow - 1, 15).getValues();
    var leads = [];
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (!r[0]) continue;
      leads.push({
        leadId: String(r[0]),
        updatedAt: String(r[1] || ''),
        username: String(r[2] || ''),
        name: String(r[3] || ''),
        language: String(r[4] || ''),
        industryName: String(r[5] || ''),
        painPoint: String(r[6] || ''),
        tamilSummary: String(r[7] || ''),
        suggestedSolutions: String(r[8] || ''),
        existingSoftware: String(r[9] || ''),
        phoneOrWhatsapp: String(r[10] || ''),
        contactConsent: String(r[11] || ''),
        stage: String(r[12] || ''),
        followUpStatus: String(r[13] || ''),
        conversationSummary: String(r[14] || '')
      });
    }
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, leads: leads }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
