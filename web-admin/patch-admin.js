const fs = require("fs");
let code = fs.readFileSync("admin-server.js", "utf8");

code = code.replace(/\bbconst name\b/g, "const name");

code = code.replace(
  `apiRequest(["/levels", "/api/levels", "/admin/levels"], "GET")`,
  `apiRequest(["/api/levels", "/levels", "/admin/levels"], "GET")`
);
code = code.replace(
  `apiRequest(["/doctors", "/courses", "/api/doctors", "/admin/doctors"], "GET")`,
  `apiRequest(["/api/doctors", "/api/courses", "/doctors", "/courses", "/admin/doctors"], "GET")`
);
code = code.replace(
  `apiRequest(["/students", "/users/students", "/api/students", "/admin/students"], "GET")`,
  `apiRequest(["/api/students", "/api/users/students", "/students", "/users/students", "/admin/students"], "GET")`
);
code = code.replace(
  `apiRequest(["/permissions", "/app-permissions", "/admin/permissions", "/users"], "GET")`,
  `apiRequest(["/api/users", "/api/permissions", "/permissions", "/app-permissions", "/admin/permissions", "/users"], "GET")`
);
code = code.replace(
  `apiRequest(["/audits", "/audit-logs", "/admin/audits"], "GET")`,
  `apiRequest(["/api/audits", "/api/audit-logs", "/audits", "/audit-logs", "/admin/audits"], "GET")`
);

const loginFormAnchor = `<form onsubmit="handleLogin(event)" class="space-y-4">`;
const forgotResetHtml = `
        <div class="flex items-center justify-between text-xs pt-1">
          <button type="button" onclick="toggleForgotPasswordBox()" class="font-bold text-teal-700 hover:underline">نسيت كلمة المرور؟ استعادة عبر البريد</button>
        </div>
        <div id="forgot-password-box" class="hidden rounded-2xl border border-teal-200 bg-teal-50/60 p-4 space-y-3 text-xs">
          <div class="font-extrabold text-teal-900">استعادة كلمة المرور عبر البريد الإلكتروني</div>
          <div class="space-y-1.5">
            <label class="block font-bold text-slate-700">البريد الإلكتروني المسجل</label>
            <div class="flex gap-2">
              <input id="reset-email" type="email" placeholder="name@example.com" class="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
              <button type="button" onclick="requestResetCode()" class="px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shrink-0">إرسال الرمز</button>
            </div>
          </div>
          <div class="space-y-2 pt-2 border-t border-teal-200/70">
            <label class="block font-bold text-slate-700">رمز التحقق (6 أرقام)</label>
            <input id="reset-code" type="text" placeholder="123456" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono" />
            <label class="block font-bold text-slate-700">كلمة المرور الجديدة (6 أحرف فأكثر)</label>
            <input id="reset-new-password" type="password" placeholder="كلمة مرور جديدة" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs" />
            <button type="button" onclick="confirmResetPassword()" class="w-full py-2 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold">تعيين كلمة المرور الجديدة</button>
          </div>
          <div id="reset-status-msg" class="hidden rounded-xl px-3 py-2 font-bold"></div>
        </div>
`;
if (!code.includes("forgot-password-box") && code.includes(loginFormAnchor)) {
  code = code.replace(loginFormAnchor, forgotResetHtml + "\n        " + loginFormAnchor);
}

const homeFormAnchor = `<form onsubmit="saveHomeLabels(event)" class="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">`;
const accountCredsHtml = `
      <form onsubmit="updateAccountCredentials(event)" class="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-extrabold text-slate-900">إعدادات الحساب: تغيير المعرف الجامعي والبريد الإلكتروني وكلمة المرور</h3>
            <p class="text-xs text-slate-500">حدّث المعرف الجامعي أو البريد الإلكتروني أو كلمة المرور متى شئت بعد إدخال كلمة المرور الحالية</p>
          </div>
          <span id="current-account-badge" class="text-[11px] font-mono bg-slate-100 text-slate-700 px-3 py-1 rounded-full"></span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label class="block font-bold mb-1">كلمة المرور الحالية (مطلوبة)</label>
            <input id="cred-current-password" type="password" required class="w-full rounded-xl border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-bold mb-1">المعرف الجامعي الجديد</label>
            <input id="cred-new-uid" type="text" placeholder="مثال: SUPER-ADMIN-02" class="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono" />
          </div>
          <div>
            <label class="block font-bold mb-1">البريد الإلكتروني الجديد</label>
            <input id="cred-new-email" type="email" placeholder="new-email@example.com" class="w-full rounded-xl border border-slate-300 px-3 py-2" />
          </div>
          <div>
            <label class="block font-bold mb-1">كلمة المرور الجديدة</label>
            <input id="cred-new-password" type="password" placeholder="6 أحرف فأكثر" class="w-full rounded-xl border border-slate-300 px-3 py-2" />
          </div>
        </div>
        <button id="cred-save-btn" type="submit" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-teal-700 text-white text-xs font-bold">حفظ تغييرات الحساب</button>
      </form>
`;
if (!code.includes("updateAccountCredentials") && code.includes(homeFormAnchor)) {
  code = code.replace(homeFormAnchor, accountCredsHtml + "\n      " + homeFormAnchor);
}

const newAuthHandlers = `function refreshAccountBadges() {
  const uid = state.user?.universityId || document.getElementById("login-uid")?.value?.trim() || "SUPER-ADMIN-01";
  const email = state.user?.email || "";
  const name = state.user?.fullName || state.user?.fullNameAr || uid;
  const sumEl = document.getElementById("owner-summary");
  if (sumEl) sumEl.textContent = name + " • المعرف: " + uid + (email ? " • البريد: " + email : "");
  const badgeEl = document.getElementById("current-account-badge");
  if (badgeEl) badgeEl.textContent = "المعرف: " + uid + (email ? " | البريد: " + email : "");
}
function toggleForgotPasswordBox() {
  const box = document.getElementById("forgot-password-box");
  if (!box) return;
  box.classList.toggle("hidden");
  const loginVal = (document.getElementById("login-uid")?.value || "").trim();
  const resetEmailEl = document.getElementById("reset-email");
  if (resetEmailEl && !resetEmailEl.value.trim() && loginVal.includes("@")) {
    resetEmailEl.value = loginVal;
  }
}
function setResetStatus(msg, isError) {
  const el = document.getElementById("reset-status-msg");
  if (!el) return;
  el.textContent = msg;
  el.className = "rounded-xl px-3 py-2 font-bold " + (isError ? "bg-rose-100 text-rose-800 border border-rose-200" : "bg-emerald-100 text-emerald-800 border border-emerald-200");
  el.classList.remove("hidden");
}
async function requestResetCode() {
  const email = (document.getElementById("reset-email")?.value || "").trim();
  if (!email) { setResetStatus("أدخل البريد الإلكتروني أولاً.", true); return; }
  try {
    const res = await fetch(API_BASE + "/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message.join(" - ") : (data.message || "تعذر إرسال رمز الاستعادة"));
    setResetStatus(data.message || "تم إرسال رمز الاستعادة إلى بريدك الإلكتروني.", false);
    showToast("تم إرسال رمز الاستعادة.");
  } catch (err) {
    const msg = (err.message === "Failed to fetch") ? "تعذر الوصول للخادم (4000) — تأكد من تشغيل API" : (err.message || "خطأ في إرسال الرمز");
    setResetStatus(msg, true);
    showToast(msg, "error");
  }
}
async function confirmResetPassword() {
  const email = (document.getElementById("reset-email")?.value || "").trim();
  const code = (document.getElementById("reset-code")?.value || "").trim();
  const newPassword = document.getElementById("reset-new-password")?.value || "";
  if (!email || !code || !newPassword) {
    setResetStatus("أدخل البريد الإلكتروني ورمز التحقق وكلمة المرور الجديدة.", true);
    return;
  }
  try {
    const res = await fetch(API_BASE + "/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, newPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message.join(" - ") : (data.message || "فشل إعادة تعيين كلمة المرور"));
    setResetStatus(data.message || "تمت إعادة تعيين كلمة المرور بنجاح.", false);
    const passInp = document.getElementById("login-pass");
    if (passInp) passInp.value = newPassword;
    showToast("تم تحديث كلمة المرور بنجاح.");
  } catch (err) {
    const msg = (err.message === "Failed to fetch") ? "تعذر الوصول للخادم (4000) — تأكد من تشغيل API" : (err.message || "خطأ في إعادة التعيين");
    setResetStatus(msg, true);
    showToast(msg, "error");
  }
}
async function updateAccountCredentials(e) {
  if (e && e.preventDefault) e.preventDefault();
  const btn = document.getElementById("cred-save-btn");
  const currentPassword = document.getElementById("cred-current-password")?.value || "";
  const newUniversityId = (document.getElementById("cred-new-uid")?.value || "").trim();
  const newEmail = (document.getElementById("cred-new-email")?.value || "").trim();
  const newPassword = document.getElementById("cred-new-password")?.value || "";
  if (!currentPassword) { showToast("يرجى إدخال كلمة المرور الحالية.", "error"); return; }
  if (!newUniversityId && !newEmail && !newPassword) {
    showToast("أدخل معرفاً جامعياً جديداً أو بريداً إلكترونياً جديداً أو كلمة مرور جديدة.", "error");
    return;
  }
  const payload = { currentPassword };
  if (newUniversityId) payload.newUniversityId = newUniversityId;
  if (newEmail) payload.newEmail = newEmail;
  if (newPassword) payload.newPassword = newPassword;
  if (btn) { btn.disabled = true; btn.textContent = "جاري الحفظ..."; }
  try {
    const res = await fetch(API_BASE + "/api/auth/credentials", {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message.join(" - ") : (data.message || "تعذر تحديث بيانات الحساب"));
    if (data.user) {
      state.user = Object.assign({}, state.user || {}, data.user);
      if (data.user.universityId) {
        const uidInp = document.getElementById("login-uid");
        if (uidInp) uidInp.value = data.user.universityId;
      }
    }
    if (newPassword) {
      const passInp = document.getElementById("login-pass");
      if (passInp) passInp.value = newPassword;
    }
    document.getElementById("cred-current-password").value = "";
    document.getElementById("cred-new-uid").value = "";
    document.getElementById("cred-new-email").value = "";
    document.getElementById("cred-new-password").value = "";
    refreshAccountBadges();
    recordAudit("تحديث بيانات الحساب", Object.keys(payload).filter(k => k !== "currentPassword").join(", "));
    renderAudits();
    showToast(data.message || "تم تحديث بيانات الحساب بنجاح.");
  } catch (err) {
    const msg = (err.message === "Failed to fetch") ? "تعذر الوصول للخادم (4000) — تأكد من تشغيل API" : (err.message || "فشل تحديث الحساب");
    showToast(msg, "error");
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "حفظ تغييرات الحساب"; }
  }
}
async function handleLogin(e) {
  if (e && e.preventDefault) e.preventDefault(); setLoginError("");
  const btn = document.getElementById("login-btn"), identifier = (document.getElementById("login-uid")?.value || "").trim(), password = document.getElementById("login-pass")?.value || "";
  if (!identifier || !password) { setLoginError("يرجى إدخال المعرف أو البريد وكلمة المرور."); return; }
  if (btn) { btn.disabled = true; btn.textContent = "جاري التحقق..."; }
  try {
    const res = await fetch(API_BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier, email: identifier.includes("@") ? identifier : undefined, universityId: !identifier.includes("@") ? identifier : undefined, password }) });
    const data = await res.json().catch(() => ({})), t = data.accessToken || data.token || data.data?.accessToken || data.data?.token;
    if (!res.ok || !t) throw new Error(Array.isArray(data.message) ? data.message.join(" - ") : (data.message || "بيانات الدخول غير صحيحة"));
    token = t; state.user = data.user || { universityId: identifier, fullName: identifier }; localStorage.setItem("ust_page_token", token);
    refreshAccountBadges();
    recordAudit("تسجيل دخول", identifier); setStatusPill(true, "متصل (4000)"); navigate("home"); await syncFromBackend(true); showToast("تم الدخول والمزامنة مع المنفذ 4000.");
  } catch (err) {
    const msg = (err.message === "Failed to fetch") ? "تعذر الاتصال بالخادم (127.0.0.1:4000). تأكد أن NestJS يعمل ولا يواجه خطأ اتصال بقاعدة البيانات." : (err.message || "تعذر الاتصال بالخادم 4000");
    setStatusPill(false, "خطأ دخول"); setLoginError(msg); showToast(msg, "error");
  } finally { if (btn) { btn.disabled = false; btn.textContent = "فتح الصفحة الرئيسية المحمية"; } }
}`;

if (code.includes("async function handleLogin(e)")) {
  const startIdx = code.indexOf("async function handleLogin(e)");
  const logoutIdx = code.indexOf("function logout()", startIdx);
  if (startIdx !== -1 && logoutIdx !== -1) {
    code = code.slice(0, startIdx) + newAuthHandlers + "\n" + code.slice(logoutIdx);
  }
}

fs.writeFileSync("admin-server.js", code, "utf8");
console.log("PATCHED_OK");
