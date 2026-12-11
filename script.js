"use strict";
/* ===== بيانات الدعوة: عدّل من هنا فقط ===== */
const CONFIG = {
  groom: { ar: "أحمد محمد", en: "Ahmed M. Radwan" },
  bride: { ar: "مريم أشرف", en: "Mariam Ashraf" },
  gfather: "أ. محمد رضوان",
  bfather: "أ. أشرف حسين",
  date: { year: 2026, month: 12, day: 24, hour: 18, minute: 0 }, // الشهر 1-12، الساعة 24
  utcOffset: 2, // توقيت القاهرة (UTC+2 في الشتاء)
  start: "6:00 مساءً",
  dinner: "7:30 – 8:00 مساءً",
  venue: "نادي نقابة المهندسين , قاعة الياسمين",
  mapUrl: "https://maps.app.goo.gl/JqmaKJZ2kGxKFoYo6"
};
/* ========================================= */
(function () {
  var root = document.documentElement; root.classList.add("js");
  var D = CONFIG.date;
  var days = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
  var months = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var data = Object.assign({}, CONFIG, {
    dayName: days[new Date(Date.UTC(D.year, D.month - 1, D.day)).getUTCDay()],
    dateText: D.day + " " + months[D.month - 1] + " " + D.year,
    coupleEn: CONFIG.groom.en + "  &  " + CONFIG.bride.en,
    monogram: CONFIG.groom.en.charAt(0) + " ⚭ " + CONFIG.bride.en.charAt(0)
  });
  data.groom.first = CONFIG.groom.ar.split(" ")[0];
  data.bride.first = CONFIG.bride.ar.split(" ")[0];
  document.querySelectorAll("[data-bind]").forEach(function (el) {
    var v = el.dataset.bind.split(".").reduce(function (o, k) { return o && o[k]; }, data);
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-map]").forEach(function (a) { a.href = CONFIG.mapUrl; });
  document.title = "دعوة زفاف " + data.groom.first + " & " + data.bride.first;

  /* افتتاحية */
  var splash = document.getElementById("splash");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(function () {
    splash.classList.add("out"); document.body.classList.remove("locked");
    setTimeout(function () { splash.hidden = true; }, 1100);
  }, reduce ? 100 : 2400);

  /* القائمة وشريط التنقل */
  var header = document.getElementById("top"), nav = document.getElementById("nav"), mb = document.getElementById("menuBtn");
  function closeMenu() { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); }
  mb.addEventListener("click", function () {
    var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o);
  });
  nav.addEventListener("click", closeMenu);
  addEventListener("scroll", function () { header.classList.toggle("sc", scrollY > 40); }, { passive: true });

  /* ظهور الأقسام */
  var items = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (e) { io.observe(e); });
  } else items.forEach(function (e) { e.classList.add("in"); });

  /* العد التنازلي: يتوقف عند الموعد */
  var target = Date.UTC(D.year, D.month - 1, D.day, D.hour - CONFIG.utcOffset, D.minute);
  var cells = {}; document.querySelectorAll("[data-u]").forEach(function (e) { cells[e.dataset.u] = e; });
  var box = document.getElementById("count"), msg = document.getElementById("doneMsg"), timer;
  function set(k, v) {
    var el = cells[k]; if (el.textContent == v) return;
    el.textContent = v;
    if (el.animate && !reduce) el.animate([{ transform: "translateY(-8px)", opacity: .3 }, { transform: "none", opacity: 1 }], { duration: 400, easing: "ease-out" });
  }
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) { clearInterval(timer); box.hidden = true; msg.hidden = false; return; }
    var s = Math.floor(diff / 1000);
    set("d", Math.floor(s / 86400)); set("h", Math.floor(s % 86400 / 3600)); set("m", Math.floor(s % 3600 / 60)); set("s", s % 60);
  }
  tick(); timer = setInterval(tick, 1000);
})();
