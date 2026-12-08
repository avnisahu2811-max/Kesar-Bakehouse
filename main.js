/* Kesar Bakehouse: site interactions (vanilla JS, no libraries) */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const WHATSAPP = "919876543210";

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Mobile navigation ---------- */
  const toggle = $(".nav__toggle");
  const menu = $("#nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      menu.classList.toggle("is-open", !open);
    });
    $$("a", menu).forEach((a) =>
      a.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      })
    );
  }

  /* ---------- Highlight current page in nav ---------- */
  const page = location.pathname.split("/").pop() || "index.html";
  $$(".nav__menu a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === page && !a.classList.contains("btn")) {
      a.classList.add("is-active");
      a.setAttribute("aria-current", "page");
    }
  });

  /* ---------- Scroll reveal ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Back to top ---------- */
  const toTop = $(".to-top");
  if (toTop) {
    window.addEventListener("scroll", () => toTop.classList.toggle("is-visible", window.scrollY > 600), { passive: true });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------- Testimonial slider ---------- */
  const slides = $$(".slide");
  const dotsWrap = $(".dots");
  if (slides.length && dotsWrap) {
    let current = 0;
    let timer;
    const dots = slides.map((_, i) => {
      const d = document.createElement("button");
      d.className = "dot" + (i === 0 ? " is-active" : "");
      d.setAttribute("aria-label", "Show testimonial " + (i + 1));
      d.addEventListener("click", () => { show(i); restart(); });
      dotsWrap.appendChild(d);
      return d;
    });
    function show(i) {
      slides[current].classList.remove("is-active");
      dots[current].classList.remove("is-active");
      current = (i + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dots[current].classList.add("is-active");
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => show(current + 1), 5500);
    }
    const box = $(".testimonials");
    box.addEventListener("mouseenter", () => clearInterval(timer));
    box.addEventListener("mouseleave", restart);
    restart();
  }

  /* ---------- Gallery lightbox ---------- */
  const lightbox = $(".lightbox");
  if (lightbox) {
    const lbImg = $("img", lightbox);
    const lbTitle = $("h3", lightbox);
    const lbText = $("p", lightbox);
    const closeBtn = $(".lightbox__close", lightbox);
    let lastFocus = null;
    const close = () => {
      lightbox.classList.remove("is-open");
      if (lastFocus) lastFocus.focus();
    };
    $$(".gallery__item").forEach((item) =>
      item.addEventListener("click", () => {
        lastFocus = item;
        const img = $("img", item);
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.alt;
        lbTitle.textContent = item.dataset.title;
        lbText.textContent = item.dataset.text;
        lightbox.classList.add("is-open");
        closeBtn.focus();
      })
    );
    closeBtn.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lightbox.classList.contains("is-open")) close(); });
  }

  /* ---------- Menu: filter + search ---------- */
  const filters = $$(".filter");
  const items = $$(".menu-item");
  const search = $("#menu-search");
  const empty = $("#menu-empty");
  if (items.length) {
    let activeCat = "all";
    const apply = () => {
      const q = (search ? search.value : "").trim().toLowerCase();
      let shown = 0;
      items.forEach((it) => {
        const okCat = activeCat === "all" || it.dataset.category === activeCat;
        const okText = !q || it.dataset.name.includes(q) || it.textContent.toLowerCase().includes(q);
        const visible = okCat && okText;
        it.classList.toggle("is-hidden", !visible);
        if (visible) { it.classList.add("is-in"); shown++; }
      });
      if (empty) empty.classList.toggle("is-visible", shown === 0);
    };
    filters.forEach((btn) =>
      btn.addEventListener("click", () => {
        filters.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
        activeCat = btn.dataset.filter;
        apply();
      })
    );
    if (search) search.addEventListener("input", apply);
  }

  /* ---------- Opening hours: open / closed now (shop time is IST) ---------- */
  const status = $("#open-status");
  if (status) {
    // [open, close] in minutes from midnight; null = closed. Index = day (0 = Sunday)
    const hours = [[480, 1320], null, [450, 1290], [450, 1290], [450, 1290], [450, 1290], [450, 1320]];
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const day = nowIST.getDay();
    const mins = nowIST.getHours() * 60 + nowIST.getMinutes();
    const today = hours[day];
    const open = today && mins >= today[0] && mins < today[1];
    status.textContent = open ? "Open now" : "Closed right now";
    status.classList.add(open ? "is-open" : "is-closed");
    const row = $(`#hours tr[data-day="${day}"]`);
    if (row) row.classList.add("is-today");
  }

  /* ---------- Order / enquiry form ---------- */
  const form = $("#order-form");
  if (form) {
    const orderFields = $("#order-fields");
    const dateInput = $("#date");
    const msg = $("#message");
    const msgLabel = $("#message-label");
    const count = $("#char-count");
    const success = $("#form-success");
    const itemSelect = $("#item");

    // Earliest date = tomorrow (local)
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    const pad = (n) => String(n).padStart(2, "0");
    const minDate = `${tmr.getFullYear()}-${pad(tmr.getMonth() + 1)}-${pad(tmr.getDate())}`;
    dateInput.min = minDate;

    // Prefill item when arriving from the menu (?item=Kesar+Pista+Cake)
    const wanted = new URLSearchParams(location.search).get("item");
    if (wanted) {
      const opt = $$("option", itemSelect).find((o) => o.textContent.trim().toLowerCase() === wanted.trim().toLowerCase());
      if (opt) itemSelect.value = opt.value;
    }

    const isOrder = () => form.elements.type.value === "order";
    const syncType = () => {
      orderFields.hidden = !isOrder();
      msgLabel.innerHTML = isOrder()
        ? "Design ideas or message on cake"
        : 'Your question <span class="req">*</span>';
      msg.placeholder = isOrder()
        ? "e.g. 'Happy 10th Birthday Aarav', blue and gold theme"
        : "e.g. Do you make sugar-free cakes for diabetics?";
    };
    $$('input[name="type"]', form).forEach((r) => r.addEventListener("change", syncType));
    syncType();

    msg.addEventListener("input", () => (count.textContent = msg.value.length));

    const setError = (input, bad, text) => {
      const field = input.closest(".field");
      field.classList.toggle("has-error", bad);
      if (text) $(".error", field).textContent = text;
      input.setAttribute("aria-invalid", String(bad));
      return bad;
    };

    // Clear an error as soon as the user fixes the field
    $$(".input", form).forEach((el) =>
      el.addEventListener("input", () => setError(el, false))
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = form.elements;
      const phone = f.phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      const errors = [];

      if (setError(f.name, f.name.value.trim().length < 2)) errors.push(f.name);
      if (setError(f.phone, !/^[6-9]\d{9}$/.test(phone))) errors.push(f.phone);
      if (setError(f.email, f.email.value.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()))) errors.push(f.email);

      if (isOrder()) {
        if (setError(itemSelect, !itemSelect.value)) errors.push(itemSelect);
        if (setError(f.qty, f.qty.value.trim() === "")) errors.push(f.qty);
        let dateBad = !f.date.value || f.date.value < minDate;
        let dateMsg = "Please choose a date from tomorrow onwards.";
        if (!dateBad && itemSelect.value === "Custom Celebration Cake") {
          const twoDays = new Date(); twoDays.setDate(twoDays.getDate() + 2);
          const min2 = `${twoDays.getFullYear()}-${pad(twoDays.getMonth() + 1)}-${pad(twoDays.getDate())}`;
          if (f.date.value < min2) { dateBad = true; dateMsg = "Custom cakes need at least 48 hours' notice."; }
        }
        if (setError(f.date, dateBad, dateMsg)) errors.push(f.date);
        setError(msg, false);
      } else {
        if (setError(msg, msg.value.trim().length < 5)) errors.push(msg);
      }

      if (errors.length) {
        success.classList.remove("is-visible");
        errors[0].focus();
        return;
      }

      // Build a summary and a ready-to-send WhatsApp message
      const ref = "KB" + Date.now().toString().slice(-6);
      const lines = isOrder()
        ? [
            `Order request ${ref}`,
            `Name: ${f.name.value.trim()}`,
            `Phone: ${phone}`,
            `Item: ${itemSelect.value} (${f.qty.value.trim()})`,
            `Date: ${new Date(f.date.value + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`,
            `Mode: ${f.mode.value}`,
            msg.value.trim() ? `Notes: ${msg.value.trim()}` : "",
          ]
        : [`Enquiry ${ref}`, `Name: ${f.name.value.trim()}`, `Phone: ${phone}`, `Question: ${msg.value.trim()}`];
      const text = lines.filter(Boolean).join("\n");
      const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

      success.innerHTML = "";
      const title = document.createElement("b");
      title.textContent = `Thank you, ${f.name.value.trim().split(" ")[0]}! Your reference is ${ref}.`;
      const p = document.createElement("p");
      p.style.margin = "0 0 10px";
      p.textContent = isOrder()
        ? `We'll call ${phone} within 2 hours (during opening times) to confirm price and design.`
        : `We'll reply to ${phone} within 2 hours during opening times.`;
      const a = document.createElement("a");
      a.href = wa; a.target = "_blank"; a.rel = "noopener";
      a.className = "btn btn--primary";
      a.textContent = "Also send it on WhatsApp";
      success.append(title, p, a);
      success.classList.add("is-visible");
      success.focus();

      form.reset();
      count.textContent = "0";
      syncType();
    });
  }
})();
