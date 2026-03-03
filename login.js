import { auth } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

document.getElementById('loginBtn').addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMsg');

    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = "dashboard.html"; // دوای چوونەژوورەوە دەتباتە داشبۆرد
    } catch (error) {
        errorMsg.innerText = "ئیمەیڵ یان پاسۆرد هەڵەیە!";
        errorMsg.style.display = "block";
    }
});