export function getTelegramWebApp() {
  const tg = window.Telegram?.WebApp;
  if (!tg) throw new Error("Telegram Mini App context not found. Open this app from its Telegram bot.");
  tg.ready();
  tg.expand();
  return tg;
}

export function getTelegramInitData() {
  const tg = getTelegramWebApp();
  if (!tg.initData) throw new Error("Telegram initData is missing. Open the app using Telegram.");
  return tg.initData;
}

export function getStartParam() {
  const tg = getTelegramWebApp();
  return tg.initDataUnsafe?.start_param || "";
}
