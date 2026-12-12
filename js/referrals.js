import { httpsCallable } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-functions.js";
import { functions } from "./firebase.js";

export async function getReferralLink() {
  const getLink = httpsCallable(functions, "getReferralLink");
  const result = await getLink({});
  return result.data.url;
}

export async function copyReferralLink() {
  const url = await getReferralLink();
  await navigator.clipboard.writeText(url);
  return url;
}
