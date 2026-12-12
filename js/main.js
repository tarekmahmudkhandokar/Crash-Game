import { loginWithTelegram } from "./auth.js";
import { getMyProfile, renderProfile } from "./profile.js";
import { loadLeaderboard } from "./leaderboard.js";
import { copyReferralLink } from "./referrals.js";

const toast = (message) => {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
};

async function boot() {
  try {
    const login = await loginWithTelegram();
    const profile = await getMyProfile();
    renderProfile(profile);

    if (login.isNewUser) toast("Welcome! 5,000 free virtual coins added.");
    await loadLeaderboard("balance");

    document.querySelectorAll(".tab").forEach(button => {
      button.addEventListener("click", async () => {
        document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
        button.classList.add("active");
        try { await loadLeaderboard(button.dataset.board); }
        catch (error) { toast(error.message || "Could not load leaderboard."); }
      });
    });

    document.getElementById("copyReferral").addEventListener("click", async () => {
      try { await copyReferralLink(); toast("Invite link copied!"); }
      catch (error) { toast(error.message || "Could not copy invite link."); }
    });

    document.getElementById("playButton").addEventListener("click", () => {
      toast("Flight demo UI will be connected in the next game phase.");
    });
  } catch (error) {
    console.error(error);
    document.getElementById("profileName").textContent = "Open via Telegram";
    document.getElementById("welcomeText").textContent = error.message || "Unable to sign in.";
    document.getElementById("leaderboard").innerHTML = '<div class="empty">Open this Mini App from your Telegram bot to sign in.</div>';
    toast(error.message || "Telegram login failed.");
  }
}

boot();
