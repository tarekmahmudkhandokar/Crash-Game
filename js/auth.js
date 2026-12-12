import { httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
import { functions, auth, signInWithCustomToken } from "./firebase.js";
import { getTelegramInitData } from "./telegram.js";

export async function loginWithTelegram() {
  const login = httpsCallable(functions, "telegramLogin");
  const result = await login({ initData: getTelegramInitData() });
  const credential = await signInWithCustomToken(auth, result.data.firebaseToken);
  return { user: credential.user, profile: result.data.profile, isNewUser: result.data.isNewUser };
}
