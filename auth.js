// Google ile giriş (Firebase Authentication)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const btn = document.getElementById("googleBtn");
// Ayarlar doldurulmamışsa anlaşılır bir uyarı göster
const configured = firebaseConfig.apiKey.startsWith("AIza");
let auth = null;
if (configured) auth = getAuth(initializeApp(firebaseConfig));

if (btn) {
  btn.onclick = async () => {
    if (!configured) {
      return setMsg("logMsg", "Google login is not set up: put your Firebase config in js/firebase-config.js");
    }
    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      const u = result.user;
      save("currentUser", { name: u.displayName, email: u.email, provider: "google" });
      location.href = "index.html";
    } catch (e) {
      setMsg("logMsg", "Google login error: " + e.code);
    }
  };
}
window.firebaseLogout = () => (auth ? signOut(auth) : Promise.resolve());
