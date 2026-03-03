import { db } from "./firebase-config.js";
import { doc, getDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

async function loadLinks() {
    const container = document.getElementById('publicLinksContainer');
    const titleEl = document.getElementById('bioTitle');
    const descEl = document.getElementById('bioDesc');
    
    try {
        // دیاریکردنی دۆکیومێنتەکە لە بنکەی دراوە
        const docRef = doc(db, "pages", "my-profile");
        
        // ئەم فەرمانە لە باکگراوند ژمارەی سەردانیکەران یەکێک زیاد دەکات
        updateDoc(docRef, { views: increment(1) }).catch(err => console.log("کێشە لە زیادکردنی بینەر:", err));

        // هێنانی داتاکان بۆ نیشاندان
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const data = docSnap.data();
            
            titleEl.innerText = data.pageTitle || "رێکخراوی مرۆڤدۆستان";
            descEl.innerText = data.pageDesc || "بەخێربێن بۆ پەڕەی سیستەمەکان";
            document.title = data.pageTitle || "لینکەکانم";
            
            if (data.links) {
                container.innerHTML = "";
                
                const visibleLinks = data.links.filter(link => link.visible !== false);
                
                if (visibleLinks.length > 0) {
                    visibleLinks.forEach(link => {
                        // ئەگەر جۆرەکەی 'سەردێڕ' بوو
                        if (link.type === 'category') {
                            const h3 = document.createElement('h3');
                            h3.className = "category-header";
                            h3.innerText = link.title;
                            container.appendChild(h3);
                        } else {
                            // ئەگەر لینکێکی ئاسایی بوو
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
    } catch (error) {
        container.innerHTML = "<p>کێشەیەک لە هێنانی زانیارییەکان هەیە.</p>";
        console.error(error);
    }
}

loadLinks();