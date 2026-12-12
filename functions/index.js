const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const crypto = require("crypto");

admin.initializeApp();

const db = admin.firestore();
const TELEGRAM_BOT_TOKEN = defineSecret("TELEGRAM_BOT_TOKEN");

function verifyTelegramInitData(initData, botToken) {
  if (!initData || typeof initData !== "string") {
    throw new Error("Telegram initData missing.");
  }

  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");

  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
    throw new Error("Invalid Telegram hash.");
  }

  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const calculatedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest();

  const suppliedHash = Buffer.from(receivedHash, "hex");

  if (
    suppliedHash.length !== calculatedHash.length ||
    !crypto.timingSafeEqual(suppliedHash, calculatedHash)
  ) {
    throw new Error("Telegram data verification failed.");
  }

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);

  if (
    !Number.isFinite(authDate) ||
    authDate > now + 60 ||
    now - authDate > 86400
  ) {
    throw new Error("Telegram login data expired.");
  }

  const userString = params.get("user");

  if (!userString) {
    throw new Error("Telegram user information missing.");
  }

  const user = JSON.parse(userString);

  if (!user.id) {
    throw new Error("Telegram user ID missing.");
  }

  return user;
}

exports.telegramLogin = onCall(
  {
    region: "asia-south1",
    secrets: [TELEGRAM_BOT_TOKEN],
    enforceAppCheck: false
  },
  async (request) => {
    try {
      const telegramUser = verifyTelegramInitData(
        request.data?.initData,
        TELEGRAM_BOT_TOKEN.value()
      );

      const telegramId = String(telegramUser.id);
      const uid = `tg_${telegramId}`;
      const userRef = db.collection("users").doc(uid);

      await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(userRef);

        const userData = {
          telegramId,
          firstName: telegramUser.first_name || "",
          lastName: telegramUser.last_name || "",
          username: telegramUser.username || "",
          photoUrl: telegramUser.photo_url || "",
          languageCode: telegramUser.language_code || "",
          isPremium: telegramUser.is_premium === true,
          lastSeenAt: admin.firestore.FieldValue.serverTimestamp()
        };

        if (!snapshot.exists) {
          transaction.set(userRef, {
            ...userData,
            virtualCoins: 5000,
            referralCount: 0,
            totalGames: 0,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
          });
        } else {
          transaction.update(userRef, userData);
        }
      });

      const token = await admin.auth().createCustomToken(uid);

      return { success: true, uid, token };

    } catch (error) {
      console.error("Telegram login error:", error);

      throw new HttpsError(
        "unauthenticated",
        "Telegram login verification failed."
      );
    }
  }
);
