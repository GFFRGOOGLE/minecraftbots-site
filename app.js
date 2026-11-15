import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const $ = id => document.getElementById(id);
const say = (id, text) => { const n = $(id); if (n) n.textContent = text || ""; };
const cfg = window.FIREBASE_CONFIG || {};

if (!cfg.apiKey) {
  say("authMsg", "Вход ещё не настроен: впиши конфиг Firebase в config.js.");
} else {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const btn = $("googleBtn");
  if (btn) btn.addEventListener("click", async () => {
    say("authMsg", "Открываю окно Google…");
    try {
      await signInWithPopup(auth, provider);
      say("authMsg", "");
    } catch (e) {
      say("authMsg", "Не получилось войти: " + (e.code || e.message || "ошибка"));
    }
  });

  onAuthStateChanged(auth, async user => {
    const guest = $("guest");
    const cab = $("cabinet");
    if (guest) guest.hidden = !!user;
    if (cab) cab.hidden = !user;
    if (!user) return;

    $("accEmail").textContent = user.email || user.displayName || user.uid;
    $("accPlan").textContent = "проверяю…";
    $("accDl").textContent = "—";

    try {
      const token = await user.getIdToken();
      const r = await fetch("/api/me", { headers: { Authorization: "Bearer " + token } });
      if (!r.ok) throw new Error("нет ответа сервера");
      const d = await r.json();
      $("accPlan").textContent = d.plan === "pro" ? "подписка активна до " + (d.until || "—") : "бесплатный тариф";
      $("accDl").textContent = "доступно";
      $("dlBtn").onclick = () => { location.href = "/api/download"; };
    } catch (e) {
      $("accPlan").textContent = "сервер подписок пока не подключён";
      $("accDl").textContent = "по запросу в поддержку";
      $("dlBtn").onclick = () => { location.href = "/support.html"; };
    }

    const out = $("outBtn");
    if (out) out.onclick = () => signOut(auth);
  });
}
