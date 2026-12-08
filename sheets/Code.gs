// Home Gym -> Google Sheets bridge.
// Setup (details in README):
//   1. Paste this into Extensions > Apps Script of the Google Sheet to log to. Save.
//   2. Pick "setup" in the function dropdown and click Run. It creates a random secret key,
//      stores it in Script Properties (SYNC_KEY) and shows it in the execution log.
//      (Or set SYNC_KEY yourself under Project Settings > Script Properties.)
//   3. Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
//   4. In the app's "Google Sheet sync" box, paste the /exec URL and the secret key.
// The secret never lives in this file, so this file is safe to keep in a public repo.
//
// The app POSTs {key, items: [{sheet, header, row}]}. Requests without the right key are
// ignored. Each row is upserted by its first column (Key): an existing row with that key
// is overwritten, otherwise a row is appended. Tabs are created with a header on first use.

function setup() {
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('SYNC_KEY');
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    props.setProperty('SYNC_KEY', key);
  }
  Logger.log('Secret key for the app: ' + key);
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, error: 'bad-request' }); }
  const expected = PropertiesService.getScriptProperties().getProperty('SYNC_KEY');
  if (!expected) return reply_({ ok: false, error: 'no-key-set' });
  if (!body || body.key !== expected) return reply_({ ok: false, error: 'bad-key' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    (body.items || []).forEach(upsert_);
  } finally {
    lock.releaseLock();
  }
  return reply_({ ok: true });
}

function upsert_(item) {
  if (!item || !item.sheet || !Array.isArray(item.row)) return;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(item.sheet);
  if (!sh) {
    sh = ss.insertSheet(item.sheet);
    sh.getRange('A:A').setNumberFormat('@'); // keep keys as plain text
    sh.appendRow(item.header || []);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  }
  const key = String(item.row[0]);
  const last = sh.getLastRow();
  let at = -1;
  if (last > 1) {
    const keys = sh.getRange(2, 1, last - 1, 1).getDisplayValues();
    for (let i = 0; i < keys.length; i++) if (keys[i][0] === key) { at = i + 2; break; }
  }
  if (at === -1) at = last + 1;
  sh.getRange(at, 1, 1, item.row.length).setValues([item.row]);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Opening the /exec URL in a browser shows this, which confirms the deployment works.
function doGet() {
  return ContentService.createTextOutput('Home Gym sheet bridge is running.');
}
