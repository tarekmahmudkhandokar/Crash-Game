// Run locally with a trusted Firebase service-account credential.
// Usage: GOOGLE_APPLICATION_CREDENTIALS=/secure/service-account.json node set-admin.js TELEGRAM_USER_ID
const admin = require("firebase-admin");
const telegramId = process.argv[2];
if (!telegramId || !/^\d{3,20}$/.test(telegramId)) {
  console.error("Usage: node set-admin.js TELEGRAM_USER_ID");
  process.exit(1);
}
admin.initializeApp({ credential: admin.credential.applicationDefault() });
(async () => {
  const uid = `tg_${telegramId}`;
  const user = await admin.auth().getUser(uid);
  await admin.auth().setCustomUserClaims(uid, { admin: true });
  console.log(`Admin role assigned to ${uid}. Reopen the Mini App to refresh the ID token.`);
  process.exit(0);
})().catch(error => { console.error(error); process.exit(1); });
