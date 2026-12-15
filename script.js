"use strict";
/* ===== بيانات الدعوة: عدّل من هنا فقط ===== */
const CONFIG = {
  groom: { ar: "أحمد محمد", en: "Ahmed M. Radwan" },
  bride: { ar: "مريم أشرف", en: "Mariam Ashraf" },
  gfather: "أ. محمد رضوان",
  bfather: "أ. أشرف حسين",
  date: { year: 2026, month: 12, day: 24, hour: 18, minute: 0 },
  utcOffset: 2,
  start: "6:00 مساءً",
  venue: "نادي نقابة المهندسين , قاعة الياسمين",
  mapUrl: "https://maps.app.goo.gl/JqmaKJZ2kGxKFoYo6"
};
/* ========================================= */
(function () {
  var root = document.documentElement;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  root.classList.add("js");
  var D = CONFIG.date;
  var days = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var data = Object.assign({}, CONFIG, {
    dayName: days[new Date(Date.UTC(D.year, D.month - 1, D.day)).getUTCDay()],
    dateText: D.day + " " + months[D.month - 1] + " " + D.year,
    coupleEn: CONFIG.groom.en + "  &  " + CONFIG.bride.en,
    monogram: CONFIG.groom.en.charAt(0) + "" + CONFIG.bride.en.charAt(0)
  });
  data.groom.first = CONFIG.groom.ar.split(" ")[0];
  data.bride.first = CONFIG.bride.ar.split(" ")[0];
  document.querySelectorAll("[data-bind]").forEach(function (el) {
    var v = el.dataset.bind.split(".").reduce(function (o, k) { return o && o[k]; }, data);
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-map]").forEach(function (a) { a.href = CONFIG.mapUrl; });
  document.title = "دعوة خطوبة " + data.groom.first + " & " + data.bride.first;

  /* القائمة وشريط التنقل */
  var header = document.getElementById("top");
  var nav = document.getElementById("nav");
  var mb = document.getElementById("menuBtn");
  function closeMenu() { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }
  mb.addEventListener("click", function () {
    var o = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", o);
  });
  nav.addEventListener("click", closeMenu);

  /* إظهار الهيدر + رجوع غلاف الدعوة للخلف مع Blur عند أول Scroll */
  var hero = document.getElementById("hero");
  var heroCard = document.getElementById("heroCard");
  var openInvitation = document.getElementById("openInvitation");
  if (openInvitation && heroCard) {
    function openCover() {
      if (heroCard.classList.contains("opened")) return;
      heroCard.classList.add("opened");
      document.body.classList.remove("locked");
      openInvitation.setAttribute("aria-label", "تم فتح الدعوة");
      openInvitation.disabled = true;
      window.setTimeout(function () {
        var invitationSection = document.getElementById("invitation");
        if (invitationSection) {
          invitationSection.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      }, reduce ? 50 : 1250);
    }
    document.addEventListener("click", openCover);
  }
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ticking = false;
  function updateScrollEffects() {
    var y = window.scrollY || 0;
    header.classList.toggle("sc", y > 40);
    if (heroCard && hero) {
      var progress = Math.max(0, Math.min(1, y / Math.max(1, hero.offsetHeight * 0.82)));
      if (reduce) progress = 0;
      var scale = 1 - progress * 0.16;
      var moveY = progress * 24;
      var blur = progress * 8;
      var opacity = 1 - progress * 0.16;
      heroCard.style.transform = "translateY(" + moveY + "px) scale(" + scale + ")";
      heroCard.style.filter = "blur(" + blur + "px)";
      heroCard.style.opacity = opacity;
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });
  updateScrollEffects();

  /* ظهور الأقسام */
  var items = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (e) { io.observe(e); });
  } else items.forEach(function (e) { e.classList.add("in"); });

  /* العد التنازلي: يتوقف عند الموعد */
  var target = Date.UTC(D.year, D.month - 1, D.day, D.hour - CONFIG.utcOffset, D.minute);
  var cells = {};
  document.querySelectorAll("[data-u]").forEach(function (e) { cells[e.dataset.u] = e; });
  var box = document.getElementById("count");
  var msg = document.getElementById("doneMsg");
  var timer;
  function set(k, v) {
    var el = cells[k];
    if (el.textContent == v) return;
    el.textContent = v;
    if (el.animate && !reduce) el.animate(
      [{ transform: "translateY(-8px)", opacity: .3 }, { transform: "none", opacity: 1 }],
      { duration: 400, easing: "ease-out" }
    );
  }
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(timer);
      box.hidden = true;
      msg.hidden = false;
      return;
    }
    var s = Math.floor(diff / 1000);
    set("d", Math.floor(s / 86400));
    set("h", Math.floor(s % 86400 / 3600));
    set("m", Math.floor(s % 3600 / 60));
    set("s", s % 60);
  }
  tick();
  timer = setInterval(tick, 1000);
})();

/* ===== Supabase Photo Upload ===== */
const SUPABASE_URL = "https://mjoqyaedzyzpcstqrgcz.supabase.co";
const SUPABASE_KEY = "sb_publishable_wQcX7Ud8X6Ptfe4P8EsdzA_mYC2C2Bk";
const BUCKET_NAME = "Engagement photos";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const photoInput = document.getElementById("photoUpload");

const MAX_FILES = 10;
const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1920;
const IMAGE_QUALITY = 0.82;

const uploadStatus = document.createElement("p");
uploadStatus.id = "uploadStatus";
uploadStatus.style.cssText = `
  margin-top: 16px;
  font: 500 15px Tajawal, sans-serif;
  color: #A58A52;
  line-height: 1.8;
  text-align: center;
`;
photoInput.insertAdjacentElement("afterend", uploadStatus);

async function compressImage(file) {
  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = imageUrl;
    });
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", IMAGE_QUALITY));
    if (!blob) throw new Error("تعذر تجهيز الصورة");
    return blob;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

async function uploadOnePhoto(file) {
  const compressedImage = await compressImage(file);
  const filePath = "uploads/" + crypto.randomUUID() + ".jpg";
  const { error } = await supabaseClient.storage.from(BUCKET_NAME).upload(filePath, compressedImage, {
    contentType: "image/jpeg",
    cacheControl: "3600",
    upsert: false
  });
  if (error) throw error;
}

photoInput.addEventListener("change", async function () {
  const files = Array.from(this.files || []);
  if (!files.length) return;
  if (files.length > MAX_FILES) {
    uploadStatus.textContent = `ممكن تختاري لحد ${MAX_FILES} صور في المرة الواحدة.`;
    this.value = "";
    return;
  }
  const invalidFile = files.find(file => !file.type.startsWith("image/") || file.size > MAX_FILE_SIZE);
  if (invalidFile) {
    uploadStatus.textContent = "في صورة غير مدعومة أو حجمها أكبر من 15 ميجابايت.";
    this.value = "";
    return;
  }
  this.disabled = true;
  let completed = 0;
  let failed = 0;
  let nextIndex = 0;
  uploadStatus.textContent = `جاري رفع ${files.length} صور... برجاء الانتظار`;
  async function worker() {
    while (nextIndex < files.length) {
      const index = nextIndex++;
      try {
        await uploadOnePhoto(files[index]);
        completed++;
      } catch (error) {
        console.error("Photo upload error:", error);
        failed++;
      }
      uploadStatus.textContent = `تم رفع ${completed} من ${files.length} صور...`;
    }
  }
  try {
    await Promise.all([worker(), worker()]);
    if (failed === 0) {
      uploadStatus.textContent = "تم رفع جميع الصور بنجاح شكرًا لمشاركتكم فرحتنا.";
    } else {
      uploadStatus.textContent = `تم رفع ${completed} صور، وتعذر رفع ${failed} صور. يمكنكم المحاولة مرة أخرى.`;
    }
  } finally {
    this.disabled = false;
    this.value = "";
  }
});
