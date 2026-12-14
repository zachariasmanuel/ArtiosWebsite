// Paste into a Google Sheet: Extensions > Apps Script. Deploy > New deployment > Web app,
// execute as you, access "Anyone". Put the URL in SHEET_WEBHOOK_URL and the same TOKEN in
// SHEET_WEBHOOK_TOKEN (Script properties > TOKEN). The sheet needs a "Leads" tab.
const COLS = ["ref","receivedAt","status","type","name","phone","email","villa","checkIn","checkOut","adults","children","notes","subject","message","location","propertyType","rooms","listingStatus","page"];
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.token !== PropertiesService.getScriptProperties().getProperty("TOKEN")) return ContentService.createTextOutput("forbidden");
  const sh = SpreadsheetApp.getActive().getSheetByName("Leads");
  if (sh.getLastRow() === 0) sh.appendRow(COLS);
  sh.appendRow(COLS.map(c => body[c] ?? ""));
  return ContentService.createTextOutput("ok");
}
