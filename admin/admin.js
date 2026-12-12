import { auth, db } from "../js/firebase.js";
import { collection, getDocs, orderBy, query } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const status = document.getElementById("adminStatus");
const tbody = document.getElementById("usersTable");

onAuthStateChanged(auth, async user => {
  if (!user) {
    status.textContent = "Not signed in";
    tbody.innerHTML = '<tr><td colspan="5">Open the Mini App first, then sign in with an admin-enabled account.</td></tr>';
    return;
  }
  await user.getIdToken(true);
  const token = await user.getIdTokenResult();
  if (token.claims.admin !== true) {
    status.textContent = "Access denied";
    tbody.innerHTML = '<tr><td colspan="5">This Telegram account does not have the admin role.</td></tr>';
    return;
  }
  status.textContent = "Verified admin";
  await loadAdminData();
});

async function loadAdminData() {
  try {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    let coins = 0, referrals = 0;
    tbody.innerHTML = snap.docs.map(docSnap => {
      const u = docSnap.data();
      coins += Number(u.virtualCoins || 0);
      referrals += Number(u.referralCount || 0);
      const joined = u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString() : "—";
      return `<tr><td>${escapeHtml(u.firstName || u.username || "Player")}</td><td>${escapeHtml(String(u.telegramId || ""))}</td><td>${Number(u.virtualCoins || 0).toLocaleString()}</td><td>${Number(u.referralCount || 0)}</td><td>${joined}</td></tr>`;
    }).join("") || '<tr><td colspan="5">No players yet.</td></tr>';
    document.getElementById("totalUsers").textContent = snap.size.toLocaleString();
    document.getElementById("totalCoins").textContent = coins.toLocaleString();
    document.getElementById("totalReferrals").textContent = referrals.toLocaleString();
  } catch (error) {
    console.error(error);
    status.textContent = "Could not load admin data";
  }
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
document.getElementById("refreshButton").addEventListener("click", loadAdminData);
