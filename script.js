const SHEET_URL = "https://script.google.com/macros/s/AKfycbwzkNsfWSUTeOSsFW9skP4Za1bZInPwSGWIeNeXiV4JGQi-T2nltXOI4BBKboueRmC7/exec";
 
let userData = {};
let logs     = [];
let keranjang = JSON.parse(localStorage.getItem("keranjang")) || [];
 
// ─── Master Data ──────────────────────────────────────────────────────────────
 
const LANDING_PAGE_DATA = {
    id_landingpage  : "LP-LUXE-001",
    nama_landingpage: "LUXE Fashion Store",
    url_landingpage : window.location.href
};
 
// Semua tombol WA di halaman
const TOMBOL_WA_DATA = {
    "BTN-001": { id_tombol: "BTN-001", nama_tombol: "Beli via WhatsApp — Dress Elegant Premium",    nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-001" },
    "BTN-002": { id_tombol: "BTN-002", nama_tombol: "Beli via WhatsApp — Kemeja Casual Slim Fit",   nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-002" },
    "BTN-003": { id_tombol: "BTN-003", nama_tombol: "Beli via WhatsApp — Blazer Wanita Modern",     nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-003" },
    "BTN-004": { id_tombol: "BTN-004", nama_tombol: "Beli via WhatsApp — Tas Selempang Kulit",      nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-004" },
    "BTN-005": { id_tombol: "BTN-005", nama_tombol: "Beli via WhatsApp — Celana Chino Premium",     nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-005" },
    "BTN-006": { id_tombol: "BTN-006", nama_tombol: "Beli via WhatsApp — Rok Midi Floral",          nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-006" },
    "BTN-CHK": { id_tombol: "BTN-CHK", nama_tombol: "Checkout Keranjang via WhatsApp",              nomor_whatsapp: "6283854977078", id_landingpage: "LP-LUXE-001", id_campaign: "CMP-ALL" }
};
 
// Semua campaign/produk
const CAMPAIGN_DATA = {
    "CMP-001": { id_campaign: "CMP-001", nama_campaign: "Dress Elegant Premium",   jenis_campaign: "Wanita",    harga: 315000, harga_asli: 450000, diskon: "30%" },
    "CMP-002": { id_campaign: "CMP-002", nama_campaign: "Kemeja Casual Slim Fit",  jenis_campaign: "Pria",      harga: 189000, harga_asli: 189000, diskon: "0%"  },
    "CMP-003": { id_campaign: "CMP-003", nama_campaign: "Blazer Wanita Modern",    jenis_campaign: "Wanita",    harga: 399000, harga_asli: 520000, diskon: "23%" },
    "CMP-004": { id_campaign: "CMP-004", nama_campaign: "Tas Selempang Kulit",     jenis_campaign: "Aksesoris", harga: 280000, harga_asli: 350000, diskon: "20%" },
    "CMP-005": { id_campaign: "CMP-005", nama_campaign: "Celana Chino Premium",    jenis_campaign: "Pria",      harga: 245000, harga_asli: 245000, diskon: "0%"  },
    "CMP-006": { id_campaign: "CMP-006", nama_campaign: "Rok Midi Floral",         jenis_campaign: "Wanita",    harga: 199000, harga_asli: 280000, diskon: "29%" }
};
 
// ─── Utils ────────────────────────────────────────────────────────────────────
 
function generateUserId() {
    return "U-" + Date.now().toString().slice(-6);
}
 
function getUserId() {
    let id = localStorage.getItem("id_user");
    if (!id) { id = generateUserId(); localStorage.setItem("id_user", id); }
    return id;
}
 
function generateClickId() {
    return "CLK-" + Date.now() + "-" + Math.random().toString(36).slice(-4).toUpperCase();
}
 
function getTanggalWaktu() {
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
 
// ─── Init ─────────────────────────────────────────────────────────────────────
 
window.onload = function () {
    document.getElementById("id_user").value = getUserId();
    document.getElementById("tanggal").value = getTanggalWaktu();
    updateCartDisplay();
};
 
// ─── Kirim ke Google Sheets ───────────────────────────────────────────────────
 
function kirimKeSheet(payload) {
    return fetch(SHEET_URL, {
        method : "POST",
        headers: { "Content-Type": "text/plain" },
        body   : JSON.stringify(payload)
    })
    .then(res => { if (!res.ok) throw new Error("HTTP " + res.status); return res.text(); })
    .catch(err => console.warn("Sheet warning:", err.message));
}
 
// ─── Seed master data ke sheet (1x saat login) ───────────────────────────────
 
function seedMasterData(id_user) {
    // Sheet: landing_page
    kirimKeSheet({
        type            : "landing_page",
        id_landingpage  : LANDING_PAGE_DATA.id_landingpage,
        nama_landingpage: LANDING_PAGE_DATA.nama_landingpage,
        url_landingpage : LANDING_PAGE_DATA.url_landingpage,
        id_user
    });
 
    // Sheet: tombol_wa & campaign — tombol_wa dikirim saat klik WA (lihat klikWA & checkoutKeranjang)
    // Sheet: campaign — kirim semua produk, backend akan skip jika ID Campaign sudah ada (anti-duplikat)
    Object.values(CAMPAIGN_DATA).forEach(c => {
        kirimKeSheet({ type: "campaign", ...c });
    });
}
 
// ─── Login ────────────────────────────────────────────────────────────────────
 
function loginUser() {
    const id_user  = document.getElementById("id_user").value;
    const nama     = document.getElementById("nama").value.trim();
    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const tanggal  = document.getElementById("tanggal").value;
 
    if (!nama || !email || !password) {
        tampilPesan("Isi semua kolom terlebih dahulu!", "error");
        return;
    }
 
    userData = { id_user, nama, email, tanggal };
 
    // Sheet: user
    kirimKeSheet({ type: "user", id_user, nama, email, password: "********", tanggal });
 
    // Kirim semua master data
    seedMasterData(id_user);
 
    masukLandingPage();
}
 
// ─── Masuk Landing Page ───────────────────────────────────────────────────────
 
function masukLandingPage() {
    document.getElementById("formPage").classList.add("hidden");
    document.getElementById("landingPage").classList.remove("hidden");
    document.getElementById("navUser").textContent = `👤 ${userData.nama}  |  ${userData.id_user}`;
    loadLogs();
    startFlashTimer();
}
 
// ─── Logout ───────────────────────────────────────────────────────────────────
 
function logout() {
    document.getElementById("landingPage").classList.add("hidden");
    document.getElementById("formPage").classList.remove("hidden");
    userData = {};
    updateCartDisplay();
}
 
// ─── Filter Kategori ──────────────────────────────────────────────────────────
 
function filterKategori(kat, btn) {
    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".pcard").forEach(card => {
        card.style.display = (kat === "semua" || card.dataset.kategori === kat) ? "flex" : "none";
    });
}
 
function scrollToProducts() {
    document.getElementById("productSection").scrollIntoView({ behavior: "smooth" });
}
 
function toggleWishlist(btn) {
    const active = btn.classList.toggle("wishlisted");
    btn.textContent = active ? "♥" : "♡";
}
 
// ─── Klik WA — kirim Click Log lengkap ───────────────────────────────────────
 
function klikWA(product, id_tombol) {
    const time        = getTanggalWaktu();
    const id_clicklog = generateClickId();
    const tombol      = TOMBOL_WA_DATA[id_tombol] || {};
    const campaign    = CAMPAIGN_DATA[tombol.id_campaign] || {};
 
    // Simpan ke log lokal
    const logEntry = {
        id_clicklog,
        id_user       : userData.id_user,
        nama          : userData.nama,
        product,
        id_tombol,
        id_landingpage: LANDING_PAGE_DATA.id_landingpage,
        id_campaign   : tombol.id_campaign || "",
        time
    };
    logs.push(logEntry);
    localStorage.setItem("clickLogs", JSON.stringify(logs));
    updateLogs();
 
    // Sheet: tombol_wa — kirim data tombol yang diklik
    kirimKeSheet({ type: "tombol_wa", ...tombol });
 
    // Sheet: click_log — semua FK lengkap
    kirimKeSheet({
        type          : "click_log",
        id_clicklog,
        id_user       : userData.id_user,
        nama_user     : userData.nama,
        id_tombol,
        nama_tombol   : tombol.nama_tombol || product,
        nomor_whatsapp: tombol.nomor_whatsapp || "6283854977078",
        id_landingpage: LANDING_PAGE_DATA.id_landingpage,
        id_campaign   : tombol.id_campaign   || "",
        nama_campaign : campaign.nama_campaign || product,
        jenis_campaign: campaign.jenis_campaign || "",
        harga         : campaign.harga || 0,
        waktu_klik    : time
    });
 
    const pesan = `Halo Admin, saya ${userData.nama} (ID: ${userData.id_user}) ingin membeli produk *${product}*.`;
    window.open(`https://wa.me/${tombol.nomor_whatsapp || "6283854977078"}?text=${encodeURIComponent(pesan)}`, "_blank");
}
 
// ─── Cart ─────────────────────────────────────────────────────────────────────
 
function updateCartDisplay() {
    const el = document.getElementById("cartCount");
    if (el) el.innerHTML = `🛒 <b>${keranjang.length}</b>`;
}
 
function tambahKeranjang(namaProduk, harga) {
    keranjang.push({ nama: namaProduk, harga });
    localStorage.setItem("keranjang", JSON.stringify(keranjang));
    updateCartDisplay();
    alert(namaProduk + " berhasil ditambahkan ke keranjang!");
}
 
// ─── Flash Sale Timer ─────────────────────────────────────────────────────────
 
function startFlashTimer() {
    let total = 3 * 60 * 60;
    const el  = document.getElementById("flashTimer");
    if (!el) return;
    const tick = () => {
        if (total <= 0) { el.textContent = "Berakhir!"; return; }
        const h = String(Math.floor(total / 3600)).padStart(2, "0");
        const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
        const s = String(total % 60).padStart(2, "0");
        el.textContent = `${h}:${m}:${s}`;
        total--;
    };
    tick();
    setInterval(tick, 1000);
}
 
// ─── Logs UI ──────────────────────────────────────────────────────────────────
 
function loadLogs() {
    const saved = localStorage.getItem("clickLogs");
    logs = saved ? JSON.parse(saved) : [];
    updateLogs();
}
 
function updateLogs() {
    const list = document.getElementById("logList");
    if (!list) return;
    list.innerHTML = "";
    if (logs.length === 0) {
        const li = document.createElement("li");
        li.className   = "log-empty";
        li.textContent = "Belum ada aktivitas klik WA.";
        list.appendChild(li);
        return;
    }
    [...logs].reverse().forEach(l => {
        const li = document.createElement("li");
        li.className = "log-item";
        li.innerHTML = `
            <span class="log-time">${l.time}</span>
            <span class="log-name">👤 ${l.nama} (${l.id_user})</span>
            <span class="log-arrow">→</span>
            <span class="log-product">🛍 ${l.product}</span>
            <span class="log-id">#${l.id_clicklog}</span>
        `;
        list.appendChild(li);
    });
}
 
function clearLogs() {
    logs = [];
    localStorage.removeItem("clickLogs");
    updateLogs();
}
 
// ─── Pesan UI ─────────────────────────────────────────────────────────────────
 
function tampilPesan(teks, tipe) {
    const el = document.getElementById("pesanUI");
    el.textContent = teks;
    el.className   = tipe === "error" ? "pesan-error" : "pesan-success";
    setTimeout(() => { el.textContent = ""; }, 4000);
}
 
// ─── Keranjang Modal ──────────────────────────────────────────────────────────
 
function lihatKeranjang() {
    const list = document.getElementById("listKeranjang");
    list.innerHTML = "";
    document.getElementById("totalKeranjang").textContent = "Rp 0";
    if (keranjang.length === 0) {
        list.innerHTML = "<p>Keranjang masih kosong.</p>";
    } else {
        keranjang.forEach((item, index) => {
            list.innerHTML += `
<div class="item-keranjang">
    <label>
        <input type="checkbox" class="produk-check" value="${index}" onchange="hitungTotal()">
        <span class="nama-produk">${item.nama}</span>
        <span class="harga-produk">Rp${item.harga.toLocaleString("id-ID")}</span>
    </label>
    <button class="btn-hapus" onclick="hapusProduk(${index})" title="Hapus produk">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M3 6H21" stroke="currentColor" stroke-width="2"/>
            <path d="M8 6V4H16V6" stroke="currentColor" stroke-width="2"/>
            <path d="M19 6L18 20H6L5 6" stroke="currentColor" stroke-width="2"/>
        </svg>
    </button>
</div>`;
        });
    }
    document.getElementById("modalKeranjang").classList.remove("hidden");
}
 
function tutupKeranjang() {
    document.getElementById("modalKeranjang").classList.add("hidden");
}
 
function checkoutKeranjang() {
    const checked = document.querySelectorAll(".produk-check:checked");
    if (checked.length === 0) { alert("Pilih minimal 1 produk"); return; }
 
    const time        = getTanggalWaktu();
    const id_clicklog = generateClickId();
    const tombol      = TOMBOL_WA_DATA["BTN-CHK"];
 
    let pesan = `Halo Admin, saya ${userData.nama} (ID: ${userData.id_user}) ingin membeli:\n\n`;
    let totalHarga = 0;
    const produkDipilih = [];
 
    checked.forEach(item => {
        const produk = keranjang[item.value];
        pesan       += `- ${produk.nama} (Rp${produk.harga.toLocaleString("id-ID")})\n`;
        totalHarga  += produk.harga;
        produkDipilih.push(produk.nama);
    });
 
    pesan += `\nTotal: Rp${totalHarga.toLocaleString("id-ID")}`;
 
    // Sheet: tombol_wa — kirim data tombol checkout
    kirimKeSheet({ type: "tombol_wa", ...tombol });
 
    // Sheet: click_log untuk checkout keranjang
    kirimKeSheet({
        type          : "click_log",
        id_clicklog,
        id_user       : userData.id_user,
        nama_user     : userData.nama,
        id_tombol     : "BTN-CHK",
        nama_tombol   : "Checkout Keranjang via WhatsApp",
        nomor_whatsapp: tombol.nomor_whatsapp,
        id_landingpage: LANDING_PAGE_DATA.id_landingpage,
        id_campaign   : "CMP-ALL",
        nama_campaign : produkDipilih.join(", "),
        jenis_campaign: "Checkout Keranjang",
        harga         : totalHarga,
        waktu_klik    : time
    });
 
    window.open(`https://wa.me/${tombol.nomor_whatsapp}?text=${encodeURIComponent(pesan)}`, "_blank");
}
 
function hapusProduk(index) {
    if (!confirm("Hapus produk ini dari keranjang?")) return;
    keranjang.splice(index, 1);
    localStorage.setItem("keranjang", JSON.stringify(keranjang));
    updateCartDisplay();
    lihatKeranjang();
}
 
function hitungTotal() {
    const checked = document.querySelectorAll(".produk-check:checked");
    if (checked.length === 0) {
        document.getElementById("totalKeranjang").textContent = "Rp 0";
        return;
    }
    let total = 0;
    checked.forEach(c => { total += Number(keranjang[c.value].harga); });
    document.getElementById("totalKeranjang").textContent = "Rp " + total.toLocaleString("id-ID");
}
function cariProduk(){

    const keyword =
    document
    .getElementById("searchProduk")
    .value
    .toLowerCase();

    document
    .querySelectorAll(".pcard")
    .forEach(card=>{

        const nama =
        card.querySelector("h4")
        .textContent
        .toLowerCase();

        if(nama.includes(keyword)){

            card.classList.remove("hide");
            card.style.display="flex";

        }else{

            card.classList.add("hide");

            setTimeout(()=>{
                if(card.classList.contains("hide")){
                    card.style.display="none";
                }
            },250);

        }

    });

}