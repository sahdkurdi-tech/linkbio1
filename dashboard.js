import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { doc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

let myLinks = [];
let editIndex = -1;
let pageTitleText = "رێکخراوی مرۆڤدۆستان";
let pageDescText = "بەخێربێن بۆ پەڕەی سیستەمەکان";

document.getElementById('logoutBtn').addEventListener('click', () => {
    signOut(auth).then(() => {
        window.location.href = "index.html";
    });
});

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "index.html";
    } else {
        const docSnap = await getDoc(doc(db, "pages", "my-profile"));
        if (docSnap.exists()) {
            const data = docSnap.data();
            myLinks = data.links || [];
            pageTitleText = data.pageTitle || pageTitleText;
            pageDescText = data.pageDesc || pageDescText;
            
            const totalViews = data.views || 0;
            document.getElementById('viewCount').innerText = totalViews;
            
            document.getElementById('pageTitleInput').value = pageTitleText;
            document.getElementById('pageDescInput').value = pageDescText;
            renderLinks();
            
            // پیشاندانی بەشی لینک و بارکۆد ڕاستەوخۆ لە کاتی چوونەژوورەوە
            const publicUrl = window.location.origin + '/bio.html';
            document.getElementById('publicLink').value = publicUrl;
            document.getElementById('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(publicUrl)}`;
            document.getElementById('shareSection').style.display = 'block';
        }
    }
});

const container = document.getElementById('linksContainer');
new Sortable(container, {
    animation: 150,
    handle: '.drag-handle',
    onEnd: function (evt) {
        const movedItem = myLinks.splice(evt.oldIndex, 1)[0];
        myLinks.splice(evt.newIndex, 0, movedItem);
    }
});

document.querySelectorAll('input[name="itemType"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        const urlInput = document.getElementById('linkUrl');
        if(e.target.value === 'category') {
            urlInput.style.display = 'none';
        } else {
            urlInput.style.display = 'block';
        }
    });
});

function renderLinks() {
    container.innerHTML = "";
    myLinks.forEach((link, index) => {
        const isHidden = link.visible === false;
        const isCategory = link.type === 'category';
        const div = document.createElement('div');
        div.className = `list-item ${isHidden ? 'item-hidden' : ''}`;
        
        div.innerHTML = `
            <div class="item-content" ${isCategory ? 'style="background: #e0e7ff; padding: 10px; border-radius: 8px; width:100%;"' : ''}>
                <span class="drag-handle">☰</span>
                <div class="link-details" style="width: 100%; margin-right: 10px;">
                    <span class="link-title" ${isCategory ? 'style="color: #4338ca; font-size: 16px;"' : ''}>
                        ${isCategory ? '📁 ' : ''}${link.title} 
                        ${isHidden ? '<span style="color: #ef4444; font-size: 11px;">(شاردراوەتەوە)</span>' : ''}
                    </span>
                    ${!isCategory ? `<span class="link-url">${link.url}</span>` : ''}
                </div>
            </div>
            <div class="actions-wrapper">
                <button class="toggle-btn" onclick="toggleVisibility(${index})">${isHidden ? '👁️ پیشاندان' : '🙈 شاردنەوە'}</button>
                <button class="edit-btn" onclick="editLink(${index})">دەستکاری</button>
                <button class="delete-btn" onclick="removeLink(${index})">سڕینەوە</button>
            </div>
        `;
        container.appendChild(div);
    });
}

document.getElementById('addBtn').addEventListener('click', () => {
    const title = document.getElementById('linkTitle').value;
    const url = document.getElementById('linkUrl').value;
    const type = document.querySelector('input[name="itemType"]:checked').value;
    const addBtn = document.getElementById('addBtn');

    if(title && (type === 'category' || url)) {
        if (editIndex === -1) {
            myLinks.push({ title, url: type === 'category' ? '' : url, type: type || 'link', visible: true });
        } else {
            const currentVisibility = myLinks[editIndex].visible !== false;
            myLinks[editIndex] = { title, url: type === 'category' ? '' : url, type: type || 'link', visible: currentVisibility };
            editIndex = -1;
            addBtn.innerText = "زیادکردن";
            addBtn.style.backgroundColor = "var(--primary)";
        }
        
        document.getElementById('linkTitle').value = "";
        document.getElementById('linkUrl').value = "";
        renderLinks();
    } else {
        alert("تکایە زانیارییەکان بە دروستی پڕبکەرەوە.");
    }
});

window.editLink = (index) => {
    const link = myLinks[index];
    document.getElementById('linkTitle').value = link.title;
    
    const type = link.type || 'link';
    document.querySelector(`input[name="itemType"][value="${type}"]`).checked = true;
    
    if(type === 'category') {
        document.getElementById('linkUrl').style.display = 'none';
        document.getElementById('linkUrl').value = '';
    } else {
        document.getElementById('linkUrl').style.display = 'block';
        document.getElementById('linkUrl').value = link.url || '';
    }
    
    editIndex = index;
    const addBtn = document.getElementById('addBtn');
    addBtn.innerText = "پاشەکەوتکردنی گۆڕانکاری 💾";
    addBtn.style.backgroundColor = "#0284c7";
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.removeLink = (index) => {
    const itemTitle = myLinks[index].title;
    const isConfirmed = confirm(`ئایا بەڕاستی دەتەوێت "${itemTitle}" بسڕیتەوە؟\nئەم کارە پاشگەزبوونەوەی تێدا نییە.`);
    
    if (isConfirmed) {
        if (editIndex === index) {
            editIndex = -1;
            document.getElementById('linkTitle').value = "";
            document.getElementById('linkUrl').value = "";
            document.querySelector('input[name="itemType"][value="link"]').checked = true;
            document.getElementById('linkUrl').style.display = 'block';
            
            const addBtn = document.getElementById('addBtn');
            addBtn.innerText = "زیادکردن";
            addBtn.style.backgroundColor = "var(--primary)";
        }
        myLinks.splice(index, 1);
        renderLinks();
    }
};

window.toggleVisibility = (index) => {
    if (myLinks[index].visible === undefined) { myLinks[index].visible = true; }
    myLinks[index].visible = !myLinks[index].visible;
    renderLinks();
};

document.getElementById('publishBtn').addEventListener('click', async () => {
    const publishBtn = document.getElementById('publishBtn');
    const originalBtnText = publishBtn.innerText;
    publishBtn.innerText = "لە بڵاوکردنەوەدایە...";
    
    const newPageTitle = document.getElementById('pageTitleInput').value || "رێکخراوی مرۆڤدۆستان";
    const newPageDesc = document.getElementById('pageDescInput').value || "بەخێربێن بۆ پەڕەی سیستەمەکان";
    
    try {
        const docRef = doc(db, "pages", "my-profile");
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            await updateDoc(docRef, {
                links: myLinks,
                pageTitle: newPageTitle,
                pageDesc: newPageDesc
            });
        } else {
            await setDoc(docRef, { 
                links: myLinks,
                pageTitle: newPageTitle,
                pageDesc: newPageDesc,
                views: 0
            });
        }
        
        // گۆڕینی شێوەی دوگمەکە و سەردێڕەکە بۆ ئاماژەدان بە سەرکەوتن
        const shareTitle = document.getElementById('shareTitle');
        shareTitle.innerHTML = "بە سەرکەوتوویی بڵاوکرایەوە! 🎉";
        shareTitle.style.color = "var(--success)";
        
        publishBtn.innerText = "سەرکەوتوو بوو ✔";
        publishBtn.style.backgroundColor = "var(--success)";
        publishBtn.style.color = "white";
        
        // گەڕاندنەوەی بۆ باری ئاسایی دوای ٣ چرکە
        setTimeout(() => {
            publishBtn.innerText = "🚀 بڵاوکردنەوە (Publish)";
            publishBtn.style.backgroundColor = ""; 
            publishBtn.style.color = "";
            shareTitle.innerHTML = "بەستەری پەڕەکەت 🌐";
            shareTitle.style.color = "var(--text-main)";
        }, 3000);
        
    } catch (error) {
        console.error("Error publishing:", error);
        alert("کێشەیەک هەیە لە بڵاوکردنەوەدا.");
        publishBtn.innerText = "🚀 بڵاوکردنەوە (Publish)";
    }
});

document.getElementById('downloadQrBtn').addEventListener('click', async () => {
    const qrUrl = document.getElementById('qrImage').src;
    try {
        const response = await fetch(qrUrl);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = 'QR-Code.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
    } catch (err) {
        alert('کێشەیەک هەیە لە داگرتن، دەتوانیت ڕاستەوخۆ وێنەکە Save بکەیت.');
    }
});

document.getElementById('copyBtn').addEventListener('click', () => {
    const linkInput = document.getElementById('publicLink');
    navigator.clipboard.writeText(linkInput.value).then(() => {
        const copyBtn = document.getElementById('copyBtn');
        copyBtn.innerText = "کۆپیکرا ✔";
        setTimeout(() => copyBtn.innerText = "کۆپیکردن", 2000);
    });
});

document.getElementById('openBtn').addEventListener('click', () => {
    window.open(document.getElementById('publicLink').value, '_blank');
});

document.getElementById('shareBtn').addEventListener('click', async () => {
    const publicUrl = document.getElementById('publicLink').value;
    if (navigator.share) {
        try { await navigator.share({ title: 'لینکەکانم', text: 'سەردانی پەڕەی زانیاری و لینکەکانم بکە 🌐', url: publicUrl }); } catch (err) {}
    } else {
        alert('وێبگەڕەکەت پشتگیری شەیرکردنی ڕاستەوخۆ ناکات، تکایە لینکەکە کۆپی بکە.');
    }
});