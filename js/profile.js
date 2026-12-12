import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { db, auth } from "./firebase.js";

export async function getMyProfile() {
  if (!auth.currentUser) throw new Error("Not authenticated");
  const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
  if (!snap.exists()) throw new Error("Player profile not found");
  return snap.data();
}

export function renderProfile(profile) {
  document.getElementById("profileName").textContent =
    profile.firstName || profile.username || "Telegram Player";
  document.getElementById("welcomeText").textContent =
    profile.username ? `@${profile.username} — your arcade profile is ready.` : "Your arcade profile is ready.";
  document.getElementById("coinBalance").textContent =
    new Intl.NumberFormat("en-US").format(profile.virtualCoins || 0);
  document.getElementById("referralCode").textContent = profile.referralCode || "Not available";
  const photo = document.getElementById("profilePhoto");
  if (profile.photoUrl) {
    photo.src = profile.photoUrl;
    photo.onerror = () => { photo.src = "./assets/avatar.svg"; };
  }
}
