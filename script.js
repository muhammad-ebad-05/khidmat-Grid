// =========================================================
// KhidmatGrid — Clean & Bug-Fixed Civic Welfare Script
// =========================================================

// Safe HTML Escaper
function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Safe LocalStorage Helpers (Error-Proof)
function safeGetStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    return JSON.parse(raw);
  } catch (err) {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Storage unavailable (private browsing/quota); continue gracefully in memory
  }
}

// Pakistani Phone Number Validator (e.g. 0300-1234567, 03001234567, +923001234567)
function isValidPkPhone(phone) {
  const cleaned = String(phone).replace(/[\s-]/g, "");
  return (
    /^(\+92|0)?3[0-9]{9}$/.test(cleaned) ||
    /^(0[2-9][0-9]{1,2})[0-9]{7,8}$/.test(cleaned) ||
    /^[0-9]{3,4}$/.test(cleaned)
  );
}

const translations = {
  en: {
    brand_sub: "Civic Welfare OS",
    nav_map: "Live Map",
    nav_shelters: "Shelters",
    nav_ledger: "Analytics",
    nav_urgent: "Urgent",
    nav_tracker: "Tracker",
    btn_officer: "Officer Console",
    btn_sos: "SOS 115/1020",
    btn_request: "+ Request Aid",
    hero_title_1: "Real-time welfare infrastructure for",
    hero_title_2: "every shelter & family.",
    hero_desc:
      "Unifying flagship Edhi Villages, Saylani & PBM Panahgahs, and small town shelters across Karachi, Lahore, Islamabad, and Peshawar into one transparent dispatch prototype.",
    hero_btn_1: "Book Shelter / Request Aid",
    hero_btn_2: "Explore All 36 Centers",
    kpi_beds: "Demo Free Beds",
    kpi_families: "Families Assisted",
    kpi_volunteers: "Active Volunteers",
    kpi_verify: "Target Verification",
    tab_match: "Smart Shelter Match",
    tab_feed: "Demo Activity Log",
    match_sub: "Instant match with centers having simulated bed availability:",
    demo_notice: "Prototype Log (Local Browser Storage • Simulated Telemetry)",
    lbl_city: "City",
    lbl_need: "Support Need",
    lbl_scale: "Facility Scale",
    btn_match: "Find Best Available Match",
    map_kicker: "INTERACTIVE NETWORK RADAR",
    map_title: "Click Any City Node to Inspect Shelters & Bed Capacity",
    btn_reset_city: "Reset to All Cities",
    dir_kicker: "COMPLETE MUNICIPAL & NGO REGISTRY",
    dir_title: "Shelters, Panahgahs & Support Centers",
    lbl_free_only: "Free Beds Only",
    btn_grid: "Grid View",
    btn_table: "Table View",
    ledger_kicker: "SIMULATED AUDIT & ANALYTICS",
    ledger_title: "Resource Distribution & Demo Capacity",
    ledger_alloc_title: "City-Wise Bed Utilization (Demo Data)",
    ledger_alloc_sub:
      "Simulated occupancy updates dynamically when beds are booked or adjusted in Officer Console.",
    ledger_cat_title: "Welfare Resource Split",
    ledger_cat_sub: "Target operational allocation across 4 community pillars.",
    urgent_kicker: "COMMUNITY RAPID EXCHANGE (DEMO)",
    urgent_title: "Urgent Blood, Medicine & Ration Alerts",
    btn_post_urgent: "+ Post Urgent Need",
    track_kicker: "END-TO-END ACCOUNTABILITY",
    track_title: "Track Any Shelter Booking or Welfare Ticket",
    track_desc:
      "Every citizen request receives a unique verification token stored locally in this prototype. Monitor verification stages or print a boarding pass.",
    track_btn: "Verify Status",
    contrib_kicker: "CIVIC PARTICIPATION",
    contrib_title: "Register as a Field Volunteer or Pledge Supplies",
    vol_form_title: "Field Volunteer Registration",
    vol_form_sub: "Join a city hub for shelter support, ration verification, or medical aid.",
    btn_vol_submit: "Register Volunteer Profile",
    pledge_form_title: "Direct Essential Supplies Pledge",
    pledge_form_sub: "Commit winter blankets, ration packs, or medical kits to any hub.",
    btn_pledge_submit: "Commit Supply Pledge"
  },
  ur: {
    brand_sub: "فلاحی کمانڈ سسٹم",
    nav_map: "لائیو نقشہ",
    nav_shelters: "پناہ گاہیں",
    nav_ledger: "اعدادوشمار",
    nav_urgent: "فوری امداد",
    nav_tracker: "ٹریکنگ",
    btn_officer: "آفیسر پورٹل",
    btn_sos: "SOS 115",
    btn_request: "+ امداد مانگیں",
    hero_title_1: "ہر پناہ گاہ اور مستحق خاندان کے لیے",
    hero_title_2: "شفاف فلاحی نیٹ ورک۔",
    hero_desc:
      "ایدھی ولیج اور ماڈل پناہ گاہوں سے لے کر لیاری، اورنگی، بادامی باغ، ترلائی اور کوہاٹ اڈہ کے مقامی شیلٹرز تک — خالی بیڈز دیکھیں، بکنگ کریں اور لائیو ٹریک کریں۔",
    hero_btn_1: "شیلٹر بیڈ / امداد بک کریں",
    hero_btn_2: "تمام 36 مراکز دیکھیں",
    kpi_beds: "خالی بیڈز (ڈیمو)",
    kpi_families: "خاندانوں کی مدد",
    kpi_volunteers: "مقامی رضاکار",
    kpi_verify: "تصدیق کا وقت",
    tab_match: "سمارٹ شیلٹر تلاش",
    tab_feed: "ڈیمو فیلڈ لاگ",
    match_sub: "اپنی ضرورت منتخب کریں اور فوری بہترین مرکز تلاش کریں:",
    demo_notice: "پروٹوٹائپ لاگ (مقامی براؤزر ڈیٹا • ڈیمو)",
    lbl_city: "شہر",
    lbl_need: "ضرورت کی نوعیت",
    lbl_scale: "مرکز کا سائز",
    btn_match: "بہترین مرکز تلاش کریں",
    map_kicker: "انٹرایکٹو نیٹ ورک نقشہ",
    map_title: "شہر کے کسی بھی مرکز پر کلک کر کے بیڈز دیکھیں",
    btn_reset_city: "تمام شہر دکھائیں",
    dir_kicker: "مکمل شہری و این جی او فہرست",
    dir_title: "پناہ گاہیں، شیلٹرز اور امدادی مراکز",
    lbl_free_only: "صرف خالی بیڈز",
    btn_grid: "کارڈ ویو",
    btn_table: "ٹیبل ویو",
    ledger_kicker: "ڈیمو آڈٹ اور اعدادوشمار",
    ledger_title: "شہروں کے لحاظ سے بیڈز اور وسائل کی تقسیم",
    ledger_alloc_title: "شہروں میں شیلٹر بیڈز کی صورتحال",
    ledger_alloc_sub: "آفیسر پورٹل یا بکنگ کے ساتھ ہی یہ ڈیمو اعدادوشمار اپڈیٹ ہوتے ہیں۔",
    ledger_cat_title: "فلاحی وسائل کی تقسیم",
    ledger_cat_sub: "چار بنیادی فلاحی شعبوں میں وسائل کا تناسب۔",
    urgent_kicker: "فوری کمیونٹی مدد (ڈیمو)",
    urgent_title: "ہنگامی خون، ادویات اور راشن کی اپیلیں",
    btn_post_urgent: "+ فوری اپیل پوسٹ کریں",
    track_kicker: "مکمل شفافیت اور احتساب",
    track_title: "شیلٹر بکنگ یا فلاحی درخواست لائیو ٹریک کریں",
    track_desc:
      "ہر درخواست کو ایک منفرد ٹوکن نمبر ملتا ہے جس کے ذریعے آپ تصدیق کا اسٹیٹس اور ڈیجیٹل پاس حاصل کر سکتے ہیں۔",
    track_btn: "اسٹیٹس چیک کریں",
    contrib_kicker: "کمیونٹی شمولیت",
    contrib_title: "بطور رضاکار شامل ہوں یا سامان عطیہ کریں",
    vol_form_title: "فیلڈ رضاکار رجسٹریشن",
    vol_form_sub: "اپنے شہر کی پناہ گاہ یا راشن ڈیسک کے لیے رضاکار بنیں۔",
    btn_vol_submit: "رضاکار پروفائل رجسٹر کریں",
    pledge_form_title: "راشن اور ضروری سامان کا عطیہ",
    pledge_form_sub: "کمبل، راشن پیکج یا طبی کٹس براہ راست شیلٹر ہب کو فراہم کریں۔",
    btn_pledge_submit: "عطیہ کی تصدیق کریں"
  }
};

// Core DOM References
let currentLang = "en";
const langToggleBtn = document.getElementById("langToggleBtn");
const searchInput = document.getElementById("searchInput");
const trackingIdInput = document.getElementById("trackingIdInput");
const reqCenterInput = document.getElementById("reqCenter");
const reqCitySelect = document.getElementById("reqCity");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const scaleFilter = document.getElementById("scaleFilter");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const freeOnlyToggle = document.getElementById("freeOnlyToggle");
const servicesContainer = document.getElementById("servicesContainer");

// Modals
const facilityModal = document.getElementById("facilityModal");
const requestModal = document.getElementById("requestModal");
const urgentModal = document.getElementById("urgentModal");
const officerModal = document.getElementById("officerModal");
const passModal = document.getElementById("passModal");
const sosModal = document.getElementById("sosModal");
const allModals = [facilityModal, requestModal, urgentModal, officerModal, passModal, sosModal];

// Toast Timer (Prevents early dismissal on rapid clicks)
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

// Language Toggle (with html lang + dir sync)
langToggleBtn.addEventListener("click", () => {
  currentLang = currentLang === "en" ? "ur" : "en";
  langToggleBtn.textContent = currentLang === "en" ? "اردو" : "English";
  document.body.classList.toggle("rtl-mode", currentLang === "ur");
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ur" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (translations[currentLang][key]) {
      el.textContent = translations[currentLang][key];
    }
  });

  searchInput.placeholder =
    currentLang === "ur"
      ? "علاقہ، پناہ گاہ یا سڑک تلاش کریں (مثلاً لیاری، ٹھوکر، G-9، ایدھی)..."
      : "Search area, shelter, road (e.g. Lyari, Thokar, G-9, Edhi, Kohat)...";

  trackingIdInput.placeholder =
    currentLang === "ur"
      ? "ٹوکن نمبر درج کریں (مثلاً KHD-1001)"
      : "Enter Token ID (e.g. KHD-1001)";

  renderDirectory();
  runSmartMatch();
  showToast(currentLang === "ur" ? "ویب سائٹ اردو میں تبدیل ہو گئی ہے" : "Switched to English");
});

// Mobile Drawer with aria-expanded
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileDrawer = document.getElementById("mobileDrawer");

function setDrawerOpen(open) {
  mobileDrawer.classList.toggle("open", open);
  mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
}

mobileMenuBtn.addEventListener("click", () => {
  setDrawerOpen(!mobileDrawer.classList.contains("open"));
});
document.querySelectorAll(".mobile-nav-link").forEach((link) => {
  link.addEventListener("click", () => setDrawerOpen(false));
});
document.getElementById("mobileOfficerBtn").addEventListener("click", () => {
  setDrawerOpen(false);
  openOfficerPortal(mobileMenuBtn);
});
document.getElementById("mobileSosBtn").addEventListener("click", () => {
  setDrawerOpen(false);
  openModal(sosModal, mobileMenuBtn);
});

// 36 Verified Facilities
const defaultFacilities = [
  { id: 1, name: "Edhi Village & Apna Ghar Complex", city: "Karachi", category: "Shelter", scale: "Large", address: "Super Highway, Scheme 33, Karachi", totalBeds: 450, occupiedBeds: 382, contact: "021-32413232 / 115", amenities: ["24/7 Stay", "Meals", "Medical Wing", "Elderly Care"] },
  { id: 2, name: "Saylani Central Welfare & Panahgah", city: "Karachi", category: "Shelter", scale: "Large", address: "A-25, Bahadurabad Chowrangi, Karachi", totalBeds: 140, occupiedBeds: 108, contact: "021-111-729-526", amenities: ["Overnight Stay", "Dastarkhwan", "Job Bank"] },
  { id: 3, name: "Chhipa Welfare HQ & Shelter Home", city: "Karachi", category: "Shelter", scale: "Large", address: "Plot ZC-5, Sector 8/A, FTC Bridge, Shahrah-e-Faisal", totalBeds: 120, occupiedBeds: 86, contact: "021-111-921-020 / 1020", amenities: ["Women Wing", "24/7 Security", "Chhipa Kitchen"] },
  { id: 4, name: "Edhi Head Office & Mithadar Home", city: "Karachi", category: "Shelter", scale: "Large", address: "Sarafa Bazar, Boulton Market, Mithadar", totalBeds: 180, occupiedBeds: 149, contact: "021-32413232", amenities: ["Destitute Care", "Ambulance Base", "Langar"] },
  { id: 5, name: "Edhi Home North Karachi (Women & Elderly)", city: "Karachi", category: "Shelter", scale: "Large", address: "Sector 11-A, North Karachi Township", totalBeds: 110, occupiedBeds: 92, contact: "115 / 021-32413232", amenities: ["Women Care", "Medical Care", "Bedding"] },
  { id: 6, name: "PBM Panahgah — Sohrab Goth", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 53, Sukhyo Burfat Scheme-33, Deh Bhatti Amar, Malir", totalBeds: 60, occupiedBeds: 41, contact: "0333-4657779", amenities: ["Laborer Stay", "Breakfast & Dinner", "Hot Water"] },
  { id: 7, name: "PBM Panahgah — Korangi Town", city: "Karachi", category: "Shelter", scale: "Small", address: "Plot 110, 31-E Lucknow Society, Korangi No. 1", totalBeds: 55, occupiedBeds: 38, contact: "0303-3755188", amenities: ["Daily Wagers", "Clean Beds", "Meals"] },
  { id: 8, name: "PBM Panahgah — Lyari Town", city: "Karachi", category: "Shelter", scale: "Small", address: "Plot 205, Mirza Adam Khan Rd, Bakra Mandi Chowk, Lyari", totalBeds: 50, occupiedBeds: 34, contact: "0323-2589438", amenities: ["Night Shelter", "Ration Desk", "Washrooms"] },
  { id: 9, name: "PBM Panahgah — Orangi Town", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 128, St 1, Sector 4/F, Khyber Colony, Orangi", totalBeds: 45, occupiedBeds: 29, contact: "0336-3353153", amenities: ["Local Stay", "2x Meals", "CNIC Check"] },
  { id: 10, name: "PBM Panahgah — New Karachi Baradari", city: "Karachi", category: "Shelter", scale: "Small", address: "H.No 156, Sector 11-A, Baradari, New Karachi", totalBeds: 40, occupiedBeds: 26, contact: "021-99334045", amenities: ["Family Transit", "Meals", "Security"] },
  { id: 11, name: "Edhi Home Sohrab Goth & Qasba", city: "Karachi", category: "Shelter", scale: "Small", address: "Shah Waliullah Rd, Sohrab Goth / Qasba Colony", totalBeds: 65, occupiedBeds: 51, contact: "115 / 021-32413232", amenities: ["Elderly Wing", "Medical Aid", "Meals"] },
  { id: 12, name: "Edhi Child & Safe Home — Clifton", city: "Karachi", category: "Shelter", scale: "Small", address: "Block 2, Marine Promenade, Clifton", totalBeds: 75, occupiedBeds: 61, contact: "115 / 021-32413232", amenities: ["Child Care", "Schooling", "Meals"] },
  { id: 13, name: "Saylani Health & Diagnostic Complex", city: "Karachi", category: "Medical", scale: "Service", address: "A-25 Bahadurabad & Numaish Clinic", totalBeds: 0, occupiedBeds: 0, contact: "021-111-729-526", amenities: ["Free OPD", "Lab & X-Ray", "Mother & Child"] },
  { id: 14, name: "Saylani Mass IT Training (SMIT)", city: "Karachi", category: "Education", scale: "Service", address: "Mumtaz Mobile Mall C7, Gulshan-e-Iqbal & Bahadurabad", totalBeds: 0, occupiedBeds: 0, contact: "021-111-729-526", amenities: ["Web & AI Courses", "100% Free", "Job Bank"] },

  { id: 15, name: "Lahore Railway Station Panahgah", city: "Lahore", category: "Shelter", scale: "Large", address: "Station Chowk, Naulakha Gate, Lahore", totalBeds: 130, occupiedBeds: 109, contact: "1122 / Welfare Desk", amenities: ["Travelers", "Bedding", "2x Meals"] },
  { id: 16, name: "Edhi Zonal Home — Allama Iqbal Town", city: "Lahore", category: "Shelter", scale: "Large", address: "17-A Muslim Block, Allama Iqbal Town", totalBeds: 140, occupiedBeds: 112, contact: "115 / Edhi Lahore", amenities: ["Destitute Care", "Ambulance 115", "Meals"] },
  { id: 17, name: "Dar-ul-Aman Social Welfare Shelter", city: "Lahore", category: "Shelter", scale: "Large", address: "Social Welfare Complex, Township, Lahore", totalBeds: 110, occupiedBeds: 82, contact: "1043 / Social Welfare", amenities: ["Women Protection", "Legal Aid", "Skills"] },
  { id: 18, name: "Edhi Women & Mental Health Home — Township", city: "Lahore", category: "Shelter", scale: "Large", address: "Sector B-1, Township, Lahore", totalBeds: 120, occupiedBeds: 94, contact: "115 / Edhi Lahore", amenities: ["Women Care", "Medical", "24/7 Staff"] },
  { id: 19, name: "Thokar Niaz Baig Transit Panahgah", city: "Lahore", category: "Shelter", scale: "Small", address: "Multan Road, Near Motorway Bus Terminal", totalBeds: 80, occupiedBeds: 58, contact: "1122 / Welfare Desk", amenities: ["Night Stay", "2x Meals", "CCTV"] },
  { id: 20, name: "Badami Bagh & Lorry Adda Panahgah", city: "Lahore", category: "Shelter", scale: "Small", address: "General Bus Stand & Fruit Market, Badami Bagh", totalBeds: 70, occupiedBeds: 52, contact: "1122 / Welfare Desk", amenities: ["Daily Wagers", "Warm Bedding", "Meals"] },
  { id: 21, name: "Edhi Men's Shelter — Gulberg", city: "Lahore", category: "Shelter", scale: "Small", address: "Gulberg-III, Lahore", totalBeds: 65, occupiedBeds: 49, contact: "115 / Edhi Lahore", amenities: ["Men Shelter", "Medical", "Meals"] },
  { id: 22, name: "Alkhidmat Markaz & Relief Hub — Gulberg", city: "Lahore", category: "Food", scale: "Service", address: "106/M Block, Gulberg-III & Khayaban-e-Jinnah", totalBeds: 0, occupiedBeds: 0, contact: "042-38020222 / 0800-44448", amenities: ["Family Rashan", "Orphan Care", "Disaster Aid"] },
  { id: 23, name: "Alkhidmat Khawateen & Clinic Support", city: "Lahore", category: "Medical", scale: "Service", address: "10-A XX, DHA Phase III & Township Clinics", totalBeds: 0, occupiedBeds: 0, contact: "0800-77778 / 042-32300817", amenities: ["Maternal Care", "Diagnostics", "Medicines"] },
  { id: 24, name: "Alkhidmat Central Punjab Youth & Ration", city: "Lahore", category: "Education", scale: "Service", address: "711, Block J-2, Johar Town, Lahore", totalBeds: 0, occupiedBeds: 0, contact: "042-35454320", amenities: ["Bano Qabil IT", "Scholarships", "Ration"] },

  { id: 25, name: "PBM Shelter Home — Sector G-9/4", city: "Islamabad", category: "Shelter", scale: "Large", address: "Green Belt, Sector G-9/4, Islamabad", totalBeds: 120, occupiedBeds: 94, contact: "0345-4497321", amenities: ["Model Panahgah", "2x Meals", "Heating"] },
  { id: 26, name: "Edhi Home — Sector H-8 (Women & Orphanage)", city: "Islamabad", category: "Shelter", scale: "Large", address: "Near Shifa International Hospital, Sector H-8", totalBeds: 110, occupiedBeds: 88, contact: "051-4435129", amenities: ["Orphanage", "Women Shelter", "Clinic"] },
  { id: 27, name: "PBM-Saylani Shelter — Faizabad Hub", city: "Islamabad", category: "Shelter", scale: "Small", address: "Faizabad, Iqbal Town / Khanna Pull", totalBeds: 90, occupiedBeds: 64, contact: "0321-5812851", amenities: ["Transit Travelers", "Hot Meals", "Washrooms"] },
  { id: 28, name: "Edhi Zonal Office & Relief — Aabpara / H-8", city: "Islamabad", category: "Shelter", scale: "Small", address: "Near Masjid-e-Shohada, Aabpara, Islamabad", totalBeds: 65, occupiedBeds: 46, contact: "051-2827844", amenities: ["Emergency Stay", "Ambulance 115", "Counseling"] },
  { id: 29, name: "PBM Shelter Home — Tarlai", city: "Islamabad", category: "Shelter", scale: "Small", address: "Near Shahzad Town Police Station, Opp. Rahat Bakers", totalBeds: 50, occupiedBeds: 31, contact: "0312-5699903", amenities: ["Suburban Shelter", "2x Meals", "Heating"] },
  { id: 30, name: "PBM Shelter Home — Tarnol Phattak", city: "Islamabad", category: "Shelter", scale: "Small", address: "Main Peshawar Road, Near Tarnol Railway Phattak", totalBeds: 45, occupiedBeds: 28, contact: "0342-8412167", amenities: ["GT Road Travelers", "Bedding", "Meals"] },
  { id: 31, name: "PBM Shelter Home — Bara Kahu", city: "Islamabad", category: "Shelter", scale: "Small", address: "1st Floor, HBL Plaza, Atthal Chowk, Murree Rd", totalBeds: 40, occupiedBeds: 24, contact: "0332-9246656", amenities: ["Hill-Route Transit", "Meals", "Heating"] },

  { id: 32, name: "KP Social Welfare Panahgah — Pajjagi Road", city: "Peshawar", category: "Shelter", scale: "Large", address: "Main Pajjagi Road, Peshawar", totalBeds: 284, occupiedBeds: 196, contact: "091-9211937", amenities: ["Largest KP Hub", "Hot Meals", "Medical"] },
  { id: 33, name: "Edhi Home Peshawar (Women & Control)", city: "Peshawar", category: "Shelter", scale: "Large", address: "Peshawar Zonal Center", totalBeds: 105, occupiedBeds: 79, contact: "091-214575 / 115", amenities: ["Women Safe House", "Ambulance 115", "Meals"] },
  { id: 34, name: "KP Social Welfare Panahgah — Kohat Adda", city: "Peshawar", category: "Shelter", scale: "Small", address: "Kohat Bus Terminal, Peshawar", totalBeds: 60, occupiedBeds: 42, contact: "091-9211937", amenities: ["Travelers", "Night Stay", "2x Meals"] },
  { id: 35, name: "Alkhidmat Khawateen & Relief — Hayatabad", city: "Peshawar", category: "Shelter", scale: "Small", address: "Plot A-106, Khyber Kallay, Ring Rd, Hayatabad", totalBeds: 50, occupiedBeds: 34, contact: "091-3096086", amenities: ["Family Support", "Orphan Care", "Ration"] },
  { id: 36, name: "Alkhidmat Medical & Ration Desk — Zaryab Colony", city: "Peshawar", category: "Medical", scale: "Service", address: "Sector-A, St 2, Main GT Road, Zaryab Colony", totalBeds: 0, occupiedBeds: 0, contact: "0800-44448", amenities: ["Community OPD", "Family Rashan", "Disaster Relief"] }
];

const defaultFeed = [
  { time: "02:34 AM", text: "[Demo] 2 Night Beds assigned at PBM Panahgah — Lyari Town (Karachi)." },
  { time: "02:18 AM", text: "[Demo] O- Negative blood alert logged for Civil Hospital Trauma Ward." },
  { time: "01:52 AM", text: "[Demo] 14 Monthly Rashan packs cleared in Orangi Town Sector 4/F." },
  { time: "01:25 AM", text: "[Demo] Traveler intake logged at Lahore Railway Station Panahgah." },
  { time: "12:48 AM", text: "[Demo] Officer approved Token KHD-1001 for Saylani Bahadurabad Hub." }
];

const defaultUrgent = [
  { id: 101, title: "Urgent O- Negative Blood (2 Bags)", type: "Blood Needed", city: "Karachi - Civil Hospital", contact: "021-99215740 (Blood Bank)", fulfilled: false },
  { id: 102, title: "Insulin & Cardiac Medicines (4 Families)", type: "Emergency Medicine", city: "Lahore - Gulberg Hub", contact: "042-38020222 (Alkhidmat)", fulfilled: false },
  { id: 103, title: "15 Winter Blankets for Laborers", type: "Shelter Bed Urgent", city: "Islamabad - Tarnol Panahgah", contact: "0342-8412167 (Supervisor)", fulfilled: false }
];

const defaultRequests = {
  "KHD-1001": { name: "Muhammad Tariq", center: "Saylani Central Welfare & Panahgah", category: "Food & Monthly Ration", city: "Karachi", stage: 3, note: "Ration approved at Bahadurabad Hub. Ready for pickup." },
  "KHD-1002": { name: "Ayesha Bibi", center: "Edhi Home — Sector H-8", category: "Shelter Bed / Panahgah", city: "Islamabad", stage: 4, note: "Family wing bed allocated and meals active." },
  "KHD-1003": { name: "Nazeer Ahmed", center: "Lahore Railway Station Panahgah", category: "Shelter Bed / Panahgah", city: "Lahore", stage: 2, note: "Field volunteer completing CNIC & residence check." }
};

const defaultVolunteers = [
  { name: "Bilal Ahmed", city: "Karachi", role: "Ration Verification", phone: "0300-1122334", time: "Preset Demo" },
  { name: "Sanaullah Khan", city: "Peshawar", role: "Shelter Night Desk", phone: "0333-5566778", time: "Preset Demo" }
];

const defaultPledges = [
  { donor: "Al-Noor Traders", phone: "0321-4455667", item: "Monthly Family Ration Pack", qty: 15, hub: "Karachi (Mithadar / Lyari / Korangi)", time: "Preset Demo" }
];

const defaultStats = { families: 1842, volunteers: 428 };

let facilities = safeGetStorage("khidmat_facilities_v6", defaultFacilities);
let fieldFeed = safeGetStorage("khidmat_feed_v6", defaultFeed);
let urgentNeeds = safeGetStorage("khidmat_urgent_v6", defaultUrgent);
let savedRequests = safeGetStorage("khidmat_requests_v6", defaultRequests);
let savedVolunteers = safeGetStorage("khidmat_volunteers_v6", defaultVolunteers);
let savedPledges = safeGetStorage("khidmat_pledges_v6", defaultPledges);
let stats = safeGetStorage("khidmat_stats_v6", defaultStats);

let activeCity = "All";
let currentView = "grid";
let currentTrackedId = "KHD-1001";
let lastFocusedElement = null;
let selectedFacilityId = null;

// Collision-Free Unique Token Generator
function generateUniqueToken() {
  let token = "";
  let attempts = 0;
  do {
    const rand = Math.floor(1000 + Math.random() * 8999);
    const suffix = String.fromCharCode(65 + ((Date.now() + attempts) % 26));
    token = `KHD-${rand}${suffix}`;
    attempts++;
  } while (savedRequests[token] && attempts < 50);
  return token;
}

function pushFeed(text) {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  fieldFeed.unshift({ time, text });
  if (fieldFeed.length > 15) fieldFeed.pop();
  safeSetStorage("khidmat_feed_v6", fieldFeed);
  renderFeed();
}

function renderFeed() {
  document.getElementById("fieldFeedList").innerHTML = fieldFeed
    .map((f) => `<div class="feed-item-dark"><span class="feed-time">[${esc(f.time)}]</span>${esc(f.text)}</div>`)
    .join("");
}

// Hero Tabs & Matchmaker
const tabMatchBtn = document.getElementById("tabMatchBtn");
const tabFeedBtn = document.getElementById("tabFeedBtn");
const tabMatchBody = document.getElementById("tabMatchBody");
const tabFeedBody = document.getElementById("tabFeedBody");

tabMatchBtn.addEventListener("click", () => {
  tabMatchBtn.classList.add("active");
  tabFeedBtn.classList.remove("active");
  tabMatchBtn.setAttribute("aria-selected", "true");
  tabFeedBtn.setAttribute("aria-selected", "false");
  tabMatchBody.classList.remove("hidden");
  tabFeedBody.classList.add("hidden");
});

tabFeedBtn.addEventListener("click", () => {
  tabFeedBtn.classList.add("active");
  tabMatchBtn.classList.remove("active");
  tabFeedBtn.setAttribute("aria-selected", "true");
  tabMatchBtn.setAttribute("aria-selected", "false");
  tabFeedBody.classList.remove("hidden");
  tabMatchBody.classList.add("hidden");
});

function runSmartMatch() {
  const city = document.getElementById("matchCity").value;
  const need = document.getElementById("matchNeed").value;
  const scale = document.getElementById("matchScale").value;

  const baseMatches = facilities.filter((f) => {
    const matchCity = f.city === city;
    const matchNeed = f.category === need || (need === "Food" && f.category === "Shelter");
    const hasCapacity = f.totalBeds === 0 || f.totalBeds - f.occupiedBeds > 0;
    return matchCity && matchNeed && hasCapacity;
  });

  let matches = baseMatches;
  let fellBackScale = false;
  if (scale !== "Any") {
    const scaleFiltered = baseMatches.filter((f) => f.scale === scale);
    if (scaleFiltered.length > 0) {
      matches = scaleFiltered;
    } else if (baseMatches.length > 0) {
      fellBackScale = true;
    }
  }

  matches.sort((a, b) => (b.totalBeds - b.occupiedBeds) - (a.totalBeds - a.occupiedBeds));
  const top = matches.slice(0, 2);
  const box = document.getElementById("matchResults");

  if (top.length === 0) {
    box.innerHTML = `<div class="match-card"><div><strong>No free beds in selected filter</strong><small>Try another city or click + Request Aid for manual support.</small></div></div>`;
    return;
  }

  const noticeHtml = fellBackScale
    ? `<div class="match-card" style="background:rgba(245,158,11,0.12);border-color:rgba(245,158,11,0.35);"><div><small>No ${esc(scale.toLowerCase())} centers matched in ${esc(city)} — showing nearest available alternatives:</small></div></div>`
    : "";

  box.innerHTML =
    noticeHtml +
    top
      .map((m) => {
        const free = m.totalBeds - m.occupiedBeds;
        return `
          <div class="match-card">
            <div>
              <strong>${esc(m.name)}</strong>
              <small>${esc(m.address)} • ${m.totalBeds > 0 ? `${free} beds free` : "Walk-in Active"}</small>
            </div>
            <button type="button" class="btn btn-glow btn-xs" onclick="openBookingFor(${m.id}, this)">${currentLang === "ur" ? "بک کریں" : "Book"}</button>
          </div>
        `;
      })
      .join("");
}
document.getElementById("runMatchBtn").addEventListener("click", runSmartMatch);

// Keyboard & Click Support for SVG Map Nodes
document.querySelectorAll(".map-node").forEach((node) => {
  const city = node.getAttribute("data-city-node");
  node.addEventListener("click", () => selectCityTab(city));
  node.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectCityTab(city);
    }
  });
});

// City Stats & Map Synchronization
function computeCityStats() {
  const cities = ["Karachi", "Lahore", "Islamabad", "Peshawar"];
  const cityDotClass = { Karachi: "dot-blue", Lahore: "dot-violet", Islamabad: "dot-emerald", Peshawar: "dot-amber" };
  const cityBarClass = { Karachi: "fill-blue", Lahore: "fill-violet", Islamabad: "fill-emerald", Peshawar: "fill-amber" };
  const map = {};
  let globalTotalBeds = 0;
  let globalOccupied = 0;

  cities.forEach((c) => (map[c] = { count: 0, totalBeds: 0, occupied: 0 }));

  facilities.forEach((f) => {
    if (!map[f.city]) return;
    map[f.city].count += 1;
    map[f.city].totalBeds += f.totalBeds;
    map[f.city].occupied += f.occupiedBeds;
    globalTotalBeds += f.totalBeds;
    globalOccupied += f.occupiedBeds;
  });

  const freeBeds = globalTotalBeds - globalOccupied;
  document.getElementById("kpiFreeBeds").textContent = freeBeds.toLocaleString();
  document.getElementById("statFamilies").textContent = stats.families.toLocaleString();
  document.getElementById("statVolunteers").textContent = stats.volunteers.toLocaleString();
  document.getElementById("ledgerTotalBeds").textContent = `MONITORING ${globalTotalBeds.toLocaleString()} DEMO BEDS`;
  document.getElementById("topSummaryText").textContent = `${facilities.length} VERIFIED FACILITIES • ${freeBeds} DEMO FREE BEDS • PROTOTYPE`;

  document.getElementById("mapCountKarachi").textContent = `${map.Karachi.count} Hubs • Sindh`;
  document.getElementById("mapCountLahore").textContent = `${map.Lahore.count} Hubs • Punjab`;
  document.getElementById("mapCountIslamabad").textContent = `${map.Islamabad.count} Hubs • ICT`;
  document.getElementById("mapCountPeshawar").textContent = `${map.Peshawar.count} Hubs • KP`;

  document.getElementById("cityCapacityStrip").innerHTML = cities
    .map((city) => {
      const d = map[city];
      const free = d.totalBeds - d.occupied;
      const occPct = d.totalBeds ? Math.round((d.occupied / d.totalBeds) * 100) : 0;
      return `
        <div class="city-mini-card" tabindex="0" role="button" onclick="selectCityTab('${city}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCityTab('${city}');}">
          <div class="city-mini-top">
            <strong>${city}</strong>
            <span class="city-dot-badge"><span class="dot ${cityDotClass[city]}"></span> ${d.count} Hubs</span>
          </div>
          <div class="city-mini-stat mono-num">${free} / ${d.totalBeds} beds free</div>
          <div class="progress-track"><div class="progress-fill ${cityBarClass[city]}" style="width:${occPct}%"></div></div>
        </div>
      `;
    })
    .join("");

  const allCities = ["All", ...cities];
  document.getElementById("cityTabs").innerHTML = allCities
    .map((c) => {
      const count = c === "All" ? facilities.length : map[c].count;
      return `<button type="button" class="city-tab ${activeCity === c ? "active" : ""}" onclick="selectCityTab('${c}')">${c} (${count})</button>`;
    })
    .join("");

  document.getElementById("cityOccupancyBars").innerHTML = cities
    .map((city) => {
      const d = map[city];
      const free = d.totalBeds - d.occupied;
      const pct = d.totalBeds ? Math.round((d.occupied / d.totalBeds) * 100) : 0;
      return `
        <div class="alloc-row">
          <div class="alloc-label">
            <span>${city} (${d.occupied}/${d.totalBeds} occupied)</span>
            <strong class="mono-num">${free} Free (${pct}%)</strong>
          </div>
          <div class="progress-track"><div class="progress-fill ${cityBarClass[city]}" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join("");
}

window.selectCityTab = function (city) {
  activeCity = city;
  computeCityStats();
  renderDirectory();
  if (city !== "All") {
    document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
  }
};

window.resetDirectoryFilters = function () {
  activeCity = "All";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  scaleFilter.value = "All";
  categoryFilter.value = "All";
  sortFilter.value = "default";
  freeOnlyToggle.checked = false;
  computeCityStats();
  renderDirectory();
};

function getFilteredFacilities() {
  const q = searchInput.value.toLowerCase().trim();
  const scale = scaleFilter.value;
  const cat = categoryFilter.value;
  const sort = sortFilter.value;
  const freeOnly = freeOnlyToggle.checked;

  const list = facilities.filter((f) => {
    const mCity = activeCity === "All" || f.city === activeCity;
    const mScale = scale === "All" || f.scale === scale;
    const mCat = cat === "All" || f.category === cat;
    const mFree = !freeOnly || f.totalBeds - f.occupiedBeds > 0;
    const mQuery =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.address.toLowerCase().includes(q) ||
      f.city.toLowerCase().includes(q) ||
      f.amenities.some((a) => a.toLowerCase().includes(q));
    return mCity && mScale && mCat && mFree && mQuery;
  });

  if (sort === "freeDesc") {
    list.sort((a, b) => (b.totalBeds - b.occupiedBeds) - (a.totalBeds - a.occupiedBeds));
  } else if (sort === "capDesc") {
    list.sort((a, b) => b.totalBeds - a.totalBeds);
  } else if (sort === "az") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }
  return list;
}

function renderDirectory() {
  const list = getFilteredFacilities();
  const txtBook = currentLang === "ur" ? "بیڈ بک کریں" : "Book Bed";
  const txtFull = currentLang === "ur" ? "بیڈز مکمل" : "Full";
  const txtReq = currentLang === "ur" ? "درخواست" : "Request";
  const txtDet = currentLang === "ur" ? "تفصیلات" : "Details";

  if (list.length === 0) {
    servicesContainer.innerHTML = `
      <div class="empty-state-box">
        <div class="empty-state-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>
          </svg>
        </div>
        <h3>No Shelters or Centers Found</h3>
        <p style="font-size:0.86rem; color:var(--muted); max-width:380px;">
          No facilities matched your current search or city filters. Reset filters to view all ${facilities.length} hubs.
        </p>
        <button type="button" class="btn btn-glow btn-sm" onclick="resetDirectoryFilters()">Reset All Filters</button>
      </div>`;
    return;
  }

  if (currentView === "grid") {
    servicesContainer.innerHTML = `<div class="facilities-grid">${list
      .map((f) => {
        const free = f.totalBeds - f.occupiedBeds;
        const isFull = f.totalBeds > 0 && free <= 0;
        const pct = f.totalBeds ? Math.round((f.occupiedBeds / f.totalBeds) * 100) : 0;
        const scaleLabel = f.scale === "Large" ? "Large Hub" : f.scale === "Small" ? "Local Shelter" : "Support Center";

        return `
          <article class="facility-card">
            <div>
              <div class="facility-head">
                <div class="tag-row">
                  <span class="tag-scale">${scaleLabel}</span>
                  <span class="tag-cat cat-${esc(f.category)}">${esc(f.category)}</span>
                </div>
                <span class="city-label">${esc(f.city)}</span>
              </div>
              <button type="button" class="facility-title-btn" onclick="openFacilityDetail(${f.id}, this)">${esc(f.name)}</button>
              <p class="facility-address">${esc(f.address)}</p>
              <div class="facility-amenities">
                ${f.amenities.map((a) => `<span class="amenity-chip">${esc(a)}</span>`).join("")}
              </div>
              ${
                f.totalBeds > 0
                  ? `
                <div class="bed-meter">
                  <div class="bed-meter-top">
                    <span>Capacity: ${f.totalBeds} Beds</span>
                    <span class="mono-num ${isFull ? "full-text" : ""}">${isFull ? "0 Free (FULL)" : `${free} Free`}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                </div>`
                  : `<div class="bed-meter"><div class="bed-meter-top"><span>Daily Walk-in Service</span><span>Active Today</span></div></div>`
              }
            </div>
            <div class="facility-footer">
              <span class="contact-mono">${esc(f.contact)}</span>
              <div class="footer-btn-pair">
                <button type="button" class="btn btn-outline btn-xs" onclick="openFacilityDetail(${f.id}, this)">${txtDet}</button>
                <button type="button" class="btn btn-glow btn-xs" ${isFull ? "disabled" : ""} onclick="openBookingFor(${f.id}, this)">
                  ${f.totalBeds > 0 ? (isFull ? txtFull : txtBook) : txtReq}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("")}</div>`;
  } else {
    servicesContainer.innerHTML = `
      <div class="table-wrap">
        <table class="ops-table">
          <thead>
            <tr>
              <th>Facility & Location</th>
              <th>City</th>
              <th>Scale & Type</th>
              <th>Bed Capacity</th>
              <th>Helpline</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((f) => {
                const free = f.totalBeds - f.occupiedBeds;
                const isFull = f.totalBeds > 0 && free <= 0;
                return `
                <tr>
                  <td>
                    <button type="button" class="facility-title-btn" style="font-size:0.86rem;" onclick="openFacilityDetail(${f.id}, this)">${esc(f.name)}</button>
                    <small style="color:#64748B;">${esc(f.address)}</small>
                  </td>
                  <td><strong>${esc(f.city)}</strong></td>
                  <td><span class="tag-cat cat-${esc(f.category)}">${esc(f.category)}</span> <small>(${esc(f.scale)})</small></td>
                  <td class="mono-num">${f.totalBeds > 0 ? (isFull ? `<strong style="color:var(--rose);">FULL (0/${f.totalBeds})</strong>` : `<strong>${free}</strong> / ${f.totalBeds} free`) : "Walk-in Active"}</td>
                  <td class="mono-num">${esc(f.contact)}</td>
                  <td>
                    <button type="button" class="btn btn-glow btn-xs" ${isFull ? "disabled" : ""} onclick="openBookingFor(${f.id}, this)">
                      ${f.totalBeds > 0 ? (isFull ? txtFull : txtBook) : txtReq}
                    </button>
                  </td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>`;
  }
}

searchInput.addEventListener("input", () => {
  clearSearchBtn.classList.toggle("hidden", !searchInput.value);
  renderDirectory();
});
clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  searchInput.focus();
  renderDirectory();
});
scaleFilter.addEventListener("change", renderDirectory);
categoryFilter.addEventListener("change", renderDirectory);
sortFilter.addEventListener("change", renderDirectory);
freeOnlyToggle.addEventListener("change", renderDirectory);

document.getElementById("viewGridBtn").addEventListener("click", () => {
  currentView = "grid";
  document.getElementById("viewGridBtn").classList.add("active");
  document.getElementById("viewTableBtn").classList.remove("active");
  renderDirectory();
});

document.getElementById("viewTableBtn").addEventListener("click", () => {
  currentView = "table";
  document.getElementById("viewTableBtn").classList.add("active");
  document.getElementById("viewGridBtn").classList.remove("active");
  renderDirectory();
});

// Accessible Modal Open/Close System
function openModal(modalEl, triggerEl = null) {
  lastFocusedElement = triggerEl || document.activeElement;
  modalEl.classList.add("open");
  document.body.style.overflow = "hidden";
  const focusTarget = modalEl.querySelector("input, select, button.close-btn, button");
  if (focusTarget) setTimeout(() => focusTarget.focus(), 30);
}

function closeAllModals() {
  allModals.forEach((m) => m.classList.remove("open"));
  document.body.style.overflow = "";
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllModals();
});

window.addEventListener("click", (e) => {
  if (allModals.includes(e.target)) closeAllModals();
});

window.openFacilityDetail = function (id, triggerEl) {
  const f = facilities.find((x) => x.id === id);
  if (!f) return;
  const free = f.totalBeds - f.occupiedBeds;
  const isFull = f.totalBeds > 0 && free <= 0;

  document.getElementById("facModalTag").textContent = `${f.city.toUpperCase()} • ${f.scale.toUpperCase()} FACILITY`;
  document.getElementById("facModalTitle").textContent = f.name;
  document.getElementById("facModalAddress").textContent = f.address;

  document.getElementById("facModalBody").innerHTML = `
    <div style="display:grid; gap:12px;">
      <div style="padding:12px; border:1px solid var(--border); border-radius:8px; background:var(--bg); display:flex; justify-content:space-between; align-items:center; gap:10px;">
        <div>
          <small style="color:var(--muted); display:block;">Demo Bed / Walk-in Status</small>
          <strong class="mono-num" style="font-size:1.02rem;">${f.totalBeds > 0 ? (isFull ? `FULL (0 / ${f.totalBeds} Free)` : `${free} Free out of ${f.totalBeds} Beds`) : "Walk-in Services Open Daily"}</strong>
        </div>
        <span class="tag-cat cat-${esc(f.category)}">${esc(f.category)}</span>
      </div>
      <div>
        <small style="font-weight:700; display:block; margin-bottom:6px;">Available On-Site Facilities:</small>
        <div class="facility-amenities">${f.amenities.map((a) => `<span class="amenity-chip">${esc(a)}</span>`).join("")}</div>
      </div>
      <div style="font-size:0.86rem;">
        <strong>Direct Hub Helpline:</strong> <span class="mono-num">${esc(f.contact)}</span>
      </div>
      <button type="button" class="btn btn-glow btn-full" ${isFull ? "disabled" : ""} onclick="closeAllModals(); openBookingFor(${f.id});">
        ${isFull ? "Currently Full — Choose Another Center" : f.totalBeds > 0 ? "Reserve Shelter Bed Now" : "Submit Support Request"}
      </button>
    </div>
  `;
  openModal(facilityModal, triggerEl);
};
document.getElementById("closeFacilityModal").addEventListener("click", closeAllModals);

// Urgent Needs Board
function renderUrgentNeeds() {
  document.getElementById("urgentGrid").innerHTML = urgentNeeds
    .map(
      (u) => `
      <article class="urgent-card">
        <div>
          <div class="facility-head">
            <span class="tag-cat ${u.fulfilled ? "cat-Shelter" : "cat-Blood"}">${u.fulfilled ? "Fulfilled ✓" : esc(u.type)}</span>
            <span class="city-label">${esc(u.city)}</span>
          </div>
          <h3>${esc(u.title)}</h3>
          <p>Contact: <strong class="mono-num">${esc(u.contact)}</strong></p>
        </div>
        <div class="facility-footer">
          <span class="contact-mono">${u.fulfilled ? "Case Closed" : "Priority Alert"}</span>
          ${
            u.fulfilled
              ? `<span style="color:var(--emerald-dark); font-weight:700; font-size:0.82rem;">Resolved</span>`
              : `<button type="button" class="btn btn-rose btn-xs" onclick="fulfillUrgent(${u.id})">I Can Fulfill</button>`
          }
        </div>
      </article>
    `
    )
    .join("");
}

window.fulfillUrgent = function (id) {
  let targetTitle = "";
  urgentNeeds = urgentNeeds.map((u) => {
    if (u.id === id) {
      targetTitle = u.title;
      return { ...u, fulfilled: true };
    }
    return u;
  });
  safeSetStorage("khidmat_urgent_v6", urgentNeeds);
  stats.families += 1;
  safeSetStorage("khidmat_stats_v6", stats);
  computeCityStats();
  renderUrgentNeeds();
  pushFeed(`[Demo] Volunteer fulfilled alert: "${targetTitle}".`);
  showToast("Marked as fulfilled and logged in demo telemetry!");
};

// Tracker & Boarding Pass (with Enter-key support)
function renderTracker(id) {
  const cleanId = id.trim().toUpperCase();
  currentTrackedId = cleanId;
  const data = savedRequests[cleanId];
  const panel = document.getElementById("trackerResult");

  if (!data) {
    panel.innerHTML = `<div class="tracker-head"><div><strong>Token Not Found: ${esc(cleanId)}</strong><p style="font-size:0.84rem; color:var(--muted);">Verify your code or submit a new booking.</p></div></div>`;
    return;
  }

  const steps = [
    { num: 1, title: "Request Logged", desc: "Digital ticket registered in KhidmatGrid." },
    { num: 2, title: "Field Verification", desc: "Hub volunteer verifying applicant details." },
    { num: 3, title: "Bed / Aid Approved", desc: "Allocation confirmed at target shelter/hub." },
    { num: 4, title: "Dispatched / Checked-In", desc: "Applicant accommodated or aid delivered." }
  ];

  panel.innerHTML = `
    <div class="tracker-head">
      <div>
        <strong class="mono-num" style="font-size:1.05rem;">${esc(cleanId)} — ${esc(data.name)}</strong>
        <p style="font-size:0.8rem; color:var(--muted);">${esc(data.center || "Nearest Hub")} • ${esc(data.city)}</p>
      </div>
      <span class="status-chip">Stage ${data.stage}/4</span>
    </div>
    <div class="timeline">
      ${steps
        .map(
          (s) => `
        <div class="step ${data.stage >= s.num ? "done" : ""}">
          <div class="step-dot">${data.stage >= s.num ? "✓" : s.num}</div>
          <div>
            <strong>${s.title}</strong>
            <small>${s.desc}</small>
          </div>
        </div>`
        )
        .join("")}
    </div>
    <div class="tracker-footer-actions">
      <span style="font-size:0.8rem;"><strong>Note:</strong> ${esc(data.note)}</span>
      <button type="button" class="btn btn-indigo btn-xs" onclick="openAidPass('${esc(cleanId)}', this)">View Boarding Pass</button>
    </div>
  `;
}

document.getElementById("trackBtn").addEventListener("click", () => {
  const val = trackingIdInput.value;
  if (val.trim()) renderTracker(val);
});

trackingIdInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const val = trackingIdInput.value;
    if (val.trim()) renderTracker(val);
  }
});

document.querySelectorAll(".sample-chip").forEach((c) => {
  c.addEventListener("click", () => {
    trackingIdInput.value = c.dataset.id;
    renderTracker(c.dataset.id);
  });
});

window.openAidPass = function (id, triggerEl) {
  const data = savedRequests[id];
  if (!data) return;
  const stageLabels = ["", "LOGGED", "VERIFIED", "APPROVED", "CHECKED-IN"];
  document.getElementById("aidPassBody").innerHTML = `
    <div class="pass-header-bar">
      <div>
        <span style="font-size:0.65rem; letter-spacing:1px; color:#38BDF8; font-weight:700;">KHIDMATGRID DEMO PASS</span>
        <div class="mono-num" style="font-size:1.25rem; font-weight:800;">${esc(id)}</div>
      </div>
      <span class="status-chip">${stageLabels[data.stage]}</span>
    </div>
    <div class="pass-body">
      <div class="pass-grid">
        <div><small>Beneficiary</small><strong>${esc(data.name)}</strong></div>
        <div><small>City Hub</small><strong>${esc(data.city)}</strong></div>
        <div><small>Assigned Center</small><strong>${esc(data.center || data.city + " Central")}</strong></div>
        <div><small>Aid Category</small><strong>${esc(data.category)}</strong></div>
      </div>
      <div class="pass-perforation"></div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
        <div style="font-size:0.78rem; color:var(--muted);">${esc(data.note)}</div>
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#0F172A" stroke-width="2" style="flex-shrink:0;" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 17h3v4h-3zM14 20h3"/>
        </svg>
      </div>
      <button type="button" class="btn btn-glow btn-full no-print" onclick="window.print()">Print / Save Aid Pass</button>
    </div>
  `;
  openModal(passModal, triggerEl);
};

// Officer Portal (Queue + Bed Control + Saved Volunteers & Pledges)
const officerQueueList = document.getElementById("officerQueueList");
const officerBedList = document.getElementById("officerBedList");
const officerRecordsList = document.getElementById("officerRecordsList");
const offTabQueue = document.getElementById("offTabQueue");
const offTabBeds = document.getElementById("offTabBeds");
const offTabRecords = document.getElementById("offTabRecords");

function setOfficerTab(tabName) {
  [offTabQueue, offTabBeds, offTabRecords].forEach((b) => b.classList.remove("active"));
  [officerQueueList, officerBedList, officerRecordsList].forEach((p) => p.classList.add("hidden"));

  if (tabName === "queue") {
    offTabQueue.classList.add("active");
    officerQueueList.classList.remove("hidden");
    renderOfficerQueue();
  } else if (tabName === "beds") {
    offTabBeds.classList.add("active");
    officerBedList.classList.remove("hidden");
    renderOfficerBeds();
  } else {
    offTabRecords.classList.add("active");
    officerRecordsList.classList.remove("hidden");
    renderOfficerRecords();
  }
}

offTabQueue.addEventListener("click", () => setOfficerTab("queue"));
offTabBeds.addEventListener("click", () => setOfficerTab("beds"));
offTabRecords.addEventListener("click", () => setOfficerTab("records"));

function renderOfficerQueue() {
  const stageNames = ["", "Logged", "Verified", "Approved", "Dispatched"];
  const keys = Object.keys(savedRequests).reverse();

  if (keys.length === 0) {
    officerQueueList.innerHTML = `<p style="padding:20px; text-align:center;">No pending requests.</p>`;
    return;
  }

  officerQueueList.innerHTML = keys
    .map((id) => {
      const r = savedRequests[id];
      return `
        <div class="officer-item">
          <div>
            <strong class="mono-num">${esc(id)}</strong> — <strong>${esc(r.name)}</strong>
            <p>${esc(r.center || r.category)} • ${esc(r.city)} • Stage: <strong style="color:var(--emerald-dark);">${stageNames[r.stage]} (${r.stage}/4)</strong></p>
          </div>
          <div class="officer-actions">
            ${
              r.stage < 4
                ? `<button type="button" class="btn btn-glow btn-xs" onclick="advanceStage('${esc(id)}')">Approve →</button>`
                : `<span class="status-chip">Completed ✓</span>`
            }
            <button type="button" class="btn btn-outline btn-xs" onclick="deleteRequest('${esc(id)}')" aria-label="Remove ticket">&times;</button>
          </div>
        </div>`;
    })
    .join("");
}

function renderOfficerBeds() {
  officerBedList.innerHTML = facilities
    .filter((f) => f.totalBeds > 0)
    .map((f) => {
      const free = f.totalBeds - f.occupiedBeds;
      return `
        <div class="officer-item">
          <div>
            <strong>${esc(f.name)}</strong>
            <p>${esc(f.city)} • <span class="mono-num"><strong>${free}</strong> / ${f.totalBeds} Beds Free</span></p>
          </div>
          <div class="officer-actions">
            <button type="button" class="btn btn-outline btn-xs" ${free <= 0 ? "disabled" : ""} onclick="adjustBeds(${f.id}, 1)">-1 Free</button>
            <button type="button" class="btn btn-glow btn-xs" ${f.occupiedBeds <= 0 ? "disabled" : ""} onclick="adjustBeds(${f.id}, -1)">+1 Free</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderOfficerRecords() {
  const volHtml = savedVolunteers
    .map(
      (v) => `
      <div class="officer-item">
        <div>
          <strong>Volunteer: ${esc(v.name)}</strong> <span class="tag-cat cat-Shelter">${esc(v.city)}</span>
          <p>${esc(v.role)} • <span class="mono-num">${esc(v.phone)}</span> • <small>${esc(v.time)}</small></p>
        </div>
      </div>`
    )
    .join("");

  const pledgeHtml = savedPledges
    .map(
      (p) => `
      <div class="officer-item">
        <div>
          <strong>Pledge: ${esc(p.qty)}x ${esc(p.item)}</strong> <span class="tag-cat cat-Food">${esc(p.donor)}</span>
          <p>${esc(p.hub)} • <span class="mono-num">${esc(p.phone)}</span> • <small>${esc(p.time)}</small></p>
        </div>
      </div>`
    )
    .join("");

  officerRecordsList.innerHTML = `
    <div style="font-size:0.78rem; font-weight:800; color:var(--muted); margin-top:4px;">SAVED VOLUNTEERS (${savedVolunteers.length})</div>
    ${volHtml || "<p>No volunteers yet.</p>"}
    <div style="font-size:0.78rem; font-weight:800; color:var(--muted); margin-top:10px;">SAVED SUPPLY PLEDGES (${savedPledges.length})</div>
    ${pledgeHtml || "<p>No pledges yet.</p>"}
  `;
}

window.adjustBeds = function (id, occDelta) {
  facilities = facilities.map((f) => {
    if (f.id === id) {
      const nextOcc = Math.max(0, Math.min(f.totalBeds, f.occupiedBeds + occDelta));
      return { ...f, occupiedBeds: nextOcc };
    }
    return f;
  });
  safeSetStorage("khidmat_facilities_v6", facilities);
  renderOfficerBeds();
  computeCityStats();
  renderDirectory();
  runSmartMatch();
  showToast("Demo bed occupancy updated!");
};

window.advanceStage = function (id) {
  const r = savedRequests[id];
  if (!r || r.stage >= 4) return;
  r.stage += 1;
  const notes = {
    2: "Field volunteer verified household / traveler details.",
    3: "Supervisor approved shelter bed / aid allocation.",
    4: "Applicant accommodated / aid successfully handed over."
  };
  r.note = notes[r.stage];
  savedRequests[id] = r;
  safeSetStorage("khidmat_requests_v6", savedRequests);
  renderOfficerQueue();
  if (currentTrackedId === id) renderTracker(id);
  pushFeed(`[Demo] Officer advanced ${id} (${r.city}) to Stage ${r.stage}/4.`);
  showToast(`${id} updated to Stage ${r.stage}/4`);
};

window.deleteRequest = function (id) {
  delete savedRequests[id];
  safeSetStorage("khidmat_requests_v6", savedRequests);
  renderOfficerQueue();
  if (currentTrackedId === id) renderTracker("KHD-1001");
  showToast(`Removed ticket ${id}`);
};

function openOfficerPortal(triggerEl) {
  setOfficerTab("queue");
  openModal(officerModal, triggerEl);
}

// Reset Demo Data
document.getElementById("resetDemoBtn").addEventListener("click", () => {
  try {
    [
      "khidmat_facilities_v6",
      "khidmat_feed_v6",
      "khidmat_urgent_v6",
      "khidmat_requests_v6",
      "khidmat_volunteers_v6",
      "khidmat_pledges_v6",
      "khidmat_stats_v6"
    ].forEach((k) => localStorage.removeItem(k));
  } catch (err) {}
  facilities = JSON.parse(JSON.stringify(defaultFacilities));
  fieldFeed = JSON.parse(JSON.stringify(defaultFeed));
  urgentNeeds = JSON.parse(JSON.stringify(defaultUrgent));
  savedRequests = JSON.parse(JSON.stringify(defaultRequests));
  savedVolunteers = JSON.parse(JSON.stringify(defaultVolunteers));
  savedPledges = JSON.parse(JSON.stringify(defaultPledges));
  stats = JSON.parse(JSON.stringify(defaultStats));
  computeCityStats();
  renderFeed();
  runSmartMatch();
  renderDirectory();
  renderUrgentNeeds();
  renderTracker("KHD-1001");
  setOfficerTab("queue");
  showToast("All demo data reset to clean defaults!");
});

// Keep linked facility synced when user edits center name or changes city
reqCenterInput.addEventListener("input", () => {
  selectedFacilityId = null;
});
reqCitySelect.addEventListener("change", () => {
  if (selectedFacilityId !== null) {
    const linked = facilities.find((f) => f.id === selectedFacilityId);
    if (linked && linked.city !== reqCitySelect.value) {
      selectedFacilityId = null;
      reqCenterInput.value = "";
    }
  }
});

// Booking & Request Validation (Full Bed Check + Phone Check)
window.openBookingFor = function (id, triggerEl) {
  const fac = facilities.find((f) => f.id === id);
  if (!fac) return;

  if (fac.totalBeds > 0 && fac.occupiedBeds >= fac.totalBeds) {
    showToast(`Sorry! ${fac.name} is at full capacity (0 free beds).`);
    return;
  }

  selectedFacilityId = id;
  reqCenterInput.value = fac.name;
  reqCitySelect.value = fac.city;
  const catSel = document.getElementById("reqCategory");
  if (fac.category === "Shelter") catSel.value = "Shelter Bed / Panahgah";
  if (fac.category === "Food") catSel.value = "Food & Monthly Ration";
  if (fac.category === "Medical") catSel.value = "Medical & Emergency Care";
  if (fac.category === "Education") catSel.value = "Education / Skill Scholarship";
  openModal(requestModal, triggerEl);
};

function openGenericRequest(e) {
  selectedFacilityId = null;
  reqCenterInput.value = "";
  openModal(requestModal, e ? e.currentTarget : null);
}

document.getElementById("openRequestBtn").addEventListener("click", openGenericRequest);
document.getElementById("heroRequestBtn").addEventListener("click", openGenericRequest);
document.getElementById("openUrgentModalBtn").addEventListener("click", (e) => openModal(urgentModal, e.currentTarget));
document.getElementById("openOfficerBtn").addEventListener("click", (e) => openOfficerPortal(e.currentTarget));
document.getElementById("openSosBtn").addEventListener("click", (e) => openModal(sosModal, e.currentTarget));

document.getElementById("closeRequestModal").addEventListener("click", closeAllModals);
document.getElementById("closeUrgentModal").addEventListener("click", closeAllModals);
document.getElementById("closeOfficerModal").addEventListener("click", closeAllModals);
document.getElementById("closePassModal").addEventListener("click", closeAllModals);
document.getElementById("closeSosModal").addEventListener("click", closeAllModals);

// Submit Aid / Shelter Request
document.getElementById("aidRequestForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = document.getElementById("reqPhone").value.trim();
  if (!isValidPkPhone(phone)) {
    showToast("Please enter a valid Pakistani mobile (e.g. 0300-1234567).");
    document.getElementById("reqPhone").focus();
    return;
  }

  if (selectedFacilityId !== null) {
    const target = facilities.find((f) => f.id === selectedFacilityId);
    if (target && target.totalBeds > 0 && target.occupiedBeds >= target.totalBeds) {
      showToast(`${target.name} has 0 free beds left. Please select another hub.`);
      return;
    }
    facilities = facilities.map((f) => {
      if (f.id === selectedFacilityId && f.totalBeds > 0 && f.occupiedBeds < f.totalBeds) {
        return { ...f, occupiedBeds: f.occupiedBeds + 1 };
      }
      return f;
    });
    safeSetStorage("khidmat_facilities_v6", facilities);
  }

  const token = generateUniqueToken();
  const name = document.getElementById("reqName").value.trim();
  const city = reqCitySelect.value;
  const category = document.getElementById("reqCategory").value;
  const center = reqCenterInput.value.trim() || `${city} Nearest Hub`;

  savedRequests[token] = {
    name,
    center,
    category,
    city,
    phone,
    stage: 1,
    note: `Logged for ${center}. Waiting for Officer verification.`
  };
  safeSetStorage("khidmat_requests_v6", savedRequests);

  stats.families += 1;
  safeSetStorage("khidmat_stats_v6", stats);

  computeCityStats();
  renderDirectory();
  runSmartMatch();
  trackingIdInput.value = token;
  renderTracker(token);
  pushFeed(`[Demo] Booking ${token} logged at ${center} (${city}).`);

  closeAllModals();
  e.target.reset();
  selectedFacilityId = null;
  showToast(`Unique Token Generated: ${token}`);
  document.getElementById("tracker").scrollIntoView({ behavior: "smooth" });
});

// Submit Urgent Need
document.getElementById("urgentPostForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const contact = document.getElementById("urgContact").value.trim();
  if (!isValidPkPhone(contact)) {
    showToast("Enter a valid Pakistani phone number (e.g. 0300-1234567).");
    document.getElementById("urgContact").focus();
    return;
  }

  const title = document.getElementById("urgTitle").value.trim();
  const city = document.getElementById("urgCity").value.trim();
  urgentNeeds.unshift({
    id: Date.now(),
    title,
    type: document.getElementById("urgType").value,
    city,
    contact,
    fulfilled: false
  });
  safeSetStorage("khidmat_urgent_v6", urgentNeeds);
  renderUrgentNeeds();
  pushFeed(`[Demo] Urgent alert posted: ${title} (${city}).`);
  closeAllModals();
  e.target.reset();
  showToast("Urgent alert published locally!");
});

// Submit Volunteer Form (Saved Persistently)
document.getElementById("volunteerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = document.getElementById("volPhone").value.trim();
  if (!isValidPkPhone(phone)) {
    showToast("Please enter a valid Pakistani mobile (e.g. 0300-1234567).");
    document.getElementById("volPhone").focus();
    return;
  }

  const name = document.getElementById("volName").value.trim();
  const city = document.getElementById("volCity").value;
  const role = document.getElementById("volRole").value;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  savedVolunteers.unshift({ name, city, role, phone, time });
  safeSetStorage("khidmat_volunteers_v6", savedVolunteers);

  stats.volunteers += 1;
  safeSetStorage("khidmat_stats_v6", stats);

  computeCityStats();
  pushFeed(`[Demo] ${name} registered as ${city} volunteer (${role}).`);
  e.target.reset();
  showToast(`Saved ${name} in Officer Console -> Volunteers!`);
});

// Submit Supply Pledge Form (Saved Persistently)
document.getElementById("pledgeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = document.getElementById("donorPhone").value.trim();
  if (!isValidPkPhone(phone)) {
    showToast("Please enter a valid Pakistani mobile (e.g. 0300-1234567).");
    document.getElementById("donorPhone").focus();
    return;
  }

  const donor = document.getElementById("donorName").value.trim();
  const qty = parseInt(document.getElementById("pledgeQty").value, 10) || 1;
  const item = document.getElementById("pledgeItem").value;
  const hub = document.getElementById("pledgeCity").value;
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  savedPledges.unshift({ donor, phone, item, qty, hub, time });
  safeSetStorage("khidmat_pledges_v6", savedPledges);

  stats.families += qty;
  safeSetStorage("khidmat_stats_v6", stats);

  computeCityStats();
  pushFeed(`[Demo] ${donor} pledged ${qty}x ${item} to ${hub}.`);
  e.target.reset();
  showToast("Pledge saved in Officer Console -> Pledges!");
});

// SOS Simulation Triggers
document.querySelectorAll(".sos-trigger").forEach((btn) => {
  btn.addEventListener("click", () => {
    const box = document.getElementById("sosConfirmMsg");
    box.classList.remove("hidden");
    box.innerHTML = `<strong>DEMO SIMULATION (${esc(btn.dataset.sos)}):</strong><br/>Prototype alert logged locally. For real emergencies, tap the verified Dial links above (115 / 1020 / 1122).`;
    pushFeed(`[Demo Simulation] SOS triggered: ${btn.dataset.sos}.`);
    showToast("Demo SOS alert logged (Use 115/1122 for real emergency).");
  });
});

// Initial Boot
computeCityStats();
renderFeed();
runSmartMatch();
renderDirectory();
renderUrgentNeeds();
renderTracker("KHD-1001");
