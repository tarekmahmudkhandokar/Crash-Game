import { collection, getDocs, limit, orderBy, query } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { db } from "./firebase.js";

const FALLBACK_AVATAR = "./assets/avatar.svg";

export async function loadLeaderboard(type = "balance") {
  const field = type === "referrals" ? "referralCount" : "virtualCoins";
  const q = query(collection(db, "publicLeaderboard"), orderBy(field, "desc"), limit(20));
  const snap = await getDocs(q);
  const target = document.getElementById("leaderboard");

  if (snap.empty) {
    target.innerHTML = '<div class="empty">No leaderboard entries yet. Be the first player!</div>';
    return;
  }

  target.innerHTML = snap.docs.map((item, index) => {
    const p = item.data();
    const value = type === "referrals"
      ? `${Number(p.referralCount || 0)} referrals`
      : `${new Intl.NumberFormat("en-US").format(p.virtualCoins || 0)} coins`;
    const name = escapeText(p.firstName || p.username || "Player");
    const username = p.username ? `@${escapeText(p.username)}` : "Telegram player";
    const photo = safePhoto(p.photoUrl);
    return `<div class="leader-row">
      <span class="rank">#${index + 1}</span>
      <div class="leader-user"><img src="${photo}" onerror="this.src='${FALLBACK_AVATAR}'" alt="">
        <div><b>${name}</b><small>${username}</small></div></div>
      <strong class="leader-value">${value}</strong>
    </div>`;
  }).join("");
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function safePhoto(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href.replace(/"/g, "%22") : FALLBACK_AVATAR;
  } catch { return FALLBACK_AVATAR; }
}
