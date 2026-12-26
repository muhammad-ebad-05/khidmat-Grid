// =========================================================
// KHIDMATGRID — UNIFIED ZERO-BLOCKING ENGINE
// =========================================================

// 1. Safe Core Helpers
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bindEl(id, ev, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(ev, fn);
  return el;
}

function setText(id, v) {
  const el = document.getElementById(id);
  if (el) el.textContent = v;
}

function setHtml(id, v) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = v;
}

function safeGetStorage(k, fb) {
  try {
    const r = localStorage.getItem(k);
    return r ? JSON.parse(r) : JSON.parse(JSON.stringify(fb));
  } catch (e) {
    return JSON.parse(JSON.stringify(fb));
  }
}

function safeSetStorage(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
}

function isValidPkPhone(p) {
  const c = String(p).replace(/[\s-]/g, "");
  return (
    /^(\+92|0)?3[0-9]{9}$/.test(c) ||
    /^(0[2-9][0-9]{1,2})[0-9]{7,8}$/.test(c) ||
    /^0800[0-9]{5}$/.test(c) ||
    /^[0-9]{3,4}$/.test(c)
  );
}

function haversineKm(a1, o1, a2, o2) {
  const R = 6371;
  const dA = ((a2 - a1) * Math.PI) / 180;
  const dO = ((o2 - o1) * Math.PI) / 180;
  const a =
    Math.sin(dA / 2) ** 2 +
    Math.cos((a1 * Math.PI) / 180) *
      Math.cos((a2 * Math.PI) / 180) *
      Math.sin(dO / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getGoogleMapsUrl(f) {
  if (f && f.lat && f.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((f?.name || "") + " " + (f?.address || ""))}`;
}

function generateQrSvg(text) {
  const sz = 21;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const fnd = (r, c, sr, sc) => {
    const dr = r - sr;
    const dc = c - sc;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    return dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
  };
  let rects = "";
  for (let r = 0; r < sz; r++) {
    for (let c = 0; c < sz; c++) {
      let d = fnd(r, c, 0, 0);
      if (d === null) d = fnd(r, c, 0, sz - 7);
      if (d === null) d = fnd(r, c, sz - 7, 0);
      if (d === null) {
        const b = ((h >>> ((r * 7 + c * 13) % 24)) ^ (r * 31 + c * 17)) & 1;
        d = r === 6 || c === 6 ? (r + c) % 2 === 0 : b === 1;
      }
      if (d) rects += `<rect x="${c * 3}" y="${r * 3}" width="3" height="3" fill="#0F172A"/>`;
    }
  }
  return `<svg width="68" height="68" viewBox="0 0 ${sz * 3} ${sz * 3}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#fff"/>${rects}</svg>`;
}

function drawRoundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove("show");
    toastTimer = null;
  }, 3800);
}

// 2. Translations (EN / UR)
const translations = {
  en: {
    brand_sub: "Civic Welfare OS", nav_map: "Maps & 3D", nav_shelters: "Shelters", nav_ledger: "Analytics", nav_urgent: "Urgent", nav_tracker: "Tracker",
    btn_account: "Account", btn_officer: "Officer", btn_sos: "SOS 115", btn_request: "+ Aid",
    hero_title_1: "Real-time welfare infrastructure for", hero_title_2: "every shelter & family.",
    hero_desc: "Verified Edhi Villages, Saylani & PBM Panahgahs, Dar-ul-Aman, and local shelters across Karachi, Lahore, Islamabad, and Peshawar — with Google Directions, GPS Nearest Finder, 2D/3D Structures, and QR Passes.",
    hero_btn_1: "Book Shelter / Request Aid →", hero_btn_gps: "📍 Find Nearest (GPS)", hero_btn_2: "2D / 3D & Google Map",
    kpi_beds: "Demo Free Beds", kpi_families: "Families Assisted", kpi_volunteers: "Active Volunteers", kpi_verify: "Target Verification",
    tab_match: "Smart Match AI", tab_feed: "Demo Activity Log", match_sub: "Weighted match by beds, need & GPS:", demo_notice: "Prototype Log (Local Browser Storage • Simulated Telemetry)",
    lbl_city: "City", lbl_need: "Support Need", lbl_scale: "Facility Scale", btn_match: "Find Best Available Match",
    map_kicker: "2D, 3D & GOOGLE MAPS STUDIO", map_title: "Interactive Map, 2D Blueprints & 3D Network",
    mode_2d_map: "2D Map", mode_google_map: "Google Map", mode_3d_map: "3D Network", mode_2d_plan: "2D Floorplan", mode_3d_bldg: "3D Building",
    lbl_inspect_bldg: "INSPECT FACILITY STRUCTURE:", btn_reset_city: "All Cities",
    integrity_note: "All 36 facility names, addresses, coordinates & helplines are verified from PBM, Edhi, Saylani, Chhipa, Alkhidmat & Social Welfare records. Live bed counts & bookings run locally in browser storage (Supabase ready).",
    dir_kicker: "COMPLETE MUNICIPAL & NGO REGISTRY", dir_title: "Shelters, Panahgahs & Support Centers", lbl_free_only: "Free Beds Only", btn_grid: "Grid View", btn_table: "Table View",
    ledger_kicker: "SIMULATED AUDIT & ANALYTICS", ledger_title: "Resource Distribution & Demo Capacity", ledger_alloc_title: "City-Wise Bed Utilization (Demo Data)",
    ledger_alloc_sub: "Updates dynamically when beds are booked, cancelled, or adjusted in Officer Console.", ledger_cat_title: "Welfare Resource Split", ledger_cat_sub: "Target operational allocation across 4 community pillars.",
    urgent_kicker: "COMMUNITY RAPID EXCHANGE (DEMO)", urgent_title: "Urgent Blood, Medicine & Ration Alerts", btn_post_urgent: "+ Post Urgent Need",
    track_kicker: "END-TO-END ACCOUNTABILITY", track_title: "Track, Cancel or Print QR Aid Pass",
    track_desc: "Every booking or waitlist request receives a unique verification token. Check progress, cancel a booking to free the bed, or print a scannable QR Aid Pass.", track_btn: "Verify Status",
    contrib_kicker: "CIVIC PARTICIPATION", contrib_title: "Register as a Field Volunteer or Pledge Supplies",
    vol_form_title: "Field Volunteer Registration", vol_form_sub: "Join a city hub for shelter support or ration verification.", btn_vol_submit: "Register Volunteer Profile",
    pledge_form_title: "Direct Essential Supplies Pledge", pledge_form_sub: "Commit winter blankets, ration packs, or medical kits.", btn_pledge_submit: "Commit Supply Pledge"
  },
  ur: {
    brand_sub: "فلاحی کمانڈ سسٹم", nav_map: "نقشے و 3D", nav_shelters: "پناہ گاہیں", nav_ledger: "اعدادوشمار", nav_urgent: "فوری امداد", nav_tracker: "ٹریکنگ",
    btn_account: "اکاؤنٹ", btn_officer: "آفیسر", btn_sos: "SOS 115", btn_request: "+ امداد",
    hero_title_1: "ہر پناہ گاہ اور مستحق خاندان کے لیے", hero_title_2: "شفاف فلاحی نیٹ ورک۔",
    hero_desc: "ایدھی ولیج، سیلانی، PBM پناہ گاہوں اور دارالامان کا مکمل نظام — گوگل میپس ڈائریکشنز، GPS قریبی شیلٹر، 2D/3D عمارتوں اور QR ایڈ پاس کے ساتھ۔",
    hero_btn_1: "شیلٹر بیڈ / امداد بک کریں ←", hero_btn_gps: "📍 قریبی شیلٹر (GPS)", hero_btn_2: "2D / 3D اور گوگل میپ",
    kpi_beds: "خالی بیڈز (ڈیمو)", kpi_families: "خاندانوں کی مدد", kpi_volunteers: "مقامی رضاکار", kpi_verify: "تصدیق کا وقت",
    tab_match: "اسمارٹ میچ AI", tab_feed: "ڈیمو فیلڈ لاگ", match_sub: "بیڈز، ضرورت اور GPS فاصلے کے مطابق بہترین مرکز:", demo_notice: "پروٹوٹائپ لاگ (مقامی براؤزر ڈیٹا)",
    lbl_city: "شہر", lbl_need: "ضرورت", lbl_scale: "مرکز کا سائز", btn_match: "بہترین مرکز تلاش کریں",
    map_kicker: "2D، 3D اور گوگل میپس اسٹوڈیو", map_title: "انٹرایکٹو نقشہ، 2D فلور پلان اور 3D نیٹ ورک",
    mode_2d_map: "2D نقشہ", mode_google_map: "گوگل میپ", mode_3d_map: "3D نیٹ ورک", mode_2d_plan: "2D فلور پلان", mode_3d_bldg: "3D عمارت",
    lbl_inspect_bldg: "عمارت منتخب کریں:", btn_reset_city: "تمام شہر",
    integrity_note: "تمام 36 مراکز کے نام، پتے اور ہیلپ لائن نمبرز PBM، ایدھی، سیلانی، چھیپا، الخدمت اور سوشل ویلفیئر ریکارڈ سے مصدقہ ہیں۔ لائیو بیڈز ابھی لوکل براؤزر میں چلتی ہیں۔",
    dir_kicker: "مکمل شہری و این جی او فہرست", dir_title: "پناہ گاہیں، شیلٹرز اور امدادی مراکز", lbl_free_only: "صرف خالی بیڈز", btn_grid: "کارڈ ویو", btn_table: "ٹیبل ویو",
    ledger_kicker: "ڈیمو آڈٹ اور اعدادوشمار", ledger_title: "شہروں کے لحاظ سے بیڈز کی تقسیم", ledger_alloc_title: "شہروں میں بیڈز کی صورتحال",
    ledger_alloc_sub: "بکنگ، منسوخی یا آفیسر کنسول میں تبدیلی کے ساتھ ہی اعدادوشمار اپڈیٹ ہوتے ہیں۔", ledger_cat_title: "فلاحی وسائل کی تقسیم", ledger_cat_sub: "چار بنیادی شعبوں میں وسائل کا تناسب۔",
    urgent_kicker: "فوری کمیونٹی مدد (ڈیمو)", urgent_title: "ہنگامی خون، ادویات اور راشن کی اپیلیں", btn_post_urgent: "+ فوری اپیل پوسٹ کریں",
    track_kicker: "مکمل شفافیت", track_title: "بکنگ ٹریک کریں، منسوخ کریں یا QR پاس پرنٹ کریں",
    track_desc: "ہر بکنگ یا ویٹ لسٹ درخواست کو منفرد QR ٹوکن ملتا ہے۔ اسٹیٹس چیک کریں یا پاس پرنٹ کریں۔", track_btn: "اسٹیٹس چیک کریں",
    contrib_kicker: "کمیونٹی شمولیت", contrib_title: "بطور رضاکار شامل ہوں یا سامان عطیہ کریں",
    vol_form_title: "فیلڈ رضاکار رجسٹریشن", vol_form_sub: "اپنے شہر کی پناہ گاہ یا راشن ڈیسک کے لیے رضاکار بنیں۔", btn_vol_submit: "رضاکار پروفائل رجسٹر کریں",
    pledge_form_title: "راشن اور ضروری سامان کا عطیہ", pledge_form_sub: "کمبل، راشن پیکج یا طبی کٹس فراہم کریں۔", btn_pledge_submit: "عطیہ کی تصدیق کریں"
  }
};

// 3. Verified 36 Facilities
const defaultFacilities = [
  { id: 1, name: "Edhi Village & Apna Ghar Complex", city: "Karachi", category: "Shelter", scale: "Large", address: "Super Highway, Near DHA City / Scheme 33, Karachi", lat: 24.9855, lng: 67.1520, totalBeds: 450, occupiedBeds: 382, contact: "021-32413232 / 115", amenities: ["24/7 Stay", "Meals", "Medical Wing", "Elderly Care"] },
  { id: 2, name: "Saylani Central Welfare & Panahgah", city: "Karachi", category: "Shelter", scale: "Large", address: "A-25, Bahadurabad Chowrangi, Karachi", lat: 24.8812, lng: 67.0681, totalBeds: 140, occupiedBeds: 108, contact: "021-111-729-526", amenities: ["Overnight Stay", "Dastarkhwan", "Job Bank"] },
  { id: 3, name: "Chhipa Welfare HQ & Shelter Home", city: "Karachi", category: "Shelter", scale: "Large", address: "Plot ZC-5, Sector 8/A, FTC Bridge, Shahrah-e-Faisal, Karachi", lat: 24.8594, lng: 67.0558, totalBeds: 120, occupiedBeds: 86, contact: "021-111-921-020 / 1020", amenities: ["Women Wing", "24/7 Security", "Chhipa Kitchen"] },
  { id: 4, name: "Edhi Head Office & Mithadar Home", city: "Karachi", category: "Shelter", scale: "Large", address: "Sarafa Bazar, Boulton Market, Mithadar, Karachi", lat: 24.8529, lng: 66.9985, totalBeds: 180, occupiedBeds: 149, contact: "021-32413232 / 115", amenities: ["Destitute Care", "Ambulance Base", "Langar"] },
  { id: 5, name: "Edhi Home — North Karachi (Women Care)", city: "Karachi", category: "Shelter", scale: "Large", address: "Sector 11-A, North Karachi Township, Karachi", lat: 24.9746, lng: 67.0663, totalBeds: 110, occupiedBeds: 92, contact: "021-32413232 / 115", amenities: ["Women Care", "Medical Care", "Bedding"] },
  { id: 6, name: "PBM Panahgah — Sohrab Goth", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 53, Sukhyo Burfat Scheme-33, Deh Bhatti Amar, Malir", lat: 24.9482, lng: 67.0875, totalBeds: 60, occupiedBeds: 41, contact: "0333-4657779", amenities: ["Laborer Stay", "Breakfast & Dinner", "Hot Water"] },
  { id: 7, name: "PBM Panahgah — Korangi Town", city: "Karachi", category: "Shelter", scale: "Small", address: "Plot 110, 31-E Lucknow Coop. Society, Near VIP Hall, Korangi No. 1", lat: 24.8355, lng: 67.1292, totalBeds: 55, occupiedBeds: 38, contact: "0303-3755188", amenities: ["Daily Wagers", "Clean Beds", "Meals"] },
  { id: 8, name: "PBM Panahgah — Lyari Town", city: "Karachi", category: "Shelter", scale: "Small", address: "Plot 205, Mirza Adam Khan Rd, Bakra Peeri, Bakra Mandi Chowk, Lyari", lat: 24.8719, lng: 66.9904, totalBeds: 50, occupiedBeds: 34, contact: "0323-2589438", amenities: ["Night Shelter", "Ration Desk", "Washrooms"] },
  { id: 9, name: "PBM Panahgah — Orangi Town", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 128, St 1, Sector 4/F, Khyber Colony, Orangi Town", lat: 24.9410, lng: 66.9942, totalBeds: 45, occupiedBeds: 29, contact: "0336-3353153", amenities: ["Local Stay", "2x Meals", "CNIC Check"] },
  { id: 10, name: "PBM Panahgah — New Karachi Baradari", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 156, Sector 11-A, Baradari, New Karachi", lat: 24.9804, lng: 67.0648, totalBeds: 40, occupiedBeds: 26, contact: "021-99334045", amenities: ["Family Transit", "Meals", "Security"] },
  { id: 11, name: "Edhi Home — Qasba Colony (Elderly Care)", city: "Karachi", category: "Shelter", scale: "Small", address: "Qasba Colony, SITE Town, Karachi", lat: 24.9225, lng: 67.0052, totalBeds: 65, occupiedBeds: 51, contact: "021-32413232 / 115", amenities: ["Elderly Wing", "Medical Aid", "Meals"] },
  { id: 12, name: "Edhi Female Child Home — Clifton", city: "Karachi", category: "Shelter", scale: "Small", address: "Block 2, Marine Promenade, Clifton, Karachi", lat: 24.8138, lng: 67.0226, totalBeds: 75, occupiedBeds: 61, contact: "021-32413232 / 115", amenities: ["Child Care", "Schooling", "Meals"] },
  { id: 13, name: "Saylani Health & Diagnostic Complex", city: "Karachi", category: "Medical", scale: "Service", address: "A-25, Bahadurabad Chowrangi, Karachi", lat: 24.8819, lng: 67.0695, totalBeds: 0, occupiedBeds: 0, contact: "021-111-729-526", amenities: ["Free OPD", "Lab & X-Ray", "Mother & Child"] },
  { id: 14, name: "Saylani Mass IT Training (SMIT) & IT Park", city: "Karachi", category: "Education", scale: "Service", address: "Zaitoon Ashraf IT Park, Mahmoodabad Rd & Gulshan Campus, Karachi", lat: 24.8647, lng: 67.0751, totalBeds: 0, occupiedBeds: 0, contact: "021-111-729-526", amenities: ["Web & AI Courses", "100% Free", "Job Bank"] },

  { id: 15, name: "Lahore Railway Station Panahgah", city: "Lahore", category: "Shelter", scale: "Large", address: "Station Chowk, Naulakha Gate, Lahore", lat: 31.5762, lng: 74.3318, totalBeds: 130, occupiedBeds: 109, contact: "1122 / Welfare Desk", amenities: ["Travelers", "Bedding", "2x Meals"] },
  { id: 16, name: "Edhi Zonal Home — Allama Iqbal Town", city: "Lahore", category: "Shelter", scale: "Large", address: "17-A Muslim Block, Allama Iqbal Town, Lahore", lat: 31.5126, lng: 74.2945, totalBeds: 140, occupiedBeds: 112, contact: "042-37806661 / 115", amenities: ["Destitute Care", "Ambulance 115", "Meals"] },
  { id: 17, name: "Dar-ul-Aman Social Welfare Shelter", city: "Lahore", category: "Shelter", scale: "Large", address: "Masjid Taqwa, Atta Bakhsh Road, Kamahan Village, Lahore", lat: 31.4398, lng: 74.3652, totalBeds: 110, occupiedBeds: 82, contact: "042-99232178 / 1043", amenities: ["Women Protection", "Legal Aid", "Skills"] },
  { id: 18, name: "Bilquis Edhi Home — Township", city: "Lahore", category: "Shelter", scale: "Large", address: "Street 2, Block 1, Sector C-2, Township, Lahore", lat: 31.4519, lng: 74.3072, totalBeds: 120, occupiedBeds: 94, contact: "042-35156363 / 115", amenities: ["Women Care", "Medical", "24/7 Staff"] },
  { id: 19, name: "Thokar Niaz Baig Transit Panahgah", city: "Lahore", category: "Shelter", scale: "Small", address: "Multan Road, Near Motorway Bus Terminal, Lahore", lat: 31.4716, lng: 74.2428, totalBeds: 80, occupiedBeds: 58, contact: "1122 / Welfare Desk", amenities: ["Night Stay", "2x Meals", "CCTV"] },
  { id: 20, name: "Badami Bagh & Lorry Adda Panahgah", city: "Lahore", category: "Shelter", scale: "Small", address: "General Bus Stand & Fruit Market, Badami Bagh, Lahore", lat: 31.5941, lng: 74.3163, totalBeds: 70, occupiedBeds: 52, contact: "1122 / Welfare Desk", amenities: ["Daily Wagers", "Warm Bedding", "Meals"] },
  { id: 21, name: "Edhi Men's Shelter — Gulberg", city: "Lahore", category: "Shelter", scale: "Small", address: "Gulberg-III, Lahore", lat: 31.5091, lng: 74.3490, totalBeds: 65, occupiedBeds: 49, contact: "042-37806661 / 115", amenities: ["Men Shelter", "Medical", "Meals"] },
  { id: 22, name: "Alkhidmat Markaz & Head Office — Lahore", city: "Lahore", category: "Food", scale: "Service", address: "106/M Block, Gulberg-III & 3km Khayaban-e-Jinnah, Lahore", lat: 31.4910, lng: 74.3471, totalBeds: 0, occupiedBeds: 0, contact: "042-38020222 / 0800-44448", amenities: ["Family Rashan", "Orphan Care", "Disaster Aid"] },
  { id: 23, name: "Alkhidmat Khawateen Trust & Clinics", city: "Lahore", category: "Medical", scale: "Service", address: "First Floor, 10-A, XX Block, DHA Phase III, Lahore", lat: 31.4694, lng: 74.3746, totalBeds: 0, occupiedBeds: 0, contact: "0322-8403990 / 0800-77778", amenities: ["Maternal Care", "Diagnostics", "Medicines"] },
  { id: 24, name: "Alkhidmat Central Punjab Youth & Ration", city: "Lahore", category: "Education", scale: "Service", address: "711, Block J-2, Johar Town, Lahore", lat: 31.4675, lng: 74.2736, totalBeds: 0, occupiedBeds: 0, contact: "042-35454320", amenities: ["Bano Qabil IT", "Scholarships", "Ration"] },

  { id: 25, name: "PBM Shelter Home — Sector G-9/4", city: "Islamabad", category: "Shelter", scale: "Large", address: "Green Belt, Sector G-9/4, Islamabad", lat: 33.6884, lng: 73.0365, totalBeds: 120, occupiedBeds: 94, contact: "0345-4497321", amenities: ["Model Panahgah", "2x Meals", "Heating"] },
  { id: 26, name: "Edhi Home — Sector H-8 (Women & Orphanage)", city: "Islamabad", category: "Shelter", scale: "Large", address: "Near Shifa International Hospital, Sector H-8, Islamabad", lat: 33.6752, lng: 73.0680, totalBeds: 110, occupiedBeds: 88, contact: "051-4435129", amenities: ["Orphanage", "Women Shelter", "Clinic"] },
  { id: 27, name: "PBM-Saylani Shelter — Faizabad Hub", city: "Islamabad", category: "Shelter", scale: "Small", address: "Faizabad, Iqbal Town / Khanna Pull, Islamabad", lat: 33.6632, lng: 73.0846, totalBeds: 90, occupiedBeds: 64, contact: "0321-5812851", amenities: ["Transit Travelers", "Hot Meals", "Washrooms"] },
  { id: 28, name: "Edhi Zonal Office & Relief — Aabpara", city: "Islamabad", category: "Shelter", scale: "Small", address: "Near Masjid-e-Shohada, Aabpara, Islamabad", lat: 33.7118, lng: 73.0872, totalBeds: 65, occupiedBeds: 46, contact: "051-2827844", amenities: ["Emergency Stay", "Ambulance 115", "Counseling"] },
  { id: 29, name: "PBM Shelter Home — Tarlai", city: "Islamabad", category: "Shelter", scale: "Small", address: "Near Shahzad Town Police Station, Opp. Rahat Bakers, Tarlai", lat: 33.6426, lng: 73.1456, totalBeds: 50, occupiedBeds: 31, contact: "0312-5699903", amenities: ["Suburban Shelter", "2x Meals", "Heating"] },
  { id: 30, name: "PBM Shelter Home — Tarnol Phattak", city: "Islamabad", category: "Shelter", scale: "Small", address: "Main Peshawar Road, Near Tarnol Railway Phattak, Islamabad", lat: 33.6524, lng: 72.9212, totalBeds: 45, occupiedBeds: 28, contact: "0342-8412167", amenities: ["GT Road Travelers", "Bedding", "Meals"] },
  { id: 31, name: "PBM Shelter Home — Bara Kahu", city: "Islamabad", category: "Shelter", scale: "Small", address: "1st Floor, HBL Plaza, Atthal Chowk, Murree Rd, Bara Kahu", lat: 33.7392, lng: 73.1806, totalBeds: 40, occupiedBeds: 24, contact: "0332-9246656", amenities: ["Hill-Route Transit", "Meals", "Heating"] },

  { id: 32, name: "KP Social Welfare Panahgah — Pajjagi Road", city: "Peshawar", category: "Shelter", scale: "Large", address: "Main Pajjagi Road, Peshawar", lat: 34.0274, lng: 71.5612, totalBeds: 284, occupiedBeds: 196, contact: "091-9211937", amenities: ["Largest KP Hub", "Hot Meals", "Medical"] },
  { id: 33, name: "Edhi Home & Orphanage — Hayatabad", city: "Peshawar", category: "Shelter", scale: "Large", address: "Phase 5, Near SNGPL Office, Hayatabad, Peshawar", lat: 33.9821, lng: 71.4342, totalBeds: 105, occupiedBeds: 79, contact: "091-5892769 / 115", amenities: ["Women Safe House", "Ambulance 115", "Meals"] },
  { id: 34, name: "KP Social Welfare Panahgah — Kohat Adda", city: "Peshawar", category: "Shelter", scale: "Small", address: "Kohat Bus Terminal, Peshawar", lat: 33.9725, lng: 71.5542, totalBeds: 60, occupiedBeds: 42, contact: "091-9211937", amenities: ["Travelers", "Night Stay", "2x Meals"] },
  { id: 35, name: "Alkhidmat Khawateen & Relief — Hayatabad", city: "Peshawar", category: "Shelter", scale: "Small", address: "Plot A-106, Khyber Kallay, Ring Rd, Hayatabad, Peshawar", lat: 33.9912, lng: 71.4519, totalBeds: 50, occupiedBeds: 34, contact: "091-3096086", amenities: ["Family Support", "Orphan Care", "Ration"] },
  { id: 36, name: "Alkhidmat Hospital & Relief — Zaryab Colony", city: "Peshawar", category: "Medical", scale: "Service", address: "Sector-A, St 2, Muhallah Dar-ul-Islam, Main GT Rd, Zaryab Colony", lat: 34.0185, lng: 71.5882, totalBeds: 0, occupiedBeds: 0, contact: "091-2263651 / 0800-44448", amenities: ["Community OPD", "Family Rashan", "Disaster Relief"] }
];

const defaultFeed = [
  { time: "02:34 AM", text: "[Demo] 2 Night Beds assigned at PBM Panahgah — Lyari Town (Karachi)." },
  { time: "02:18 AM", text: "[Demo] O- Negative blood alert logged for Civil Hospital Trauma Ward." },
  { time: "01:52 AM", text: "[Demo] 14 Monthly Rashan packs cleared in Orangi Town." }
];

const defaultUrgent = [
  { id: 101, title: "Urgent O- Negative Blood (2 Bags)", type: "Blood Needed", city: "Karachi - Civil Hospital", contact: "021-99215740", status: "In Progress", ngoResponse: "Edhi Blood Desk Responding" },
  { id: 102, title: "Insulin & Cardiac Medicines (4 Families)", type: "Emergency Medicine", city: "Lahore - Gulberg Hub", contact: "042-38020222", status: "Pending", ngoResponse: "Alkhidmat Pharmacy Reviewing" },
  { id: 103, title: "15 Winter Blankets for Laborers", type: "Shelter Bed Urgent", city: "Islamabad - Tarnol Panahgah", contact: "0342-8412167", status: "Resolved", ngoResponse: "PBM Tarnol Delivered ✓" }
];

const defaultRequests = {
  "KHD-1001": { name: "Muhammad Tariq", phone: "0300-1122334", center: "Saylani Central Welfare & Panahgah", facilityId: 2, category: "Food & Monthly Ration", city: "Karachi", stage: 3, status: "Approved", note: "Ration approved at Bahadurabad Hub." },
  "KHD-1002": { name: "Ayesha Bibi", phone: "0333-5566778", center: "Edhi Home — Sector H-8 (Women & Orphanage)", facilityId: 26, category: "Shelter Bed / Panahgah", city: "Islamabad", stage: 4, status: "Checked-In", note: "Family wing bed allocated and meals active." },
  "KHD-1003": { name: "Nazeer Ahmed", phone: "0321-4455667", center: "Lahore Railway Station Panahgah", facilityId: 15, category: "Shelter Bed / Panahgah", city: "Lahore", stage: 2, status: "Verifying", note: "Volunteer verifying details." }
};

const defaultVolunteers = [
  { id: 1001, name: "Bilal Ahmed", city: "Karachi", role: "Ration Verification", phone: "0300-1122334", verified: true, time: "Preset Demo" },
  { id: 1002, name: "Sanaullah Khan", city: "Peshawar", role: "Shelter Night Desk", phone: "0333-5566778", verified: false, time: "Preset Demo" }
];

const defaultPledges = [
  { donor: "Al-Noor Traders", phone: "0321-4455667", item: "Monthly Family Ration Pack", qty: 15, hub: "Karachi (Mithadar / Lyari / Korangi)", time: "Preset Demo" }
];

const defaultUsers = [{ name: "Demo Citizen", phone: "0300-1122334", role: "Citizen", city: "Karachi", pin: "1234" }];
const defaultWaitlist = [{ id: "WL-201", name: "Kamran Raza", phone: "0312-9988776", facilityId: 1, facilityName: "Edhi Village & Apna Ghar Complex", city: "Karachi", time: "Preset Demo" }];
const defaultStats = { families: 1842, volunteers: 428 };

// 4. State
let facilities = safeGetStorage("khidmat_facilities_v9", defaultFacilities);
if (!Array.isArray(facilities) || !facilities.length) facilities = JSON.parse(JSON.stringify(defaultFacilities));
let fieldFeed = safeGetStorage("khidmat_feed_v9", defaultFeed);
let urgentNeeds = safeGetStorage("khidmat_urgent_v9", defaultUrgent);
let savedRequests = safeGetStorage("khidmat_requests_v9", defaultRequests);
let savedVolunteers = safeGetStorage("khidmat_volunteers_v9", defaultVolunteers);
let savedPledges = safeGetStorage("khidmat_pledges_v9", defaultPledges);
let savedUsers = safeGetStorage("khidmat_users_v9", defaultUsers);
let waitlistQueue = safeGetStorage("khidmat_waitlist_v9", defaultWaitlist);
let currentUser = safeGetStorage("khidmat_current_user_v9", null);
let officerSession = safeGetStorage("khidmat_officer_session_v9", null);
let stats = safeGetStorage("khidmat_stats_v9", defaultStats);

let activeCity = "All";
let activeUrgentFilter = "All";
let currentView = "grid";
let currentTrackedId = "KHD-1001";
let lastFocusedElement = null;
let selectedFacilityId = null;
let inspectedFacilityId = 1;
let userCoords = null;
let currentLang = "en";

const searchInput = document.getElementById("searchInput");
const searchSuggestions = document.getElementById("searchSuggestions");
const trackingIdInput = document.getElementById("trackingIdInput");
const reqCenterInput = document.getElementById("reqCenter");
const reqCitySelect = document.getElementById("reqCity");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const scaleFilter = document.getElementById("scaleFilter");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const freeOnlyToggle = document.getElementById("freeOnlyToggle");
const servicesContainer = document.getElementById("servicesContainer");

const facilityModal = document.getElementById("facilityModal");
const requestModal = document.getElementById("requestModal");
const urgentModal = document.getElementById("urgentModal");
const accountModal = document.getElementById("accountModal");
const officerModal = document.getElementById("officerModal");
const passModal = document.getElementById("passModal");
const sosModal = document.getElementById("sosModal");
const allModals = [facilityModal, requestModal, urgentModal, accountModal, officerModal, passModal, sosModal].filter(Boolean);

// 5. Theme & Language
function applyTheme(t) {
  document.body.classList.toggle("dark-mode", t === "dark");
  setText("themeToggleBtn", t === "dark" ? "☀️" : "🌙");
  safeSetStorage("khidmat_theme_v9", t);
}
applyTheme(safeGetStorage("khidmat_theme_v9", "light"));
bindEl("themeToggleBtn", "click", () => applyTheme(document.body.classList.contains("dark-mode") ? "light" : "dark"));
bindEl("mobileThemeBtn", "click", () => {
  applyTheme(document.body.classList.contains("dark-mode") ? "light" : "dark");
  setDrawerOpen(false);
});

bindEl("langToggleBtn", "click", () => {
  currentLang = currentLang === "en" ? "ur" : "en";
  setText("langToggleBtn", currentLang === "en" ? "اردو" : "English");
  document.body.classList.toggle("rtl-mode", currentLang === "ur");
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ur" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (translations[currentLang][k]) el.textContent = translations[currentLang][k];
  });
  if (searchInput) {
    searchInput.placeholder = currentLang === "ur"
      ? "علاقہ، پناہ گاہ یا سڑک تلاش کریں..."
      : "Search area, shelter, road (e.g. Lyari, Thokar, G-9, Edhi, Kamahan)...";
  }
  updateAccountNavbarBtn();
  renderDirectory();
  runSmartMatch();
  showToast(currentLang === "ur" ? "ویب سائٹ اردو میں تبدیل ہو گئی ہے" : "Switched to English");
});

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileDrawer = document.getElementById("mobileDrawer");
function setDrawerOpen(open) {
  mobileDrawer?.classList.toggle("open", open);
  mobileMenuBtn?.setAttribute("aria-expanded", open ? "true" : "false");
}
bindEl("mobileMenuBtn", "click", () => setDrawerOpen(!mobileDrawer?.classList.contains("open")));
document.querySelectorAll(".mobile-nav-link").forEach((l) => l.addEventListener("click", () => setDrawerOpen(false)));
bindEl("mobileOfficerBtn", "click", () => { setDrawerOpen(false); openOfficerPortal(mobileMenuBtn); });
bindEl("mobileAccountBtn", "click", () => { setDrawerOpen(false); openAccountPortal(mobileMenuBtn); });
bindEl("mobileSosBtn", "click", () => { setDrawerOpen(false); openModal(sosModal, mobileMenuBtn); });

// 6. GPS
function getDistanceForFacility(f) {
  return userCoords && f.lat && f.lng ? haversineKm(userCoords.lat, userCoords.lng, f.lat, f.lng) : null;
}

function getNearestFacility() {
  if (!userCoords) return null;
  let best = null, bd = Infinity;
  facilities.forEach((f) => {
    const d = getDistanceForFacility(f);
    if (d !== null && d < bd) { bd = d; best = { facility: f, dist: d }; }
  });
  return best;
}

function applyCoords(coords, sim, scroll) {
  userCoords = coords;
  const n = getNearestFacility(), bar = document.getElementById("gpsStatusBar");
  if (bar) bar.classList.remove("hidden");
  if (n) {
    setHtml("gpsStatusText", `${sim ? "📍 City Reference" : "📍 Live GPS"} • Nearest: <strong>${esc(n.facility.name)}</strong> (${n.dist.toFixed(1)} km)`);
    const jb = document.getElementById("gpsJumpNearestBtn");
    if (jb) jb.onclick = () => openFacilityDetail(n.facility.id);
  }
  if (sortFilter) sortFilter.value = "nearest";
  if (!sim && document.getElementById("matchCity")) document.getElementById("matchCity").value = "Auto";
  renderDirectory();
  runSmartMatch();
  if (scroll) document.getElementById("directory")?.scrollIntoView({ behavior: "smooth" });
}

function detectUserGps(scroll = false) {
  const cc = {
    Karachi: { lat: 24.8607, lng: 67.0011 },
    Lahore: { lat: 31.5204, lng: 74.3587 },
    Islamabad: { lat: 33.6844, lng: 73.0479 },
    Peshawar: { lat: 34.0151, lng: 71.5249 }
  };
  if (!navigator.geolocation) {
    const c = activeCity !== "All" ? activeCity : "Karachi";
    applyCoords(cc[c], true, scroll);
    showToast(`Using ${c} center for distances.`);
    return;
  }
  showToast("Detecting GPS...");
  navigator.geolocation.getCurrentPosition(
    (p) => {
      applyCoords({ lat: p.coords.latitude, lng: p.coords.longitude }, false, scroll);
      showToast("GPS distances calculated!");
    },
    () => {
      const c = activeCity !== "All" ? activeCity : "Karachi";
      applyCoords(cc[c], true, scroll);
      showToast(`Using ${c} center for distances.`);
    },
    { enableHighAccuracy: true, timeout: 5000 }
  );
}

bindEl("heroNearestBtn", "click", () => detectUserGps(true));
bindEl("matchGpsBtn", "click", () => detectUserGps(false));
bindEl("findNearestMapBtn", "click", () => detectUserGps(false));
bindEl("gpsNearestDirBtn", "click", () => detectUserGps(false));

// 7. Hero Tabs & Smart Match
bindEl("tabMatchBtn", "click", () => {
  document.getElementById("tabMatchBtn")?.classList.add("active");
  document.getElementById("tabFeedBtn")?.classList.remove("active");
  document.getElementById("tabMatchBody")?.classList.remove("hidden");
  document.getElementById("tabFeedBody")?.classList.add("hidden");
});

bindEl("tabFeedBtn", "click", () => {
  document.getElementById("tabFeedBtn")?.classList.add("active");
  document.getElementById("tabMatchBtn")?.classList.remove("active");
  document.getElementById("tabFeedBody")?.classList.remove("hidden");
  document.getElementById("tabMatchBody")?.classList.add("hidden");
});

function generateUniqueToken() {
  let t = "", a = 0;
  do {
    t = `KHD-${Math.floor(1000 + Math.random() * 8999)}${String.fromCharCode(65 + ((Date.now() + a) % 26))}`;
    a++;
  } while (savedRequests[t] && a < 50);
  return t;
}

function pushFeed(text) {
  fieldFeed.unshift({ time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text });
  if (fieldFeed.length > 15) fieldFeed.pop();
  safeSetStorage("khidmat_feed_v9", fieldFeed);
  renderFeed();
}

function renderFeed() {
  setHtml("fieldFeedList", fieldFeed.map((f) => `<div class="feed-item-dark"><span class="feed-time">[${esc(f.time)}]</span>${esc(f.text)}</div>`).join(""));
}

function runSmartMatch() {
  const c = document.getElementById("matchCity")?.value || "Karachi";
  const n = document.getElementById("matchNeed")?.value || "Shelter";
  const s = document.getElementById("matchScale")?.value || "Any";
  const scored = facilities
    .filter((f) => c === "Auto" || f.city === c)
    .map((f) => {
      let sc = 45, rs = [];
      if (f.category === n) { sc += 28; rs.push(n); }
      else if (n === "Food" && f.category === "Shelter") { sc += 18; rs.push("Meals"); }
      const free = Math.max(0, f.totalBeds - f.occupiedBeds);
      if (f.totalBeds === 0) { sc += 12; rs.push("Walk-in"); }
      else if (free > 0) { sc += Math.min(20, Math.round((free / f.totalBeds) * 35)); rs.push(`${free} Beds`); }
      else { sc -= 25; rs.push("Waitlist"); }
      if (s === "Any" || f.scale === s) sc += 8;
      const d = getDistanceForFacility(f);
      if (d !== null) { sc += d < 10 ? 15 : d < 30 ? 8 : 0; rs.unshift(`${d.toFixed(1)} km`); }
      return { fac: f, score: Math.max(20, Math.min(99, sc)), rs, free };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  setHtml("matchResults", scored.map(({ fac, score, rs, free }) => {
    const full = fac.totalBeds > 0 && free <= 0;
    return `<div class="match-card"><div><span class="match-score-pill">${score}% MATCH • ${esc(rs.slice(0, 2).join(" • "))}</span><strong>${esc(fac.name)}</strong><small>${esc(fac.address)}</small></div><button type="button" class="btn ${full ? "btn-amber" : "btn-glow"} btn-xs" onclick="openBookingFor(${fac.id}, this)">${full ? "Waitlist" : "Book"}</button></div>`;
  }).join(""));
}
bindEl("runMatchBtn", "click", runSmartMatch);

// 8. 2D & 3D Structure Engine + Google Maps Embed
function create3DSceneController(canvasEl, sceneType, getModalFacility) {
  if (!canvasEl) return { rotateBy() {}, zoomBy() {}, toggleAuto() { return false; }, reset() {}, destroy() {} };
  let rotY = sceneType === "network" ? -0.58 : -0.68;
  let rotX = sceneType === "network" ? 0.56 : 0.48;
  let zoom = 1, autoRotate = true, drag = false, moved = 0, lx = 0, ly = 0, t = 0, hits = [], raf = null;

  function proj(x, y, z, w, h) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const cx = Math.cos(rotX), sx = Math.sin(rotX), y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const s = (560 * zoom) / Math.max(80, 480 + z2);
    return { sx: w / 2 + x1 * s, sy: h / 2 + y2 * s, z: z2 };
  }

  function box(cx, cy, cz, bw, bh, bd, c) {
    const hw = bw / 2, hh = bh / 2, hd = bd / 2;
    const pts = [
      [cx - hw, cy - hh, cz - hd], [cx + hw, cy - hh, cz - hd], [cx + hw, cy - hh, cz + hd], [cx - hw, cy - hh, cz + hd],
      [cx - hw, cy + hh, cz - hd], [cx + hw, cy + hh, cz - hd], [cx + hw, cy + hh, cz + hd], [cx - hw, cy + hh, cz + hd]
    ];
    return [[0, 1, 2, 3, c.top], [3, 2, 6, 7, c.front], [1, 0, 4, 5, c.back], [0, 3, 7, 4, c.left], [2, 1, 5, 6, c.right]]
      .map(([a, b, d, e, col]) => ({ idx: [a, b, d, e], color: col, stroke: c.edge, pts }));
  }

  function draw(ctx, faces, w, h) {
    const pr = faces
      .map((f) => {
        const p = f.idx.map((i) => proj(...f.pts[i], w, h));
        const cr = (p[1].sx - p[0].sx) * (p[2].sy - p[0].sy) - (p[1].sy - p[0].sy) * (p[2].sx - p[0].sx);
        return { p, z: (p[0].z + p[1].z + p[2].z + p[3].z) / 4, cr, color: f.color, stroke: f.stroke };
      })
      .sort((a, b) => b.z - a.z);
    for (const f of pr) {
      if (f.cr <= 0) continue;
      ctx.beginPath();
      ctx.moveTo(f.p[0].sx, f.p[0].sy); ctx.lineTo(f.p[1].sx, f.p[1].sy);
      ctx.lineTo(f.p[2].sx, f.p[2].sy); ctx.lineTo(f.p[3].sx, f.p[3].sy);
      ctx.closePath();
      ctx.fillStyle = f.color; ctx.fill();
      if (f.stroke) { ctx.strokeStyle = f.stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }
  }

  function grid(ctx, w, h) {
    ctx.strokeStyle = "rgba(56,189,248,0.14)";
    ctx.lineWidth = 1;
    for (let i = -160; i <= 160; i += 32) {
      const a = proj(i, 48, -160, w, h), b = proj(i, 48, 160, w, h);
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      const c = proj(-160, 48, i, w, h), d = proj(160, 48, i, w, h);
      ctx.beginPath(); ctx.moveTo(c.sx, c.sy); ctx.lineTo(d.sx, d.sy); ctx.stroke();
    }
  }

  function frame() {
    try {
      if (!canvasEl || canvasEl.offsetParent === null) { raf = requestAnimationFrame(frame); return; }
      const rc = canvasEl.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rc.width)), h = Math.max(220, Math.floor(rc.height));
      if (canvasEl.width !== Math.floor(w * dpr) || canvasEl.height !== Math.floor(h * dpr)) {
        canvasEl.width = Math.floor(w * dpr);
        canvasEl.height = Math.floor(h * dpr);
      }
      const ctx = canvasEl.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (autoRotate && !drag) rotY += 0.0045;
      t += 0.016;
      grid(ctx, w, h);

      if (sceneType === "network") {
        const cd = {
          Karachi: { x: -105, z: 95, t: "#38BDF8", s: "#0284C7", d: "#0369A1" },
          Lahore: { x: 85, z: 10, t: "#A78BFA", s: "#7C3AED", d: "#5B21B6" },
          Islamabad: { x: 40, z: -85, t: "#34D399", s: "#059669", d: "#047857" },
          Peshawar: { x: -55, z: -105, t: "#FBBF24", s: "#D97706", d: "#B45309" }
        };
        const sm = {}; Object.keys(cd).forEach((k) => (sm[k] = { tot: 0, occ: 0, cnt: 0 }));
        facilities.forEach((f) => { if (sm[f.city]) { sm[f.city].tot += f.totalBeds; sm[f.city].occ += f.occupiedBeds; sm[f.city].cnt++; } });
        const faces = []; hits = [];
        Object.entries(cd).forEach(([city, cfg]) => {
          const st = sm[city], th = Math.max(36, Math.min(130, st.tot * 0.095));
          const oh = th * (st.tot ? st.occ / st.tot : 0.7), fh = Math.max(8, th - oh);
          faces.push(...box(cfg.x, 45, cfg.z, 46, 6, 46, { top: "#1E293B", front: "#1E293B", back: "#0F172A", left: "#1E293B", right: "#0F172A", edge: "rgba(255,255,255,0.2)" }));
          faces.push(...box(cfg.x, 42 - oh / 2, cfg.z, 28, oh, 28, { top: cfg.t, front: cfg.s, back: cfg.d, left: cfg.s, right: cfg.d, edge: "rgba(255,255,255,0.25)" }));
          faces.push(...box(cfg.x, 42 - oh - fh / 2, cfg.z, 24, fh, 24, { top: "#6EE7B7", front: "#10B981", back: "#059669", left: "#34D399", right: "#047857", edge: "rgba(255,255,255,0.5)" }));
          const tp = proj(cfg.x, 30 - th, cfg.z, w, h), bp = proj(cfg.x, 48, cfg.z, w, h);
          hits.push({ city, x: tp.sx, y: (tp.sy + bp.sy) / 2, r: 34, lx: tp.sx, ly: tp.sy - 6, free: st.tot - st.occ, hubs: st.cnt, col: cfg.t });
        });
        draw(ctx, faces, w, h);
        [["Karachi", "Lahore", "#38BDF8"], ["Lahore", "Islamabad", "#A78BFA"], ["Islamabad", "Peshawar", "#34D399"]].forEach(([f, to, col], i) => {
          const a = cd[f], b = cd[to];
          ctx.beginPath();
          for (let k = 0; k <= 20; k++) {
            const u = k / 20, p = proj(a.x + (b.x - a.x) * u, 28 - Math.sin(u * Math.PI) * 58, a.z + (b.z - a.z) * u, w, h);
            if (k === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
          }
          ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
          const pt = (t * 0.35 + i * 0.3) % 1;
          const pp = proj(a.x + (b.x - a.x) * pt, 28 - Math.sin(pt * Math.PI) * 58, a.z + (b.z - a.z) * pt, w, h);
          ctx.beginPath(); ctx.arc(pp.sx, pp.sy, 3.5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
        });
        ctx.textAlign = "center";
        hits.forEach((hb) => {
          const sel = activeCity === hb.city, rx = hb.lx - 52, ry = hb.ly - 30;
          drawRoundRectPath(ctx, rx, ry, 104, 30, 6);
          ctx.fillStyle = sel ? "#10B981" : "rgba(11,17,32,0.88)"; ctx.fill();
          ctx.strokeStyle = sel ? "#fff" : hb.col; ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "700 11px 'Plus Jakarta Sans',sans-serif"; ctx.fillText(hb.city, hb.lx, ry + 13);
          ctx.fillStyle = "#6EE7B7"; ctx.font = "700 9.5px 'JetBrains Mono',monospace"; ctx.fillText(`${hb.free} free • ${hb.hubs} hubs`, hb.lx, ry + 24);
        });
      } else {
        const fac = getModalFacility ? getModalFacility() : facilities.find((x) => x.id === inspectedFacilityId) || facilities[0];
        if (fac) {
          const tb = fac.totalBeds || 0, or = tb > 0 ? fac.occupiedBeds / tb : 0.45;
          const mh = fac.scale === "Large" ? 78 : 52, wh = fac.scale === "Large" ? 54 : 36;
          const faces = [
            ...box(0, 45, 0, 220, 6, 170, { top: "#1E293B", front: "#0F172A", back: "#0F172A", left: "#1E293B", right: "#0F172A", edge: "rgba(56,189,248,0.28)" }),
            ...box(-10, 42 - mh / 2, -32, 130, mh, 52, { top: "#334155", front: "#0EA5E9", back: "#0369A1", left: "#0284C7", right: "#075985", edge: "rgba(255,255,255,0.28)" }),
            ...box(-25, 40 - mh, -32, 54, 4, 28, { top: "#1D4ED8", front: "#1E40AF", back: "#1E3A8A", left: "#1E40AF", right: "#1E3A8A", edge: "rgba(147,197,253,0.65)" }),
            ...box(-58, 42 - wh / 2, 34, 62, wh, 50, { top: "#A78BFA", front: "#8B5CF6", back: "#5B21B6", left: "#7C3AED", right: "#6D28D9", edge: "rgba(255,255,255,0.28)" }),
            ...box(58, 24, 30, 68, 36, 54, { top: "#34D399", front: "#10B981", back: "#047857", left: "#059669", right: "#065F46", edge: "rgba(255,255,255,0.3)" }),
            ...box(0, 32, 64, 34, 20, 22, { top: "#FBBF24", front: "#F59E0B", back: "#B45309", left: "#D97706", right: "#B45309", edge: "rgba(255,255,255,0.35)" })
          ];
          const sl = Math.min(8, Math.max(4, Math.round((tb || 40) / 15))), os = Math.round(sl * or);
          for (let i = 0; i < sl; i++) {
            const oc = i < os;
            faces.push(...box(-54 + i * 15, 38 - mh, -14, 9, 6, 8, {
              top: oc ? "#FB7185" : "#6EE7B7", front: oc ? "#F43F5E" : "#10B981", back: oc ? "#BE123C" : "#059669",
              left: oc ? "#E11D48" : "#10B981", right: oc ? "#9F1239" : "#047857", edge: "rgba(255,255,255,0.45)"
            }));
          }
          draw(ctx, faces, w, h);
          ctx.textAlign = "center";
          [
            { l: tb > 0 ? `Dormitory (${tb - fac.occupiedBeds} Free)` : "Main Block", x: -10, y: 22 - mh, z: -32, c: "#38BDF8" },
            { l: "Family / Women Wing", x: -58, y: 28 - wh, z: 34, c: "#C4B5FD" },
            { l: "Dastarkhwan & OPD", x: 58, y: -6, z: 30, c: "#6EE7B7" },
            { l: "CNIC Gate", x: 0, y: 14, z: 64, c: "#FCD34D" }
          ].forEach((z) => {
            const p = proj(z.x, z.y, z.z, w, h);
            ctx.font = "700 10px 'Plus Jakarta Sans',sans-serif";
            const tw = ctx.measureText(z.l).width + 14;
            drawRoundRectPath(ctx, p.sx - tw / 2, p.sy - 16, tw, 20, 5);
            ctx.fillStyle = "rgba(11,17,32,0.85)"; ctx.fill();
            ctx.strokeStyle = z.c; ctx.stroke();
            ctx.fillStyle = "#fff"; ctx.fillText(z.l, p.sx, p.sy - 3);
          });
        }
      }
    } catch (e) {}
    raf = requestAnimationFrame(frame);
  }

  canvasEl.addEventListener("pointerdown", (e) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; try { canvasEl.setPointerCapture(e.pointerId); } catch (er) {} });
  canvasEl.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.008;
    rotX = Math.max(0.18, Math.min(1.18, rotX + dy * 0.006));
    lx = e.clientX; ly = e.clientY;
  });
  canvasEl.addEventListener("pointerup", (e) => {
    if (!drag) return;
    drag = false;
    if (sceneType === "network" && moved < 8) {
      const r = canvasEl.getBoundingClientRect();
      const h = hits.find((hb) => Math.hypot(e.clientX - r.left - hb.x, e.clientY - r.top - hb.y) <= hb.r);
      if (h) selectCityTab(h.city);
    }
  });
  canvasEl.addEventListener("pointercancel", () => { drag = false; });
  raf = requestAnimationFrame(frame);
  return {
    rotateBy(d) { rotY += d; },
    zoomBy(f) { zoom = Math.max(0.65, Math.min(1.65, zoom * f)); },
    toggleAuto() { autoRotate = !autoRotate; return autoRotate; },
    reset() { rotY = sceneType === "network" ? -0.58 : -0.68; rotX = sceneType === "network" ? 0.56 : 0.48; zoom = 1; },
    destroy() { if (raf) cancelAnimationFrame(raf); }
  };
}

function render2DBlueprintSVG(fac, compact = false) {
  if (!fac) return "";
  const tot = fac.totalBeds || 0, free = Math.max(0, tot - fac.occupiedBeds);
  const pct = tot > 0 ? Math.round((fac.occupiedBeds / tot) * 100) : 0;
  const os = tot > 0 ? Math.round((fac.occupiedBeds / tot) * 24) : 0;
  let beds = "";
  for (let i = 0; i < 24; i++) {
    const bx = 46 + (i % 8) * 36, by = 64 + Math.floor(i / 8) * 28, oc = tot > 0 && i < os;
    beds += `<rect x="${bx}" y="${by}" width="26" height="16" rx="3" fill="${tot === 0 ? "#38BDF8" : oc ? "#F43F5E" : "#10B981"}" opacity="${tot === 0 ? 0.45 : oc ? 0.85 : 0.95}"/><rect x="${bx + 2}" y="${by + 2}" width="6" height="12" rx="1.5" fill="#fff" opacity="0.5"/>`;
  }
  const h = compact ? 220 : 340;
  return `<svg viewBox="0 0 640 ${h}" class="blueprint-svg" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="${h}" rx="10" fill="#081226"/><rect x="24" y="22" width="592" height="${h - 44}" rx="6" fill="rgba(15,23,42,0.75)" stroke="#38BDF8" stroke-width="2"/><rect x="34" y="34" width="310" height="${compact ? 116 : 140}" rx="4" fill="rgba(14,165,233,0.08)" stroke="#0EA5E9" stroke-width="1.5"/><text x="46" y="52" fill="#BAE6FD" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">${tot > 0 ? `ZONE A: DORMITORY (${free}/${tot} FREE • ${pct}% FULL)` : "ZONE A: WALK-IN SERVICE HALL"}</text>${beds}<rect x="356" y="34" width="248" height="${compact ? 116 : 140}" rx="4" fill="rgba(139,92,246,0.09)" stroke="#A78BFA" stroke-width="1.5"/><text x="368" y="52" fill="#DDD6FE" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">ZONE B: WOMEN &amp; FAMILY WING</text><text x="368" y="78" fill="rgba(255,255,255,0.75)" font-size="10.5">• Partitioned Family Cabins</text><text x="368" y="98" fill="rgba(255,255,255,0.75)" font-size="10.5">• 24/7 Female Warden &amp; Washrooms</text>${compact ? `<rect x="34" y="158" width="570" height="32" rx="4" fill="rgba(16,185,129,0.12)" stroke="#10B981"/><text x="46" y="178" fill="#6EE7B7" font-size="10.5" font-family="JetBrains Mono,monospace">ZONE C: DASTARKHWAN + MEDICAL OPD + CNIC DESK (${esc(fac.contact)})</text>` : `<rect x="34" y="186" width="210" height="120" rx="4" fill="rgba(16,185,129,0.09)" stroke="#10B981"/><text x="46" y="206" fill="#6EE7B7" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">ZONE C: DASTARKHWAN</text><text x="46" y="232" fill="rgba(255,255,255,0.75)" font-size="10.5">• 2x Daily Hot Meals &amp; Ration</text><rect x="256" y="186" width="180" height="120" rx="4" fill="rgba(244,63,94,0.08)" stroke="#FB7185"/><text x="268" y="206" fill="#FDA4AF" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">ZONE D: MEDICAL BAY</text><text x="268" y="232" fill="rgba(255,255,255,0.75)" font-size="10.5">• First Aid &amp; 115 Ambulance</text><rect x="448" y="186" width="156" height="120" rx="4" fill="rgba(245,158,11,0.1)" stroke="#FBBF24"/><text x="460" y="206" fill="#FDE68A" font-size="11" font-weight="700" font-family="JetBrains Mono,monospace">GATE &amp; CNIC DESK</text><text x="460" y="274" fill="#34D399" font-size="10" font-family="JetBrains Mono,monospace">■ Free <tspan fill="#F43F5E">■ Occupied</tspan></text>`}</svg>`;
}

const net3dCtrl = create3DSceneController(document.getElementById("canvas3dNetwork"), "network", null);
const bldg3dCtrl = create3DSceneController(document.getElementById("canvas3dBuilding"), "building", null);
bindEl("net3dRotLeft", "click", () => net3dCtrl.rotateBy(-0.4));
bindEl("net3dRotRight", "click", () => net3dCtrl.rotateBy(0.4));
bindEl("net3dZoomIn", "click", () => net3dCtrl.zoomBy(1.15));
bindEl("net3dZoomOut", "click", () => net3dCtrl.zoomBy(0.87));
bindEl("net3dResetBtn", "click", () => net3dCtrl.reset());
bindEl("net3dAutoBtn", "click", (e) => { e.target.textContent = `Auto: ${net3dCtrl.toggleAuto() ? "ON" : "OFF"}`; });
bindEl("bldg3dRotLeft", "click", () => bldg3dCtrl.rotateBy(-0.4));
bindEl("bldg3dRotRight", "click", () => bldg3dCtrl.rotateBy(0.4));
bindEl("bldg3dZoomIn", "click", () => bldg3dCtrl.zoomBy(1.15));
bindEl("bldg3dZoomOut", "click", () => bldg3dCtrl.zoomBy(0.87));
bindEl("bldg3dResetBtn", "click", () => bldg3dCtrl.reset());
bindEl("bldg3dAutoBtn", "click", (e) => { e.target.textContent = `Auto: ${bldg3dCtrl.toggleAuto() ? "ON" : "OFF"}`; });

const modeBtns = {
  "2d-map": document.getElementById("mode2dMapBtn"),
  "google-map": document.getElementById("modeGoogleMapBtn"),
  "3d-map": document.getElementById("mode3dMapBtn"),
  "2d-plan": document.getElementById("mode2dPlanBtn"),
  "3d-bldg": document.getElementById("mode3dBldgBtn")
};
const modeViews = {
  "2d-map": document.getElementById("view2dMapWrap"),
  "google-map": document.getElementById("viewGoogleMapWrap"),
  "3d-map": document.getElementById("view3dMapWrap"),
  "2d-plan": document.getElementById("view2dPlanWrap"),
  "3d-bldg": document.getElementById("view3dBldgWrap")
};
const structureShelterBar = document.getElementById("structureShelterBar");
const structureShelterSelect = document.getElementById("structureShelterSelect");

function populateStructureSelect() {
  if (!structureShelterSelect) return;
  structureShelterSelect.innerHTML = facilities.map((f) => `<option value="${f.id}">${esc(f.city)} — ${esc(f.name)}</option>`).join("");
  if (!facilities.some((f) => f.id === inspectedFacilityId) && facilities.length) inspectedFacilityId = facilities[0].id;
  structureShelterSelect.value = String(inspectedFacilityId);
}

function updateStructureViews() {
  const f = facilities.find((x) => x.id === inspectedFacilityId) || facilities[0];
  if (!f) return;
  const free = Math.max(0, f.totalBeds - f.occupiedBeds);
  setText("structureShelterMeta", f.totalBeds > 0 ? `${free} / ${f.totalBeds} Beds Free • ${f.city}` : `Walk-in Active • ${f.city}`);
  setText("bldg3dHudTitle", `3D STRUCTURE: ${f.name.toUpperCase()}`);
  setHtml("blueprintSvgContainer", render2DBlueprintSVG(f, false));
}

function updateGoogleMapSrc() {
  const fr = document.getElementById("googleMapFrame");
  if (!fr) return;
  const q = activeCity === "All" ? "Edhi Saylani Panahgah Shelter Pakistan" : `Shelter Panahgah Welfare ${activeCity} Pakistan`;
  fr.src = `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=${activeCity === "All" ? 5 : 11}&ie=UTF8&iwloc=&output=embed`;
}

window.setStructureMode = function (m) {
  Object.entries(modeBtns).forEach(([k, b]) => b?.classList.toggle("active", k === m));
  Object.entries(modeViews).forEach(([k, w]) => w?.classList.toggle("hidden", k !== m));
  structureShelterBar?.classList.toggle("hidden", m !== "2d-plan" && m !== "3d-bldg");
  if (m === "2d-plan" || m === "3d-bldg") updateStructureViews();
  if (m === "google-map") updateGoogleMapSrc();
};

window.openFull3dFor = function (id) {
  inspectedFacilityId = id;
  if (structureShelterSelect) structureShelterSelect.value = String(id);
  closeAllModals();
  window.setStructureMode("3d-bldg");
  document.getElementById("network-map")?.scrollIntoView({ behavior: "smooth" });
};

Object.entries(modeBtns).forEach(([m, b]) => b?.addEventListener("click", () => window.setStructureMode(m)));
bindEl("structureShelterSelect", "change", (e) => { inspectedFacilityId = parseInt(e.target.value, 10) || 1; updateStructureViews(); });

document.querySelectorAll(".map-node").forEach((n) => {
  const c = n.getAttribute("data-city-node");
  n.addEventListener("click", () => selectCityTab(c));
  n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCityTab(c); } });
});

// 9. Stats & Directory
function computeCityStats() {
  const cities = ["Karachi", "Lahore", "Islamabad", "Peshawar"];
  const dotCls = { Karachi: "dot-blue", Lahore: "dot-violet", Islamabad: "dot-emerald", Peshawar: "dot-amber" };
  const barCls = { Karachi: "fill-blue", Lahore: "fill-violet", Islamabad: "fill-emerald", Peshawar: "fill-amber" };
  const map = {}; let tb = 0, ob = 0;
  cities.forEach((c) => (map[c] = { count: 0, totalBeds: 0, occupied: 0 }));
  facilities.forEach((f) => {
    if (map[f.city]) {
      map[f.city].count++; map[f.city].totalBeds += f.totalBeds; map[f.city].occupied += f.occupiedBeds;
      tb += f.totalBeds; ob += f.occupiedBeds;
    }
  });
  const fb = tb - ob;
  setText("kpiFreeBeds", fb.toLocaleString());
  setText("statFamilies", stats.families.toLocaleString());
  setText("statVolunteers", stats.volunteers.toLocaleString());
  setText("ledgerTotalBeds", `MONITORING ${tb.toLocaleString()} DEMO BEDS`);
  setText("topSummaryText", `${facilities.length} VERIFIED FACILITIES • ${fb} DEMO FREE BEDS • PROTOTYPE`);
  setText("mapCountKarachi", `${map.Karachi.count} Hubs • Sindh`);
  setText("mapCountLahore", `${map.Lahore.count} Hubs • Punjab`);
  setText("mapCountIslamabad", `${map.Islamabad.count} Hubs • ICT`);
  setText("mapCountPeshawar", `${map.Peshawar.count} Hubs • KP`);

  setHtml("cityCapacityStrip", cities.map((c) => {
    const d = map[c], fr = d.totalBeds - d.occupied, p = d.totalBeds ? Math.round((d.occupied / d.totalBeds) * 100) : 0;
    return `<div class="city-mini-card" tabindex="0" role="button" onclick="selectCityTab('${c}')"><div class="city-mini-top"><strong>${c}</strong><span class="city-dot-badge"><span class="dot ${dotCls[c]}"></span> ${d.count} Hubs</span></div><div class="city-mini-stat mono-num">${fr} / ${d.totalBeds} beds free</div><div class="progress-track"><div class="progress-fill ${barCls[c]}" style="width:${p}%"></div></div></div>`;
  }).join(""));

  setHtml("cityTabs", ["All", ...cities].map((c) => `<button type="button" class="city-tab ${activeCity === c ? "active" : ""}" onclick="selectCityTab('${c}')">${c} (${c === "All" ? facilities.length : map[c].count})</button>`).join(""));

  setHtml("cityOccupancyBars", cities.map((c) => {
    const d = map[c], fr = d.totalBeds - d.occupied, p = d.totalBeds ? Math.round((d.occupied / d.totalBeds) * 100) : 0;
    return `<div class="alloc-row"><div class="alloc-label"><span>${c} (${d.occupied}/${d.totalBeds} occupied)</span><strong class="mono-num">${fr} Free (${p}%)</strong></div><div class="progress-track"><div class="progress-fill ${barCls[c]}" style="width:${p}%"></div></div></div>`;
  }).join(""));

  updateStructureViews();
}

window.selectCityTab = function (c) {
  activeCity = c;
  computeCityStats();
  if (!modeViews["google-map"]?.classList.contains("hidden")) updateGoogleMapSrc();
  if (servicesContainer) {
    servicesContainer.innerHTML = `<div class="facilities-grid">${[1, 2, 3].map(() => `<div class="skeleton-card"><div class="skeleton-line" style="width:40%;"></div><div class="skeleton-line" style="width:85%;height:18px;"></div><div class="skeleton-line" style="width:100%;height:26px;"></div></div>`).join("")}</div>`;
    setTimeout(renderDirectory, 120);
  }
  if (c !== "All") document.getElementById("directory")?.scrollIntoView({ behavior: "smooth" });
};

window.resetDirectoryFilters = function () {
  activeCity = "All";
  if (searchInput) searchInput.value = "";
  clearSearchBtn?.classList.add("hidden");
  if (scaleFilter) scaleFilter.value = "All";
  if (categoryFilter) categoryFilter.value = "All";
  if (sortFilter) sortFilter.value = "default";
  if (freeOnlyToggle) freeOnlyToggle.checked = false;
  computeCityStats();
  renderDirectory();
};

function getFilteredFacilities() {
  const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const sc = scaleFilter?.value || "All", ct = categoryFilter?.value || "All", sr = sortFilter?.value || "default", fo = freeOnlyToggle?.checked;
  const list = facilities.filter((f) =>
    (activeCity === "All" || f.city === activeCity) &&
    (sc === "All" || f.scale === sc) &&
    (ct === "All" || f.category === ct) &&
    (!fo || f.totalBeds - f.occupiedBeds > 0) &&
    (!q || f.name.toLowerCase().includes(q) || f.address.toLowerCase().includes(q) || f.city.toLowerCase().includes(q))
  );
  if (sr === "nearest" && userCoords) list.sort((a, b) => (getDistanceForFacility(a) ?? 9999) - (getDistanceForFacility(b) ?? 9999));
  else if (sr === "freeDesc") list.sort((a, b) => (b.totalBeds - b.occupiedBeds) - (a.totalBeds - a.occupiedBeds));
  else if (sr === "capDesc") list.sort((a, b) => b.totalBeds - a.totalBeds);
  else if (sr === "az") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function renderDirectory() {
  if (!servicesContainer) return;
  const list = getFilteredFacilities();
  if (!list.length) {
    servicesContainer.innerHTML = `<div class="empty-state-box"><h3>No Shelters Found</h3><button type="button" class="btn btn-glow btn-sm" onclick="resetDirectoryFilters()">Reset Filters</button></div>`;
    return;
  }
  if (currentView === "grid") {
    servicesContainer.innerHTML = `<div class="facilities-grid">${list.map((f) => {
      const fr = f.totalBeds - f.occupiedBeds, full = f.totalBeds > 0 && fr <= 0;
      const pct = f.totalBeds ? Math.round((f.occupiedBeds / f.totalBeds) * 100) : 0, d = getDistanceForFacility(f);
      return `<article class="facility-card"><div>
        <div class="facility-head"><div class="tag-row"><span class="tag-scale">${f.scale === "Large" ? "Large Hub" : f.scale === "Small" ? "Local Shelter" : "Support"}</span><span class="tag-cat cat-${esc(f.category)}">${esc(f.category)}</span>${d !== null ? `<span class="tag-dist">${d.toFixed(1)} km</span>` : ""}</div><span class="city-label">${esc(f.city)}</span></div>
        <button type="button" class="facility-title-btn" onclick="openFacilityDetail(${f.id}, this)">${esc(f.name)}</button>
        <p class="facility-address">${esc(f.address)}</p>
        <div class="facility-amenities">${(f.amenities || []).map((a) => `<span class="amenity-chip">${esc(a)}</span>`).join("")}</div>
        ${f.totalBeds > 0 ? `<div class="bed-meter"><div class="bed-meter-top"><span>Capacity: ${f.totalBeds}</span><span class="mono-num ${full ? "full-text" : ""}">${full ? "0 Free (Waitlist)" : `${fr} Free`}</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>` : `<div class="bed-meter"><div class="bed-meter-top"><span>Walk-in Service</span><span>Active Today</span></div></div>`}
      </div><div class="facility-footer"><span class="contact-mono">${esc(f.contact)}</span><div class="footer-btn-pair"><a class="btn btn-outline btn-xs" href="${getGoogleMapsUrl(f)}" target="_blank" rel="noopener">Map ↗</a><button type="button" class="btn btn-outline btn-xs" onclick="openFacilityDetail(${f.id}, this)">2D/3D</button><button type="button" class="btn ${full ? "btn-amber" : "btn-glow"} btn-xs" onclick="openBookingFor(${f.id}, this)">${f.totalBeds > 0 ? (full ? "Waitlist" : "Book Bed") : "Request"}</button></div></div></article>`;
    }).join("")}</div>`;
  } else {
    servicesContainer.innerHTML = `<div class="table-wrap"><table class="ops-table"><thead><tr><th>Facility</th><th>City</th><th>Beds</th><th>Helpline</th><th>Actions</th></tr></thead><tbody>${list.map((f) => {
      const fr = f.totalBeds - f.occupiedBeds, full = f.totalBeds > 0 && fr <= 0;
      return `<tr><td><button type="button" class="facility-title-btn" style="font-size:0.86rem;" onclick="openFacilityDetail(${f.id}, this)">${esc(f.name)}</button><small style="color:var(--muted);">${esc(f.address)}</small></td><td><strong>${esc(f.city)}</strong></td><td class="mono-num">${f.totalBeds > 0 ? (full ? "Waitlist" : `${fr}/${f.totalBeds}`) : "Walk-in"}</td><td class="mono-num">${esc(f.contact)}</td><td><div class="footer-btn-pair"><a class="btn btn-outline btn-xs" href="${getGoogleMapsUrl(f)}" target="_blank" rel="noopener">Map ↗</a><button type="button" class="btn ${full ? "btn-amber" : "btn-glow"} btn-xs" onclick="openBookingFor(${f.id}, this)">${full ? "Waitlist" : "Book"}</button></div></td></tr>`;
    }).join("")}</tbody></table></div>`;
  }
}

bindEl("searchInput", "input", () => {
  const v = searchInput.value.trim();
  clearSearchBtn?.classList.toggle("hidden", !v);
  if (searchSuggestions) {
    if (v.length < 2) searchSuggestions.classList.add("hidden");
    else {
      const q = v.toLowerCase();
      const h = facilities.filter((f) => f.name.toLowerCase().includes(q) || f.address.toLowerCase().includes(q) || f.city.toLowerCase().includes(q)).slice(0, 5);
      if (h.length) {
        searchSuggestions.innerHTML = h.map((x) => `<button type="button" class="suggestion-item" onclick="pickSearchSuggestion('${esc(x.name).replace(/'/g, "\\'")}')"><div><strong>${esc(x.name)}</strong><small>${esc(x.address)}</small></div><span class="tag-scale">${esc(x.city)}</span></button>`).join("");
        searchSuggestions.classList.remove("hidden");
      } else searchSuggestions.classList.add("hidden");
    }
  }
  renderDirectory();
});
window.pickSearchSuggestion = function (n) { if (searchInput) searchInput.value = n; clearSearchBtn?.classList.remove("hidden"); searchSuggestions?.classList.add("hidden"); renderDirectory(); };
document.addEventListener("click", (e) => { if (searchSuggestions && !e.target.closest(".search-field-wrap")) searchSuggestions.classList.add("hidden"); });
bindEl("clearSearchBtn", "click", () => { if (searchInput) searchInput.value = ""; clearSearchBtn?.classList.add("hidden"); searchSuggestions?.classList.add("hidden"); renderDirectory(); });
bindEl("scaleFilter", "change", renderDirectory); bindEl("categoryFilter", "change", renderDirectory);
bindEl("sortFilter", "change", renderDirectory); bindEl("freeOnlyToggle", "change", renderDirectory);
bindEl("viewGridBtn", "click", () => { currentView = "grid"; document.getElementById("viewGridBtn")?.classList.add("active"); document.getElementById("viewTableBtn")?.classList.remove("active"); renderDirectory(); });
bindEl("viewTableBtn", "click", () => { currentView = "table"; document.getElementById("viewTableBtn")?.classList.add("active"); document.getElementById("viewGridBtn")?.classList.remove("active"); renderDirectory(); });

// 10. Modals
let modal3dCtrl = null;
function openModal(el, tr = null) { if (!el) return; lastFocusedElement = tr || document.activeElement; el.classList.add("open"); document.body.style.overflow = "hidden"; }
function closeAllModals() {
  if (modal3dCtrl) { modal3dCtrl.destroy(); modal3dCtrl = null; }
  allModals.forEach((m) => m.classList.remove("open"));
  document.body.style.overflow = "";
  if (lastFocusedElement?.focus) { lastFocusedElement.focus(); lastFocusedElement = null; }
}
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllModals(); });
window.addEventListener("click", (e) => { if (allModals.includes(e.target)) closeAllModals(); });

window.openFacilityDetail = function (id, tr) {
  const f = facilities.find((x) => x.id === id);
  if (!f) return;
  if (modal3dCtrl) { modal3dCtrl.destroy(); modal3dCtrl = null; }
  const fr = f.totalBeds - f.occupiedBeds, full = f.totalBeds > 0 && fr <= 0, d = getDistanceForFacility(f);
  setText("facModalTag", `${f.city.toUpperCase()} • ${f.scale.toUpperCase()}${d !== null ? ` • ${d.toFixed(1)} KM` : ""}`);
  setText("facModalTitle", f.name); setText("facModalAddress", f.address);
  setHtml("facModalBody", `<div style="display:grid;gap:14px;"><div style="padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;"><div><small style="color:var(--muted);display:block;">Demo Bed Status</small><strong class="mono-num">${f.totalBeds > 0 ? (full ? "FULL (Waitlist)" : `${fr} / ${f.totalBeds} Free`) : "Walk-in Active"}</strong></div><a href="${getGoogleMapsUrl(f)}" target="_blank" rel="noopener" class="btn btn-outline btn-xs">Google Directions ↗</a></div><div class="modal-structure-box"><div class="modal-struct-bar"><span class="mono-text" style="color:#7DD3FC;">STRUCTURE PREVIEW</span><div class="modal-struct-tabs"><button type="button" class="modal-struct-tab active" id="modTab2d">2D Floorplan</button><button type="button" class="modal-struct-tab" id="modTab3d">3D Campus</button></div></div><div id="modView2d">${render2DBlueprintSVG(f, true)}</div><div id="modView3d" class="canvas-3d-wrap modal-canvas-wrap hidden"><canvas id="modalCanvas3d"></canvas></div></div><div class="facility-amenities">${(f.amenities || []).map((a) => `<span class="amenity-chip">${esc(a)}</span>`).join("")}</div><div style="font-size:0.86rem;"><strong>Helpline:</strong> <span class="mono-num">${esc(f.contact)}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-outline btn-sm" style="flex:1;" onclick="openFull3dFor(${f.id})">Open Full 3D Studio</button><button type="button" class="btn ${full ? "btn-amber" : "btn-glow"} btn-sm" style="flex:1.4;" onclick="closeAllModals();openBookingFor(${f.id});">${full ? "Join Waitlist" : "Reserve / Request"}</button></div></div>`);
  const m2 = document.getElementById("modTab2d"), m3 = document.getElementById("modTab3d"), v2 = document.getElementById("modView2d"), v3 = document.getElementById("modView3d");
  m2?.addEventListener("click", () => { m2.classList.add("active"); m3.classList.remove("active"); v2?.classList.remove("hidden"); v3?.classList.add("hidden"); });
  m3?.addEventListener("click", () => { m3.classList.add("active"); m2.classList.remove("active"); v3?.classList.remove("hidden"); v2?.classList.add("hidden"); if (!modal3dCtrl) modal3dCtrl = create3DSceneController(document.getElementById("modalCanvas3d"), "building", () => f); });
  openModal(facilityModal, tr);
};
bindEl("closeFacilityModal", "click", closeAllModals);

// 11. Urgent
document.querySelectorAll("[data-urg-filter]").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll("[data-urg-filter]").forEach((x) => x.classList.remove("active"));
  b.classList.add("active"); activeUrgentFilter = b.getAttribute("data-urg-filter"); renderUrgentNeeds();
}));

function renderUrgentNeeds() {
  const list = activeUrgentFilter === "All" ? urgentNeeds : urgentNeeds.filter((u) => u.type === activeUrgentFilter);
  const sc = { Pending: "status-badge-pending", "In Progress": "status-badge-progress", Resolved: "status-badge-resolved" };
  setHtml("urgentGrid", list.map((u) => {
    const st = u.status || "Pending";
    return `<article class="urgent-card"><div><div class="facility-head"><span class="tag-cat ${sc[st] || "status-badge-pending"}">${esc(st)}</span><span class="city-label">${esc(u.type)} • ${esc(u.city)}</span></div><h3>${esc(u.title)}</h3><p>Contact: <strong class="mono-num">${esc(u.contact)}</strong></p><span class="ngo-reply-chip">${esc(u.ngoResponse || "Awaiting NGO Response")}</span></div><div class="facility-footer"><span class="contact-mono">${st === "Resolved" ? "Closed ✓" : "Live Alert"}</span><div class="footer-btn-pair">${st === "Pending" ? `<button type="button" class="btn btn-amber btn-xs" onclick="advanceUrgent(${u.id}, 'In Progress')">Respond</button>` : ""}${st !== "Resolved" ? `<button type="button" class="btn btn-glow btn-xs" onclick="advanceUrgent(${u.id}, 'Resolved')">Resolved</button>` : ""}</div></div></article>`;
  }).join(""));
}
window.advanceUrgent = function (id, ns) {
  urgentNeeds = urgentNeeds.map((u) => (u.id === id ? { ...u, status: ns, ngoResponse: ns === "In Progress" ? "NGO Responding" : "Resolved ✓" } : u));
  safeSetStorage("khidmat_urgent_v9", urgentNeeds); renderUrgentNeeds(); showToast(`Alert -> ${ns}`);
};

// 12. Tracker & QR
function renderTracker(id) {
  const cid = id.trim().toUpperCase(); currentTrackedId = cid;
  const d = savedRequests[cid], p = document.getElementById("trackerResult"); if (!p) return;
  if (!d) { p.innerHTML = `<div class="tracker-head"><div><strong>Token Not Found: ${esc(cid)}</strong></div></div>`; return; }
  const cl = d.status === "Cancelled" || d.status === "Rejected";
  const st = [[1, "Request Logged", "Ticket registered."], [2, "Field Verification", "Volunteer verifying."], [3, "Bed / Aid Approved", "Allocation confirmed."], [4, "Checked-In", "Completed."]];
  p.innerHTML = `<div class="tracker-head"><div><strong class="mono-num">${esc(cid)} — ${esc(d.name)}</strong><p style="font-size:0.8rem;color:var(--muted);">${esc(d.center)} • ${esc(d.city)}</p></div><span class="status-chip">${esc(d.status || `Stage ${d.stage}/4`)}</span></div><div class="timeline">${st.map(([n, t, ds]) => `<div class="step ${!cl && d.stage >= n ? "done" : ""}"><div class="step-dot">${!cl && d.stage >= n ? "✓" : n}</div><div><strong>${t}</strong><small>${ds}</small></div></div>`).join("")}</div><div class="tracker-footer-actions"><span style="font-size:0.8rem;"><strong>Note:</strong> ${esc(d.note)}</span><div style="display:flex;gap:6px;">${!cl && d.stage < 4 ? `<button type="button" class="btn btn-outline btn-xs" onclick="cancelBooking('${esc(cid)}')">Cancel Booking</button>` : ""}<button type="button" class="btn btn-indigo btn-xs" onclick="openAidPass('${esc(cid)}', this)">QR Pass</button></div></div>`;
}
window.cancelBooking = function (id) {
  const r = savedRequests[id]; if (!r || r.status === "Cancelled") return;
  if (r.facilityId) { facilities = facilities.map((f) => (f.id === r.facilityId && f.occupiedBeds > 0 ? { ...f, occupiedBeds: f.occupiedBeds - 1 } : f)); safeSetStorage("khidmat_facilities_v9", facilities); }
  r.status = "Cancelled"; r.note = "Cancelled — bed freed."; savedRequests[id] = r; safeSetStorage("khidmat_requests_v9", savedRequests);
  computeCityStats(); renderDirectory(); runSmartMatch(); renderTracker(id); showToast(`Cancelled ${id}`);
};
bindEl("trackBtn", "click", () => { if (trackingIdInput?.value.trim()) renderTracker(trackingIdInput.value); });
bindEl("trackingIdInput", "keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); if (trackingIdInput.value.trim()) renderTracker(trackingIdInput.value); } });
document.querySelectorAll(".sample-chip[data-id]").forEach((c) => c.addEventListener("click", () => { if (trackingIdInput) trackingIdInput.value = c.dataset.id; renderTracker(c.dataset.id); }));
bindEl("myHistoryQuickBtn", "click", (e) => openAccountPortal(e.currentTarget));

window.openAidPass = function (id, tr) {
  const d = savedRequests[id]; if (!d) return;
  setHtml("aidPassBody", `<div class="pass-header-bar"><div><span style="font-size:0.65rem;color:#38BDF8;font-weight:700;">KHIDMATGRID QR PASS</span><div class="mono-num" style="font-size:1.25rem;font-weight:800;">${esc(id)}</div></div><span class="status-chip">${esc(d.status || `STAGE ${d.stage}`)}</span></div><div class="pass-body"><div class="pass-grid"><div><small>Beneficiary</small><strong>${esc(d.name)}</strong></div><div><small>City</small><strong>${esc(d.city)}</strong></div><div><small>Center</small><strong>${esc(d.center)}</strong></div><div><small>Category</small><strong>${esc(d.category)}</strong></div></div><div class="pass-perforation"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;"><div style="font-size:0.78rem;color:var(--muted);">${esc(d.note)}</div><div class="qr-box">${generateQrSvg(`${id}|${d.name}|${d.city}`)}</div></div><button type="button" class="btn btn-glow btn-full no-print" onclick="window.print()">Print / Save PDF</button></div>`);
  openModal(passModal, tr);
};

// 13. Account Portal
function updateAccountNavbarBtn() { setText("openAccountBtn", currentUser ? `👤 ${currentUser.name.split(" ")[0]}` : (currentLang === "ur" ? "اکاؤنٹ" : "Account")); }
function renderAccountModal() {
  const av = document.getElementById("accountAuthView"), pv = document.getElementById("accountProfileView"); if (!av || !pv) return;
  if (!currentUser) { av.classList.remove("hidden"); pv.classList.add("hidden"); return; }
  av.classList.add("hidden"); pv.classList.remove("hidden");
  setText("profDisplayName", currentUser.name); setText("profDisplayRole", currentUser.role); setText("profDisplayMeta", `${currentUser.phone} • ${currentUser.city}`);
  const cp = currentUser.phone.replace(/[\s-]/g, "");
  const reqs = Object.entries(savedRequests).filter(([, r]) => (r.phone || "").replace(/[\s-]/g, "") === cp || r.name.toLowerCase() === currentUser.name.toLowerCase());
  setHtml("personalHistoryList", reqs.map(([id, r]) => `<div class="officer-item"><div><strong class="mono-num">${esc(id)}</strong> — <strong>${esc(r.center)}</strong><p>${esc(r.status)}</p></div><button type="button" class="btn btn-indigo btn-xs" onclick="closeAllModals();openAidPass('${esc(id)}')">QR Pass</button></div>`).join("") || "<p>No bookings yet.</p>");
}
function openAccountPortal(tr) { renderAccountModal(); openModal(accountModal, tr); }
bindEl("openAccountBtn", "click", (e) => openAccountPortal(e.currentTarget));
bindEl("closeAccountModal", "click", closeAllModals);

function setAccTab(t) {
  ["accTabLogin", "accTabRegister", "accTabRecover"].forEach((i) => document.getElementById(i)?.classList.remove("active"));
  ["loginForm", "registerForm", "recoverForm"].forEach((i) => document.getElementById(i)?.classList.add("hidden"));
  if (t === "login") { document.getElementById("accTabLogin")?.classList.add("active"); document.getElementById("loginForm")?.classList.remove("hidden"); }
  else if (t === "register") { document.getElementById("accTabRegister")?.classList.add("active"); document.getElementById("registerForm")?.classList.remove("hidden"); }
  else { document.getElementById("accTabRecover")?.classList.add("active"); document.getElementById("recoverForm")?.classList.remove("hidden"); }
}
bindEl("accTabLogin", "click", () => setAccTab("login"));
bindEl("accTabRegister", "click", () => setAccTab("register"));
bindEl("accTabRecover", "click", () => setAccTab("recover"));
bindEl("demoCitizenQuickBtn", "click", () => { currentUser = savedUsers[0]; safeSetStorage("khidmat_current_user_v9", currentUser); updateAccountNavbarBtn(); renderAccountModal(); showToast("Signed in!"); });
bindEl("loginForm", "submit", (e) => {
  e.preventDefault(); const ph = document.getElementById("loginPhone").value.trim().replace(/[\s-]/g, ""), pin = document.getElementById("loginPin").value.trim();
  const u = savedUsers.find((x) => x.phone.replace(/[\s-]/g, "") === ph && x.pin === pin);
  if (!u) { showToast("Invalid credentials (Demo: 0300-1122334 / PIN: 1234)"); return; }
  currentUser = u; safeSetStorage("khidmat_current_user_v9", u); updateAccountNavbarBtn(); renderAccountModal(); showToast(`Welcome ${u.name}!`);
});
bindEl("registerForm", "submit", (e) => {
  e.preventDefault(); const ph = document.getElementById("regPhone").value.trim(); if (!isValidPkPhone(ph)) { showToast("Valid PK mobile required."); return; }
  const u = { name: document.getElementById("regName").value.trim(), role: document.getElementById("regRole").value, phone: ph, city: document.getElementById("regCity").value, pin: document.getElementById("regPin").value.trim() };
  savedUsers.push(u); safeSetStorage("khidmat_users_v9", savedUsers); currentUser = u; safeSetStorage("khidmat_current_user_v9", u);
  updateAccountNavbarBtn(); renderAccountModal(); e.target.reset(); showToast("Profile created!");
});
bindEl("recoverForm", "submit", (e) => {
  e.preventDefault(); const ph = document.getElementById("recPhone").value.trim().replace(/[\s-]/g, ""), np = document.getElementById("recNewPin").value.trim();
  let ok = false; savedUsers = savedUsers.map((u) => { if (u.phone.replace(/[\s-]/g, "") === ph) { ok = true; return { ...u, pin: np }; } return u; });
  if (!ok) { showToast("Mobile not found."); return; } safeSetStorage("khidmat_users_v9", savedUsers); e.target.reset(); setAccTab("login"); showToast("PIN updated!");
});
bindEl("accountLogoutBtn", "click", () => { currentUser = null; safeSetStorage("khidmat_current_user_v9", null); updateAccountNavbarBtn(); renderAccountModal(); });

// 14. Officer Console
function offScope(c) { return !officerSession || officerSession === "super" || officerSession === c; }
function setOfficerTab(t) {
  ["offTabQueue", "offTabWaitlist", "offTabBeds", "offTabShelters", "offTabRecords"].forEach((i) => document.getElementById(i)?.classList.remove("active"));
  ["officerQueueList", "officerWaitlistList", "officerBedList", "officerShelterPanel", "officerRecordsList"].forEach((i) => document.getElementById(i)?.classList.add("hidden"));
  if (t === "queue") { document.getElementById("offTabQueue")?.classList.add("active"); document.getElementById("officerQueueList")?.classList.remove("hidden"); renderOfficerQueue(); }
  else if (t === "waitlist") { document.getElementById("offTabWaitlist")?.classList.add("active"); document.getElementById("officerWaitlistList")?.classList.remove("hidden"); renderOfficerWaitlist(); }
  else if (t === "beds") { document.getElementById("offTabBeds")?.classList.add("active"); document.getElementById("officerBedList")?.classList.remove("hidden"); renderOfficerBeds(); }
  else if (t === "shelters") { document.getElementById("offTabShelters")?.classList.add("active"); document.getElementById("officerShelterPanel")?.classList.remove("hidden"); renderOfficerShelters(); }
  else { document.getElementById("offTabRecords")?.classList.add("active"); document.getElementById("officerRecordsList")?.classList.remove("hidden"); renderOfficerRecords(); }
}
bindEl("offTabQueue", "click", () => setOfficerTab("queue")); bindEl("offTabWaitlist", "click", () => setOfficerTab("waitlist"));
bindEl("offTabBeds", "click", () => setOfficerTab("beds")); bindEl("offTabShelters", "click", () => setOfficerTab("shelters")); bindEl("offTabRecords", "click", () => setOfficerTab("records"));

function openOfficerPortal(tr) {
  const g = document.getElementById("officerAuthGate"), b = document.getElementById("officerDashboardBody");
  if (g && b) {
    if (officerSession) { g.classList.add("hidden"); b.classList.remove("hidden"); setText("officerActiveBadge", officerSession === "super" ? "Super Admin" : `${officerSession} Officer`); setOfficerTab("queue"); }
    else { g.classList.remove("hidden"); b.classList.add("hidden"); }
  }
  openModal(officerModal, tr);
}
bindEl("officerLoginForm", "submit", (e) => {
  e.preventDefault(); if (document.getElementById("offPinInput").value.trim() !== "1234") { showToast("Use PIN 1234"); return; }
  officerSession = document.getElementById("offAccountSelect").value; safeSetStorage("khidmat_officer_session_v9", officerSession); openOfficerPortal();
});
bindEl("officerLogoutBtn", "click", () => { officerSession = null; safeSetStorage("khidmat_officer_session_v9", null); document.getElementById("officerAuthGate")?.classList.remove("hidden"); document.getElementById("officerDashboardBody")?.classList.add("hidden"); });

function renderOfficerQueue() {
  const keys = Object.keys(savedRequests).reverse().filter((id) => offScope(savedRequests[id].city));
  setHtml("officerQueueList", keys.map((id) => {
    const r = savedRequests[id], cl = r.stage >= 4 || r.status === "Rejected" || r.status === "Cancelled";
    return `<div class="officer-item"><div><strong class="mono-num">${esc(id)}</strong> — <strong>${esc(r.name)}</strong><p>${esc(r.center)} • ${esc(r.status)}</p></div><div class="officer-actions">${!cl ? `<button type="button" class="btn btn-glow btn-xs" onclick="advanceStage('${esc(id)}')">Approve →</button><button type="button" class="btn btn-rose btn-xs" onclick="rejectRequest('${esc(id)}')">Reject</button>` : `<span class="status-chip">${esc(r.status)}</span>`}<button type="button" class="btn btn-outline btn-xs" onclick="deleteRequest('${esc(id)}')">&times;</button></div></div>`;
  }).join("") || "<p>No requests.</p>");
}
function renderOfficerWaitlist() {
  const list = waitlistQueue.filter((w) => offScope(w.city));
  setHtml("officerWaitlistList", list.map((w) => `<div class="officer-item"><div><strong>${esc(w.id)}</strong> — ${esc(w.name)}<p>${esc(w.facilityName)}</p></div><div class="officer-actions"><button type="button" class="btn btn-glow btn-xs" onclick="promoteWaitlist('${esc(w.id)}')">Promote</button><button type="button" class="btn btn-outline btn-xs" onclick="removeWaitlist('${esc(w.id)}')">&times;</button></div></div>`).join("") || "<p>Empty waitlist.</p>");
}
window.promoteWaitlist = function (id) {
  const w = waitlistQueue.find((x) => x.id === id); if (!w) return;
  const tk = generateUniqueToken();
  savedRequests[tk] = { name: w.name, phone: w.phone, center: w.facilityName, facilityId: w.facilityId, category: "Shelter Bed / Panahgah", city: w.city, stage: 3, status: "Approved", note: "Promoted from Waitlist." };
  safeSetStorage("khidmat_requests_v9", savedRequests);
  waitlistQueue = waitlistQueue.filter((x) => x.id !== id);
  safeSetStorage("khidmat_waitlist_v9", waitlistQueue);
  renderOfficerWaitlist(); showToast(`Promoted -> ${tk}`);
};
window.removeWaitlist = function (id) { waitlistQueue = waitlistQueue.filter((x) => x.id !== id); safeSetStorage("khidmat_waitlist_v9", waitlistQueue); renderOfficerWaitlist(); };
function renderOfficerBeds() {
  setHtml("officerBedList", facilities.filter((f) => f.totalBeds > 0 && offScope(f.city)).map((f) => {
    const fr = f.totalBeds - f.occupiedBeds;
    return `<div class="officer-item"><div><strong>${esc(f.name)}</strong><p>${fr} / ${f.totalBeds} Free</p></div><div class="officer-actions"><button type="button" class="btn btn-outline btn-xs" ${fr <= 0 ? "disabled" : ""} onclick="adjustBeds(${f.id},1)">-1</button><button type="button" class="btn btn-glow btn-xs" ${f.occupiedBeds <= 0 ? "disabled" : ""} onclick="adjustBeds(${f.id},-1)">+1</button></div></div>`;
  }).join(""));
}
function renderOfficerShelters() {
  setHtml("officerShelterList", facilities.filter((f) => offScope(f.city)).map((f) => `<div class="officer-item"><div><strong>${esc(f.name)}</strong><p>${esc(f.city)} • ${f.totalBeds} Beds</p></div><button type="button" class="btn btn-rose btn-xs" onclick="removeShelter(${f.id})">Remove</button></div>`).join(""));
}
bindEl("addShelterForm", "submit", (e) => {
  e.preventDefault();
  const c = document.getElementById("newFacCity").value, beds = parseInt(document.getElementById("newFacBeds").value, 10) || 0;
  facilities.unshift({ id: Date.now(), name: document.getElementById("newFacName").value.trim(), city: c, category: document.getElementById("newFacCat").value, scale: beds >= 100 ? "Large" : beds > 0 ? "Small" : "Service", address: document.getElementById("newFacAddr").value.trim(), totalBeds: beds, occupiedBeds: 0, contact: document.getElementById("newFacPhone").value.trim(), amenities: ["Officer Added"] });
  safeSetStorage("khidmat_facilities_v9", facilities); populateStructureSelect(); computeCityStats(); renderDirectory(); renderOfficerShelters(); e.target.reset(); showToast("Added facility!");
});
window.removeShelter = function (id) { facilities = facilities.filter((f) => f.id !== id); safeSetStorage("khidmat_facilities_v9", facilities); populateStructureSelect(); computeCityStats(); renderDirectory(); renderOfficerShelters(); };
function renderOfficerRecords() {
  const vs = savedVolunteers.filter((v) => offScope(v.city));
  setHtml("officerRecordsList", `<div style="font-size:0.78rem;font-weight:800;color:var(--muted);">VOLUNTEERS (${vs.length})</div>${vs.map((v) => `<div class="officer-item"><div><strong>${esc(v.name)}</strong> (${esc(v.city)})<p>${esc(v.role)} • ${esc(v.phone)}</p></div><div class="officer-actions">${!v.verified ? `<button type="button" class="btn btn-glow btn-xs" onclick="verifyVolunteer(${v.id})">Verify</button>` : ""}<button type="button" class="btn btn-outline btn-xs" onclick="removeVolunteer(${v.id})">&times;</button></div></div>`).join("")}<div style="font-size:0.78rem;font-weight:800;color:var(--muted);margin-top:8px;">PLEDGES (${savedPledges.length})</div>${savedPledges.map((p) => `<div class="officer-item"><div><strong>${esc(p.qty)}x ${esc(p.item)}</strong><p>${esc(p.donor)} • ${esc(p.hub)}</p></div></div>`).join("")}`);
}
window.verifyVolunteer = function (id) { savedVolunteers = savedVolunteers.map((v) => (v.id === id ? { ...v, verified: true } : v)); safeSetStorage("khidmat_volunteers_v9", savedVolunteers); renderOfficerRecords(); };
window.removeVolunteer = function (id) { savedVolunteers = savedVolunteers.filter((v) => v.id !== id); safeSetStorage("khidmat_volunteers_v9", savedVolunteers); renderOfficerRecords(); };
window.adjustBeds = function (id, d) { facilities = facilities.map((f) => (f.id === id ? { ...f, occupiedBeds: Math.max(0, Math.min(f.totalBeds, f.occupiedBeds + d)) } : f)); safeSetStorage("khidmat_facilities_v9", facilities); renderOfficerBeds(); computeCityStats(); renderDirectory(); runSmartMatch(); };
window.advanceStage = function (id) { const r = savedRequests[id]; if (!r || r.stage >= 4) return; r.stage++; r.status = ["", "Logged", "Verified", "Approved", "Checked-In"][r.stage]; r.note = `Updated to ${r.status}`; savedRequests[id] = r; safeSetStorage("khidmat_requests_v9", savedRequests); renderOfficerQueue(); if (currentTrackedId === id) renderTracker(id); };
window.rejectRequest = function (id) { const r = savedRequests[id]; if (!r) return; r.status = "Rejected"; r.note = "Declined by Officer."; savedRequests[id] = r; safeSetStorage("khidmat_requests_v9", savedRequests); renderOfficerQueue(); if (currentTrackedId === id) renderTracker(id); };
window.deleteRequest = function (id) { delete savedRequests[id]; safeSetStorage("khidmat_requests_v9", savedRequests); renderOfficerQueue(); };

function downloadCsv() {
  const rows = [["ID", "Name", "City", "Category", "Total Beds", "Occupied", "Free", "Helpline", "Address"], ...facilities.map((f) => [f.id, f.name, f.city, f.category, f.totalBeds, f.occupiedBeds, Math.max(0, f.totalBeds - f.occupiedBeds), f.contact, f.address])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "khidmatgrid-report.csv"; a.click(); showToast("CSV downloaded!");
}
bindEl("exportCsvBtn", "click", downloadCsv);
bindEl("exportPublicCsvBtn", "click", downloadCsv);
bindEl("exportPdfBtn", "click", () => { closeAllModals(); window.print(); });
bindEl("resetDemoBtn", "click", () => { localStorage.clear(); location.reload(); });

// 15. Forms & Booking
window.openBookingFor = function (id, tr) {
  const f = facilities.find((x) => x.id === id); if (!f) return;
  const full = f.totalBeds > 0 && f.occupiedBeds >= f.totalBeds;
  selectedFacilityId = id;
  if (reqCenterInput) reqCenterInput.value = f.name;
  if (reqCitySelect) reqCitySelect.value = f.city;
  document.getElementById("reqWaitlistNotice")?.classList.toggle("hidden", !full);
  setText("reqSubmitBtn", full ? "Join Priority Waiting List" : "Submit & Generate QR Token");
  openModal(requestModal, tr);
};

function openGenericRequest(e) {
  selectedFacilityId = null;
  if (reqCenterInput) reqCenterInput.value = "";
  document.getElementById("reqWaitlistNotice")?.classList.add("hidden");
  setText("reqSubmitBtn", "Submit & Generate QR Token");
  openModal(requestModal, e?.currentTarget);
}

bindEl("openRequestBtn", "click", openGenericRequest);
bindEl("heroRequestBtn", "click", openGenericRequest);
bindEl("openUrgentModalBtn", "click", (e) => openModal(urgentModal, e.currentTarget));
bindEl("openOfficerBtn", "click", (e) => openOfficerPortal(e.currentTarget));
bindEl("openSosBtn", "click", (e) => openModal(sosModal, e.currentTarget));
bindEl("closeRequestModal", "click", closeAllModals);
bindEl("closeUrgentModal", "click", closeAllModals);
bindEl("closeOfficerModal", "click", closeAllModals);
bindEl("closePassModal", "click", closeAllModals);
bindEl("closeSosModal", "click", closeAllModals);

bindEl("aidRequestForm", "submit", (e) => {
  e.preventDefault();
  const ph = document.getElementById("reqPhone").value.trim();
  if (!isValidPkPhone(ph)) { showToast("Enter valid PK mobile."); return; }
  const nm = document.getElementById("reqName").value.trim(), ct = reqCitySelect.value, cg = document.getElementById("reqCategory").value, cn = reqCenterInput.value.trim() || `${ct} Hub`;
  const tf = selectedFacilityId ? facilities.find((f) => f.id === selectedFacilityId) : null;
  if (tf && tf.totalBeds > 0 && tf.occupiedBeds >= tf.totalBeds) {
    const wid = `WL-${Math.floor(100 + Math.random() * 899)}`;
    waitlistQueue.unshift({ id: wid, name: nm, phone: ph, facilityId: tf.id, facilityName: tf.name, city: ct });
    safeSetStorage("khidmat_waitlist_v9", waitlistQueue);
    closeAllModals(); e.target.reset(); showToast(`Waitlisted: ${wid}`); return;
  }
  if (tf && tf.totalBeds > 0) {
    facilities = facilities.map((f) => (f.id === tf.id ? { ...f, occupiedBeds: f.occupiedBeds + 1 } : f));
    safeSetStorage("khidmat_facilities_v9", facilities);
  }
  const tk = generateUniqueToken();
  savedRequests[tk] = { name: nm, phone: ph, center: cn, facilityId: tf?.id || null, category: cg, city: ct, stage: 1, status: "Logged", note: `Logged for ${cn}.` };
  safeSetStorage("khidmat_requests_v9", savedRequests);
  stats.families++; safeSetStorage("khidmat_stats_v9", stats);
  computeCityStats(); renderDirectory(); runSmartMatch();
  if (trackingIdInput) trackingIdInput.value = tk;
  renderTracker(tk);
  pushFeed(`[Demo] Booking ${tk} logged at ${cn}.`);
  closeAllModals(); e.target.reset(); showToast(`QR Token: ${tk}`);
});

bindEl("urgentPostForm", "submit", (e) => {
  e.preventDefault();
  const ph = document.getElementById("urgContact").value.trim();
  if (!isValidPkPhone(ph)) { showToast("Valid phone required."); return; }
  urgentNeeds.unshift({
    id: Date.now(),
    title: document.getElementById("urgTitle").value.trim(),
    type: document.getElementById("urgType").value,
    city: document.getElementById("urgCity").value.trim(),
    contact: ph,
    status: "Pending",
    ngoResponse: document.getElementById("urgNgo").value.trim() || "Awaiting NGO"
  });
  safeSetStorage("khidmat_urgent_v9", urgentNeeds);
  renderUrgentNeeds(); closeAllModals(); e.target.reset(); showToast("Urgent alert posted!");
});

bindEl("volunteerForm", "submit", (e) => {
  e.preventDefault();
  const ph = document.getElementById("volPhone").value.trim();
  if (!isValidPkPhone(ph)) { showToast("Valid mobile required."); return; }
  savedVolunteers.unshift({
    id: Date.now(),
    name: document.getElementById("volName").value.trim(),
    city: document.getElementById("volCity").value,
    role: document.getElementById("volRole").value,
    phone: ph,
    verified: false,
    time: "Just now"
  });
  safeSetStorage("khidmat_volunteers_v9", savedVolunteers);
  stats.volunteers++; safeSetStorage("khidmat_stats_v9", stats);
  computeCityStats(); e.target.reset(); showToast("Volunteer registered!");
});

bindEl("pledgeForm", "submit", (e) => {
  e.preventDefault();
  const ph = document.getElementById("donorPhone").value.trim();
  if (!isValidPkPhone(ph)) { showToast("Valid mobile required."); return; }
  const qty = parseInt(document.getElementById("pledgeQty").value, 10) || 1;
  savedPledges.unshift({
    donor: document.getElementById("donorName").value.trim(),
    phone: ph,
    item: document.getElementById("pledgeItem").value,
    qty,
    hub: document.getElementById("pledgeCity").value,
    time: "Just now"
  });
  safeSetStorage("khidmat_pledges_v9", savedPledges);
  stats.families += qty; safeSetStorage("khidmat_stats_v9", stats);
  computeCityStats(); pushFeed(`[Demo] Pledge of ${qty}x supplies logged.`);
  e.target.reset(); showToast("Supply pledge saved in Officer Console!");
});

document.querySelectorAll(".sos-trigger").forEach((btn) => {
  btn.addEventListener("click", () => {
    const box = document.getElementById("sosConfirmMsg");
    if (box) {
      box.classList.remove("hidden");
      box.innerHTML = `<strong>DEMO SIMULATION (${esc(btn.dataset.sos)}):</strong><br/>Prototype alert logged locally. For real emergencies, call 115 / 1020 / 1122.`;
    }
    pushFeed(`[Demo Simulation] SOS triggered: ${btn.dataset.sos}.`);
    showToast("Demo SOS alert logged.");
  });
});

// 16. Boot
try {
  populateStructureSelect();
  updateAccountNavbarBtn();
  computeCityStats();
  renderFeed();
  runSmartMatch();
  renderDirectory();
  renderUrgentNeeds();
  renderTracker("KHD-1001");
} catch (err) {
  console.error("KhidmatGrid boot warning:", err);
}