/* Nouff Zarie — القوايم والـ modal من Bootstrap (data-bs-*). هنا: الفورمز والـ navbar والفيديو بس.
   مفيش نصوص هنا: كل الرسايل في الـ HTML عشان تتترجم من Blade. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Forms ---------- */
  const setValidity = (field) => {
    const ok = field.checkValidity();
    field.classList.toggle("is-invalid", !ok);
    field.setAttribute("aria-invalid", String(!ok));
    return ok;
  };

  $$("form[data-validate]").forEach((form) => {
    const fields = $$("input, select, textarea", form);
    form.addEventListener("submit", (e) => {
      const invalid = fields.filter((f) => !setValidity(f));
      const formError = $("[data-form-error]", form);
      if (formError) formError.hidden = !invalid.length;
      if (invalid.length) {
        e.preventDefault();
        invalid[0].focus();
        return;
      }
      // الإرسال عادي للسيرفر. رسالة النجاح السيرفر هو اللي بيظهرها، مش الـ JS
      form.classList.add("is-sending");
      (e.submitter || $("[type=submit]", form)).setAttribute("aria-disabled", "true");
      if (form.dataset.payModal) bootstrap.Modal.getOrCreateInstance(form.dataset.payModal).show();
    });
    // بعد أول غلطة بس: التصحيح بيبان وهو بيكتب
    fields.forEach((f) =>
      f.addEventListener("input", () => {
        if (!f.classList.contains("is-invalid")) return;
        // الـ radio: اختيار واحد بيصلّح المجموعة كلها
        fields.filter((x) => x === f || (f.type === "radio" && x.name === f.name)).forEach(setValidity);
      })
    );
  });

  // رجوع بزرار الـ back: المتصفح بيرجّع الصفحة من الذاكرة والزرار لسه مقفول
  window.addEventListener("pageshow", () => {
    $$("form.is-sending").forEach((form) => {
      form.classList.remove("is-sending");
      $$("[type=submit]", form).forEach((btn) => btn.removeAttribute("aria-disabled"));
      if (form.dataset.payModal) bootstrap.Modal.getOrCreateInstance(form.dataset.payModal).hide();
    });
  });

  /* ---------- Booking ---------- */
  // data-panel="a b": الجزء بيظهر لو اختيار منهم متفعّل. المخفي بيبقى disabled عشان مايتبعتش ومايتفحصش
  const showPanels = (active) => {
    $$("[data-panel]").forEach((el) => {
      const on = el.dataset.panel.split(" ").some((name) => active.includes(name));
      el.toggleAttribute("hidden", !on);
      if ("disabled" in el) el.disabled = !on;
    });
  };

  const booking = $("[data-booking]");
  if (booking) {
    const picked = (name) => $(`input[name="${name}"]:checked`, booking);
    const session = $("#session");
    const setSum = (key, text) => {
      const el = $(`[data-sum="${key}"]`);
      if (el.textContent !== text) el.textContent = text;
    };

    // اللينكات اللي جاية من صفحات الخدمات: booking.html?service=package&sessions=6
    const params = new URLSearchParams(location.search);
    const isPackage = params.get("service") === "package";
    const service = $$('input[name="service"]', booking).find((el) => el.value === (isPackage ? "individual" : params.get("service")));
    if (service) {
      service.checked = true;
      $('input[name="type"][value="paid"]', booking).checked = true;
      const wanted = [...session.options].find((opt) => opt.value === params.get("sessions"));
      if (isPackage && wanted) wanted.selected = true;
    }

    const update = () => {
      const type = picked("type");
      const free = type.value === "free";
      const card = free ? type : picked("service");
      const individual = card.value === "individual";
      const format = picked("format");
      // السعر جوه القايمة بيتغير مع أونلاين / حضوري
      [...session.options].forEach((opt) => {
        if (opt.dataset.package) opt.textContent = `${opt.dataset.package} · ${opt.dataset[format.value]}`;
      });
      const option = session.selectedOptions[0];
      const hasPackage = individual && Boolean(option.dataset.package);
      showPanels([type.value, card.value, hasPackage && "package"]);

      const paysOnce = hasPackage || card.value === "coaching";
      const parts = [individual && format.dataset.label, individual && option.dataset.label, paysOnce && picked("payment_option").dataset.label];
      const selection = parts.filter(Boolean).join(" · ");
      const data = individual ? option.dataset : card.dataset;
      setSum("name", card.dataset.name);
      setSum("duration", data.duration);
      setSum("total", individual ? option.dataset[format.value] : card.dataset.total);
      setSum("selection", selection);
      $('[data-sum="selection"]').closest(".summary-row").hidden = !selection;
    };
    booking.addEventListener("change", update);
    window.addEventListener("pageshow", update);
    update();
  }

  // الميعاد: مفيش اختيار لتاريخ فات (والسيرفر لازم يتأكد كمان)
  $$("[data-min-today]").forEach((field) => {
    const now = new Date();
    field.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  });

  // الاسم على الشهادة: بيتملي من الاسم الأول والأخير لحد ما العميل يغيّره بإيده
  const fullName = $("[data-full-name]");
  if (fullName) {
    const parts = $$(fullName.dataset.fullName.split(" ").join(","));
    let typed = false;
    fullName.addEventListener("input", () => (typed = true));
    parts.forEach((part) =>
      part.addEventListener("input", () => {
        if (!typed) fullName.value = parts.map((el) => el.value.trim()).filter(Boolean).join(" ");
      })
    );
  }

  // الدفع: بيانات الكارت مع اختيار الكارت بس
  const payMethods = $$('input[name="method"]');
  if (payMethods.length) {
    const update = () => showPanels(payMethods.filter((el) => el.checked).map((el) => el.value));
    payMethods.forEach((el) => el.addEventListener("change", update));
    window.addEventListener("pageshow", update);
  }

  /* ---------- Register interest / corporate enquiry ---------- */
  // القايمة بتتحدد من اللينك باسم الحقل: ?program=ethics أو ?about=lecture، والملخص بيتغير معاها
  const summarySelect = $("[data-summary-select]");
  if (summarySelect) {
    const wanted = new URLSearchParams(location.search).get(summarySelect.name);
    const option = [...summarySelect.options].find((opt) => opt.value && opt.value === wanted);
    if (option) option.selected = true;

    const title = $("[data-summary-title]");
    const update = () => {
      title.textContent = summarySelect.selectedOptions[0].dataset.name || title.dataset.summaryTitle;
    };
    summarySelect.addEventListener("change", update);
    window.addEventListener("pageshow", update);
    update();
  }

  /* ---------- On this page (terms / privacy) ---------- */
  const toc = $("[data-toc]");
  if (toc) {
    const links = $$("a", toc);
    const setActive = (id) =>
      links.forEach((link) => {
        if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    // القسم اللي فوق في الشاشة هو اللي بيتعلّم في القايمة
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-15% 0px -75% 0px" }
    );
    links.forEach((link) => observer.observe($(link.hash)));
    setActive(links[0].hash.slice(1));

    // الموبايل: القايمة بتتقفل بعد الاختيار
    toc.addEventListener("click", (e) => {
      const list = $(".collapse", toc);
      if (e.target.closest("a") && list.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(list).hide();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  // تلقائي على كل الأقسام من غير كلاسات في الـ HTML. لو الـ JS وقف كل حاجة بتفضل باينة
  // الفورمز والسلة والنصوص الطويلة من غير حركة عشان مانعطلش اللي بيكتب أو بيقرأ
  const calm = ".booking, .shop, .legal, .contact, .article-txt, .modal";
  if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const parts = $$("main section > .container-fluid")
      .filter((box) => !box.closest(calm))
      .flatMap((box) => [...box.children])
      .flatMap((el) => (el.matches(".row") ? [...el.children] : [el]))
      .filter((el) => el.getBoundingClientRect().top > innerHeight);

    const show = (el) => {
      el.classList.add("is-visible");
      setTimeout(() => el.classList.remove("reveal", "is-visible"), 1800);
    };
    const seen = new IntersectionObserver(
      (entries) =>
        entries
          .filter((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)
          .forEach(({ target }) => {
            seen.unobserve(target);
            show(target);
          }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    parts.forEach((el) => {
      // الكروت اللي في نفس الصف بتيجي ورا بعض
      const column = el.parentElement.matches(".row") ? [...el.parentElement.children].filter((x) => x.offsetTop === el.offsetTop).indexOf(el) : 0;
      el.style.setProperty("--i", Math.min(column, 4));
      $$(".aaflj li, .framework-list li", el).forEach((li, n) => li.style.setProperty("--n", n));
      el.classList.add("reveal");
      seen.observe(el);
    });
    // الطباعة، أو تصوير الصفحة كلها من Edge (بياخد الـ focus): كله يبان على طول
    const showAll = () => $$(".reveal").forEach((el) => el.classList.remove("reveal", "is-visible"));
    window.addEventListener("beforeprint", showAll);
    window.addEventListener("blur", showAll);
  }

  /* ---------- Navbar (mobile) ---------- */
  const navContent = $("#navbarContent");
  if (navContent) {
    // القايمة مفتوحة: الصفحة اللي وراها ماتتحركش
    navContent.addEventListener("show.bs.collapse", () => document.body.classList.add("nav-open"));
    navContent.addEventListener("hidden.bs.collapse", () => document.body.classList.remove("nav-open"));

    const closeNav = () => navContent.classList.contains("show") && bootstrap.Collapse.getOrCreateInstance(navContent).hide();
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !navContent.classList.contains("show")) return;
      closeNav();
      $(".navbar-toggler").focus();
    });
    // لو الشاشة كبرت والقايمة مفتوحة (لف التابلت مثلًا) نقفلها
    window.matchMedia("(min-width: 1200px)").addEventListener("change", closeNav);
  }

  /* ---------- Video ---------- */
  const modal = $("#videoModal");
  if (modal) {
    const video = $("video", modal);
    const empty = $("[data-video-empty]", modal);
    modal.addEventListener("shown.bs.modal", (e) => {
      const src = e.relatedTarget?.dataset.videoSrc;
      video.hidden = !src;
      empty.hidden = Boolean(src);
      if (!src) return;
      video.src = src;
      video.play().catch(() => {});   // لو المتصفح منع التشغيل، الـ controls موجودة
    });
    modal.addEventListener("hidden.bs.modal", () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    });
  }
});
