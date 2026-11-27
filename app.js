"use strict";
(() => {
  const B = window.BARBER;
  const $ = s => document.querySelector(s);
  const money = n => `${new Intl.NumberFormat("ru-RU").format(n)} ${B.currency}`;
  const minutes = n => n >= 60 ? `${Math.floor(n / 60)} ч${n % 60 ? ` ${n % 60} мин` : ""}` : `${n} мин`;
  const pad = n => String(n).padStart(2, "0");
  const byId = id => B.services.find(s => s.id === id);
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icon = id => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const state = { services: new Set(), master: "any", day: 0, time: "" };
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
  const dayMonth = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

  $("#hero-hours").textContent = B.hours;
  $("#c-address").textContent = B.address;
  $("#c-hours").textContent = B.hours;

  /* ---------- прайс ---------- */
  function renderPrices() {
    const groups = [...new Set(B.services.map(s => s.group))];
    $("#price-list").innerHTML = groups.map(g => `
      <div class="price-group">
        <h3>${esc(g)}</h3>
        ${B.services.filter(s => s.group === g).map(s => `
          <button type="button" class="price-row" data-service="${s.id}" aria-pressed="${state.services.has(s.id)}">
            <span class="price-main"><span class="price-name">${esc(s.name)}</span><span class="price-note">${esc(s.note)}</span></span>
            <span class="price-time">${minutes(s.time)}</span>
            <span class="price-dots" aria-hidden="true"></span>
            <span class="price-cost">${money(s.price)}</span>
            <span class="price-toggle" aria-hidden="true">${icon(state.services.has(s.id) ? "i-check" : "i-plus")}</span>
          </button>`).join("")}
      </div>`).join("");
  }

  /* ---------- мастера и работы ---------- */
  function renderMasters() {
    $("#master-grid").innerHTML = B.masters.map((m, i) => `
      <article class="master" style="--i:${i}">
        <div class="master-photo"><img src="${m.photo}" width="800" height="1066" alt="Мастер ${esc(m.name)}" loading="lazy"></div>
        <div class="master-info">
          <h3>${esc(m.name)}</h3>
          <p>${esc(m.role)}</p>
          <button type="button" class="btn btn-ghost btn-sm" data-book-master="${m.id}">Записаться к ${esc(m.name)}у ${icon("i-arrow")}</button>
        </div>
      </article>`).join("");
    $("#work-grid").innerHTML = B.works.map((w, i) => `
      <figure class="work work-${i + 1}"><img src="${w.photo}" width="900" height="900" alt="${esc(w.title)}" loading="lazy"><figcaption>${esc(w.title)}</figcaption></figure>`).join("");
  }

  /* ---------- запись ---------- */
  const duration = () => [...state.services].reduce((t, id) => t + byId(id).time, 0);
  const total = () => [...state.services].reduce((t, id) => t + byId(id).price, 0);
  // условная «занятость» слотов: одинаковая при каждом открытии, разная для дней и мастеров
  function busy(master, key, time) {
    let h = 0;
    for (const c of `${master}|${key}|${time}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % 100 < 32;
  }
  function slotsFor(dayIndex) {
    const day = days[dayIndex];
    const need = Math.max(duration(), B.slotMinutes);
    const now = new Date();
    const list = [];
    for (let m = B.open * 60; m + need <= B.close * 60; m += B.slotMinutes) {
      const time = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
      const start = new Date(day); start.setMinutes(m);
      const past = start - now < 30 * 60000;
      const masters = state.master === "any" ? B.masters.map(x => x.id) : [state.master];
      const taken = masters.every(id => busy(id, dayKey(day), time));
      list.push({ time, disabled: past || taken, reason: past ? "past" : taken ? "busy" : "" });
    }
    return list;
  }
  function renderBooking() {
    $("#b-services").innerHTML = B.services.map(s => `
      <button type="button" class="chip" data-service="${s.id}" aria-pressed="${state.services.has(s.id)}">${esc(s.name)}<small>${money(s.price)}</small></button>`).join("");
    $("#b-masters").innerHTML = [{ id: "any", name: "Любой мастер", photo: "" }, ...B.masters].map(m => `
      <button type="button" class="chip chip-master" data-master="${m.id}" aria-pressed="${state.master === m.id}">
        ${m.photo ? `<img src="${m.photo}" width="40" height="40" alt="">` : `<span class="any-dot">${icon("i-scissors")}</span>`}${esc(m.name)}
      </button>`).join("");
    $("#b-days").innerHTML = days.map((d, i) => `
      <button type="button" class="day" data-day="${i}" aria-pressed="${state.day === i}">
        <span>${i === 0 ? "Сегодня" : i === 1 ? "Завтра" : weekday.format(d)}</span><b>${d.getDate()}</b>
      </button>`).join("");
    const slots = slotsFor(state.day);
    if (state.time && !slots.some(s => s.time === state.time && !s.disabled)) state.time = "";
    const free = slots.filter(s => !s.disabled).length;
    $("#b-slots").innerHTML = slots.map(s => `
      <button type="button" class="slot" data-time="${s.time}" aria-pressed="${state.time === s.time}" ${s.disabled ? "disabled" : ""} ${s.reason === "busy" ? 'title="Занято"' : ""}>${s.time}</button>`).join("");
    $("#slots-note").textContent = free ? `Свободно: ${free}. Серым — занято или уже прошло.` : "На этот день свободного времени нет — выберите другой день.";
    renderSummary();
  }
  function renderSummary() {
    const services = [...state.services].map(byId);
    const master = state.master === "any" ? "Любой мастер" : B.masters.find(m => m.id === state.master).name;
    const d = days[state.day];
    const rows = [
      ["Услуги", services.length ? services.map(s => s.name).join(", ") : "—"],
      ["Мастер", master],
      ["Когда", state.time ? `${dayMonth.format(d)}, ${state.time}` : "—"],
      ["Длительность", services.length ? minutes(duration()) : "—"]
    ];
    $("#summary-list").innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    $("#summary-total").textContent = money(total());
    $("#summary-error").textContent = "";
  }
  function toggleService(id) {
    state.services.has(id) ? state.services.delete(id) : state.services.add(id);
    renderPrices();
    renderBooking();
  }
  function toast(text) {
    const el = $("#toast");
    el.textContent = text;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { el.textContent = ""; }, 2600);
  }

  document.addEventListener("click", e => {
    const service = e.target.closest("[data-service]");
    if (service) {
      const id = service.dataset.service;
      const wasOn = state.services.has(id);
      toggleService(id);
      if (service.classList.contains("price-row")) {
        document.querySelector(`.price-row[data-service="${id}"]`)?.focus({ preventScroll: true });
        toast(wasOn ? `«${byId(id).name}» убрано из записи` : `«${byId(id).name}» добавлено в запись`);
      } else document.querySelector(`.chip[data-service="${id}"]`)?.focus({ preventScroll: true });
    }
    const master = e.target.closest("[data-master]");
    if (master) { state.master = master.dataset.master; renderBooking(); document.querySelector(`[data-master="${state.master}"]`)?.focus({ preventScroll: true }); }
    const day = e.target.closest("[data-day]");
    if (day) { state.day = Number(day.dataset.day); renderBooking(); document.querySelector(`[data-day="${state.day}"]`)?.focus({ preventScroll: true }); }
    const slot = e.target.closest("[data-time]");
    if (slot && !slot.disabled) { state.time = slot.dataset.time; renderBooking(); document.querySelector(`[data-time="${state.time}"]`)?.focus({ preventScroll: true }); }
    const bookMaster = e.target.closest("[data-book-master]");
    if (bookMaster) {
      state.master = bookMaster.dataset.bookMaster;
      renderBooking();
      $("#booking").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
    }
    if (e.target.closest("[data-close]")) e.target.closest("dialog").close();
  });

  $("#booking-form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = String(f.get("name")).trim(), phone = String(f.get("phone")).trim(), comment = String(f.get("comment")).trim();
    const error = !state.services.size ? "Выберите хотя бы одну услугу." :
      !state.time ? "Выберите день и свободное время." :
      !name ? "Укажите имя." :
      phone.replace(/\D/g, "").length < 7 ? "Укажите телефон (не меньше 7 цифр)." : "";
    $("#summary-error").textContent = error;
    if (error) {
      const target = !state.services.size ? "#b-services" : !state.time ? "#b-slots" : !name ? '[name="name"]' : '[name="phone"]';
      $(target).scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
      if (target.startsWith("[")) $(target).focus({ preventScroll: true });
      return;
    }
    const master = state.master === "any" ? "любой свободный мастер" : B.masters.find(m => m.id === state.master).name;
    const text = [
      `Здравствуйте! Хочу записаться в барбершоп «${B.name}».`, "",
      `Услуги: ${[...state.services].map(id => byId(id).name).join(", ")}`,
      `Мастер: ${master}`,
      `Когда: ${dayMonth.format(days[state.day])}, ${state.time}`,
      `Примерно: ${minutes(duration())}, ${money(total())}`, "",
      `Имя: ${name}`, `Телефон: ${phone}`,
      comment ? `Комментарий: ${comment}` : ""
    ].filter((line, i, arr) => line || arr[i - 1] !== "").join("\n").trim();
    $("#message-preview").textContent = text;
    const to = /^\d{10,15}$/.test(B.whatsapp) ? B.whatsapp : "";
    $("#whatsapp-link").href = `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
    $("#message-dialog").showModal();
  });
  $("#copy-message").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#message-preview").textContent); toast("Сообщение скопировано"); }
    catch { toast("Выделите текст и скопируйте вручную"); }
  });
  $("#message-dialog").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  /* ---------- меню и нижняя кнопка на телефоне ---------- */
  const menuBtn = $(".menu-btn"), nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); } });
  if ("IntersectionObserver" in window) {
    const hideFor = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => en.isIntersecting ? hideFor.add(en.target) : hideFor.delete(en.target));
      $("#mobile-cta").classList.toggle("is-hidden", hideFor.size > 0);
    }, { threshold: 0.15 });
    [".hero", "#booking"].forEach(s => io.observe($(s)));
  }

  renderPrices();
  renderMasters();
  renderBooking();
})();
