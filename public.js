import { db } from "./firebase-config.js";
import { doc, updateDoc, increment, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

let initialLoad = true;
let currentContentHash = "";
let allowAlerts = false; // زیادکراوە بۆ کۆنترۆڵکردنی کاتی دەرکەوتنی ئاگادارکەرەوە

// دوای ٣ چرکە لە چوونە ژوورەوە، ڕێگە دەدەین ئاگادارکەرەوە کار بکات
// ئەمە کێشەی جیاوازی نێوان کاش و سێرڤەر لە سەرەتای کردنەوەی پەڕەکە چارەسەر دەکات
setTimeout(() => {
    allowAlerts = true;
}, 3000);

async function initPage() {
    const container = document.getElementById('publicLinksContainer');
    const titleEl = document.getElementById('bioTitle');
    const descEl = document.getElementById('bioDesc');
    
    const docRef = doc(db, "pages", "my-profile");
    
    // زیادکردنی ژمارەی بینەران
    updateDoc(docRef, { views: increment(1) }).catch(err => console.log("کێشە لە زیادکردنی بینەر:", err));

    onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            
            const newContentHash = JSON.stringify({
                links: data.links,
                title: data.pageTitle,
                desc: data.pageDesc
            });

            if (initialLoad) {
                // یەکەم جار زانیارییەکان ڕێکدەخەین
                currentContentHash = newContentHash;
                renderLinks(data, container, titleEl, descEl);
                initialLoad = false;
            } else {
                // ئەگەر گۆڕانکاری هەبوو لە داتاکان
                if (currentContentHash !== newContentHash) {
                    if (allowAlerts) {
                        // ئەگەر ٣ چرکەکە تێپەڕیبوو، ئاگادارکەرەوەکە نیشان بدە
                        showRefreshAlert();
                    } else {
                        // ئەگەر لە سەرەتای کردنەوەی پەڕەکە بوو، بە بێدەنگی پەڕەکە نوێ بکەرەوە
                        renderLinks(data, container, titleEl, descEl);
                    }
                    currentContentHash = newContentHash;
                }
            }
        } else {
            container.innerHTML = "<p>هیچ لینکێک بوونی نییە.</p>";
        }
    }, (error) => {
        console.error("کێشەیەک هەیە لە هێنانی زانیارییەکان:", error);
        if(initialLoad) {
            container.innerHTML = "<p>کێشەیەک لە هێنانی زانیارییەکان هەیە.</p>";
        }
    });
}

function renderLinks(data, container, titleEl, descEl) {
    titleEl.innerText = data.pageTitle || "رێکخراوی مرۆڤدۆستان";
    descEl.innerText = data.pageDesc || "بەخێربێن بۆ پەڕەی سیستەمەکان";
    document.title = data.pageTitle || "لینکەکانم";
    
    if (data.links) {
        container.innerHTML = "";
        const visibleLinks = data.links.filter(link => link.visible !== false);
        
        if (visibleLinks.length > 0) {
            visibleLinks.forEach(link => {
                if (link.type === 'category') {
                    const h3 = document.createElement('h3');
                    h3.className = "category-header";
                    h3.innerText = link.title;
                    container.appendChild(h3);
                } else {
                    const a = document.createElement('a');
                    a.href = link.url;
                    a.className = "link-btn";
                    a.innerText = link.title;
                    a.target = "_blank";
                    container.appendChild(a);
                }
            });
        } else {
            container.innerHTML = "<p>لە ئێستادا هیچ لینکێک بەردەست نییە.</p>";
        }
    } else {
        container.innerHTML = "<p>هیچ لینکێک بوونی نییە.</p>";
    }
}

function showRefreshAlert() {
    if (!document.getElementById('refreshToast')) {
        const toast = document.createElement('div');
        toast.id = 'refreshToast';
        toast.innerHTML = `
            <div style="position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(10px); border: 1px solid #8b5cf6; color: white; padding: 15px 25px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 9999; display: flex; flex-direction: column; align-items: center; gap: 12px; width: max-content; font-family: 'NRT', sans-serif;">
                <span style="font-size: 15px; text-align: center;">گۆڕانکاری نوێ لە پەڕەکە کراوە!</span>
                <button onclick="window.location.reload()" style="background: #8b5cf6; color: white; border: none; padding: 8px 25px; border-radius: 20px; cursor: pointer; font-family: 'NRT', sans-serif; font-weight: bold; font-size: 14px; transition: 0.3s; box-shadow: 0 4px 10px rgba(139, 92, 246, 0.3);">
                    نوێکردنەوە 🔄
                </button>
            </div>
        `;
        document.body.appendChild(toast);
    }
}

initPage();