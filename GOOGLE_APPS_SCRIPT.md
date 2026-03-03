
/**
 * Google Apps Script Code for TKI Diagnosis App
 * 
 * Instructions:
 * 1. Open your Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Delete any existing code in Code.gs and paste the code below.
 * 4. Save the project.
 * 5. Deploy as Web App:
 *    - Click "Deploy" > "New deployment".
 *    - Select type: "Web app".
 *    - Description: "v2 - Research Optimized".
 *    - Execute as: "Me".
 *    - Who has access: "Anyone".
 *    - Click "Deploy".
 * 6. Copy the new Web App URL (if it changed, otherwise keep the old one).
 *    - If the URL changed, update it in `services/googleSheetService.ts`.
 * 7. Run the `setupSheetHeader` function once in the Apps Script editor to create the header row.
 */

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);

    // 1. Prepare the row data array
    // Order: timestamp, user_id, age_group, tenure, industry, team_size, primary_style, chat_summary
    const row = [
      data.timestamp,
      data.user_id,
      data.age_group,
      data.tenure,
      data.industry,
      data.team_size,
      data.primary_style,
      data.chat_summary
    ];

    // 2. Add individual answers (q1 to q30)
    // data.answers should be an array of strings (e.g., ["Competing", "Avoiding", ...])
    if (data.answers && Array.isArray(data.answers)) {
      data.answers.forEach(function(answer) {
        row.push(answer);
      });
    }

    // 3. Append to sheet
    sheet.appendRow(row);

    return ContentService.createTextOutput(JSON.stringify({ 'result': 'success', 'row': row.length }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (e) {
    return ContentService.createTextOutput(JSON.stringify({ 'result': 'error', 'error': e }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function setupSheetHeader() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const headers = [
    "timestamp", "user_id", "age_group", "tenure", "industry", "team_size", "primary_style", "chat_summary"
  ];
  
  // Add q1 to q30 headers
  for (let i = 1; i <= 30; i++) {
    headers.push("q" + i);
  }
  
  // Set headers in the first row if it's empty or you want to overwrite
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
}
