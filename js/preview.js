/* معاينة الـ forms من غير باك إند.
   شغّال على github.io والجهاز المحلي وصفحات .html بس، فمستحيل يظهر رسالة نجاح وهمية على الموقع الحقيقي.
   TODO(backend): احذف الملف ده والـ script بتاعه من آخر الصفحة لما الـ forms تتربط */
(() => {
  const isPreview =
    /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$|^$/.test(location.hostname) && /(\.html|\/)$/.test(location.pathname);
  if (!isPreview) return;

  // الصفحة اللي السيرفر هيفتحها بعد النجاح
  const nextPage = {
    "/bookings/free": "booking_free_confirmation.html",
    "/bookings/pay": "booking_confirmation.html",
    "/orders/pay": "order_confirmed.html",
  };

  const showSuccess = (form) => {
    const inside = form.querySelector("[data-form-success]");
    const box = inside || form.parentElement.querySelector("[data-form-success]");
    if (!box) return;
    const email = box.querySelector("bdi");
    const name = box.querySelector("[data-echo]");
    const picked = form.querySelector("option:checked")?.dataset.name;
    if (email) email.textContent = form.elements.email.value;
    if (name && picked) name.textContent = picked;
    form.classList.remove("is-sending");
    form.querySelector("[type=submit]").removeAttribute("aria-disabled");
    if (inside) form.reset();
    else form.hidden = true;
    box.hidden = false;
    if (inside) return;
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: "center" });
  };

  // السلة بتتحفظ في المتصفح: قايمة المنتجات. null = أول زيارة، فالصفحة بتفضل زي التصميم
  const store = (key, area) => ({
    get: () => {
      try {
        const data = JSON.parse(area().getItem(key));
        return Array.isArray(data) ? data : null;
      } catch {
        return null;
      }
    },
    set: (value) => {
      try {
        area().setItem(key, JSON.stringify(value));
      } catch {}
    },
  });
  const cart = store("nz-cart", () => localStorage);
  const order = store("nz-order", () => sessionStorage);

  const sar = (value) => `${value.toLocaleString("en-US")} SAR`;
  const toggle = (selector, show) =>
    document.querySelectorAll(selector).forEach((el) => {
      el.hidden = !show;
      if (el.matches("fieldset")) el.disabled = !show;
    });

  const addToCart = (form) => {
    const type = form.elements.artwork ? "artwork" : "book";
    const item = {
      id: form.elements[type].value,
      type,
      title: form.dataset.title,
      price: Number(form.dataset.price),
      img: form.dataset.img,
      url: location.pathname.split("/").pop(),
    };
    // ملف رقمي: نفس المنتج مابيتكررش
    cart.set([...(cart.get() || []).filter((el) => el.id !== item.id), item]);
  };

  // الصف الأول في الـ HTML هو القالب، زي ما الباك إند هيعمل loop
  const repeat = (template, items, fill) => {
    template.parentElement.querySelectorAll(".is-copy").forEach((el) => el !== template && el.remove());
    const rows = items.map((item) => {
      const row = template.cloneNode(true);
      row.classList.add("is-copy");
      row.classList.remove("has-thumb");
      row.querySelector(".order-thumb")?.remove();
      fill(row, item);
      return row;
    });
    template.replaceWith(...rows);
  };

  const showItems = (items) => {
    const total = sar(items.reduce((sum, item) => sum + item.price, 0));
    document.querySelectorAll("[data-total]").forEach((el) => (el.textContent = total));

    const cartItem = document.querySelector("[data-cart-items] .cart-item");
    if (cartItem)
      repeat(cartItem, items, (row, item) => {
        row.querySelector("img").src = item.img;
        row.querySelector("a").textContent = item.title;
        row.querySelector("a").href = item.url;
        row.querySelector(".cart-txt p").textContent =
          item.type === "artwork" ? "Nouff Zarie · Limited edition of 22 · Signed certificate" : `Nouff Zarie · Digital · ${sar(item.price)}`;
        row.querySelector(".cart-price").textContent = sar(item.price);
        row.querySelector("button").setAttribute("aria-label", `Remove ${item.title}`);
        row.querySelector("input").value = item.id;
      });

    const line = document.querySelector(".order-row");
    if (line)
      repeat(line, items, (row, item) => {
        const label = document.createElement("span");
        label.className = "optional";
        label.textContent = item.type === "artwork" ? "(Painting)" : "(Ebook)";
        row.querySelector("dt").replaceChildren(`${item.title} × 1 `, label);
        row.querySelector("dd").textContent = sar(item.price);
        if (items.length < 2) return;
        const thumb = new Image();
        thumb.src = item.img;
        thumb.alt = "";
        thumb.className = "order-thumb";
        row.classList.add("has-thumb");
        row.prepend(thumb);
      });

    // صورة كبيرة لمنتج واحد، وصور صغيرة لو أكتر
    const big = document.querySelector(".order-img");
    if (big && items.length === 1) big.src = items[0].img;
    if (big) big.hidden = items.length > 1;

    const list = document.querySelector(".file-list");
    const special = items.some((item) => item.type === "artwork");
    if (list) {
      const templates = Object.fromEntries([...list.children].map((el) => [el.dataset.file, el]));
      const name = items[0].certificate;
      list.replaceChildren(
        ...items.map((item) => {
          const row = templates[item.type].cloneNode(true);
          row.querySelector("img").src = item.img;
          row.querySelector("h3").textContent = item.title;
          if (item.type === "artwork") {
            row.querySelector("[data-painting]").href = item.img.replace("-480", "");
            if (name) row.querySelector("[data-certificate-name]").textContent = name;
          }
          return row;
        })
      );
    }
    toggle("[data-art-only]", special);
    toggle("[data-books-only]", !special);
  };

  const showCart = () => {
    const items = cart.get();
    const confirmed = document.querySelector(".file-list");
    if (confirmed && order.get()?.length) showItems(order.get());
    if (!items) return;
    const cartPage = document.querySelector("[data-cart-items]");
    const count = items.length;
    document.querySelectorAll(".cart-btn").forEach((el) => {
      el.hidden = !count && !cartPage;
      el.setAttribute("aria-label", count ? `Shopping cart, ${count} ${count === 1 ? "item" : "items"}` : "Shopping cart, empty");
      const badge = el.querySelector(".cart-count");
      badge.textContent = count;
      // الكمبيوتر من غير رقم في التصميم، فبيظهر من أول منتجين
      badge.hidden = !count || (el.classList.contains("d-xl-flex") && count < 2);
    });
    if (count && !confirmed) showItems(items);
    if (!cartPage) return;
    cartPage.hidden = !count;
    document.querySelectorAll("[data-cart-empty]").forEach((el) => (el.hidden = Boolean(count)));
  };

  const removeItem = (id) => {
    const left = (cart.get() || []).filter((item) => item.id !== id);
    cart.set(left);
    showCart();
    const title = document.querySelector(left.length ? "#page-heading" : "[data-cart-empty] h2");
    title.tabIndex = -1;
    title.focus();
  };

  // الحجز: الاختيار بيتنقل بين الخطوات في الـ tab ده بس. إجابات الـ intake والكارت مابتتحفظش
  const booking = {
    get: () => {
      try {
        return JSON.parse(sessionStorage.getItem("nz-booking"));
      } catch {
        return null;
      }
    },
    set: (data) => {
      try {
        sessionStorage.setItem("nz-booking", JSON.stringify(data));
      } catch {}
    },
  };

  const longDate = (date) => {
    const part = (options) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(date));
    return `${part({ weekday: "long" })}, ${part({ day: "numeric", month: "long", year: "numeric" })}`;
  };

  const saveBooking = (form) => {
    const value = (name) => form.elements[name]?.value;
    if (form.matches("[data-booking]")) {
      const sum = (key) => form.querySelector(`[data-sum="${key}"]`).textContent;
      const free = value("type") === "free";
      const isPackage = /^\d+$/.test(value("session"));
      booking.set({
        service: free ? "free" : value("service"),
        back: isPackage && value("service") === "individual" ? `package&sessions=${value("session")}` : value("service"),
        name: sum("name"),
        duration: sum("duration"),
        selection: sum("selection"),
        total: sum("total"),
        installments: sum("selection").includes("installments"),
        ...(free && {
          client: value("name"),
          email: value("email"),
          phone: value("phone"),
          appointment: value("preferred_time") || "Not specified",
        }),
      });
      return;
    }
    const data = booking.get();
    if (!data) return;
    if (value("date")) {
      Object.assign(data, {
        date: value("date"),
        time: value("time"),
        appointment: `${longDate(value("date"))}, ${value("time")} (Riyadh time)`,
      });
    } else if (form.elements.name && value("phone")) {
      Object.assign(data, { client: value("name"), email: value("email"), phone: value("phone") });
    } else if (value("method")) {
      data.method = value("method");
    }
    booking.set(data);
  };

  // ملف التقويم بميعاد الحجز اللي العميل اختاره
  const calendarLink = (data) => {
    const link = document.querySelector("[data-calendar]");
    if (!link || !data.date) return;
    const minutes = data.service === "individual" ? (data.duration.startsWith("60") ? 60 : 90) : 150;
    const start = new Date(`${data.date}T${data.time}:00+03:00`);
    const stamp = (date) => date.toISOString().replace(/[-:]|\.\d+/g, "");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NZ Consciousness Consultancy//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${stamp(start)}@nouffzarie.com`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(new Date(start.getTime() + minutes * 60000))}`,
      `SUMMARY:${data.name} with Nouff Zarie`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Session with Nouff Zarie",
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ];
    link.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
  };

  const showBooking = () => {
    const data = booking.get();
    const freePage = /booking_free/.test(location.pathname);
    // لو مفيش اختيار محفوظ: الصفحة بتفضل ببيانات التصميم
    if (!data || document.querySelector("[data-booking]") || freePage !== (data.service === "free")) return;
    const values = {
      ...data,
      format: [data.service === "individual" && data.selection, data.duration].filter(Boolean).join(" · "),
      pay: data.installments ? "Pay now" : `Pay ${data.total}`,
      paid: data.installments ? "Two installments" : data.total,
      method: data.method === "apple_pay" ? "Apple Pay" : undefined,
    };
    document.querySelectorAll("[data-b]").forEach((el) => {
      const key = el.dataset.b;
      if (key === "img") {
        if (data.service === "fetal" && /booking-room/.test(el.src)) el.src = "images/booking-fetal.webp";
      } else if (values[key]) el.textContent = values[key];
      else if (key === "selection") el.closest(".summary-row").hidden = true;
    });
    document.querySelectorAll("[data-b-full]").forEach((el) => (el.hidden = data.installments));
    document.querySelectorAll("[data-b-coaching]").forEach((el) => (el.hidden = data.service !== "coaching"));
    const back = document.querySelector("[data-b-back]");
    if (back) back.href = data.service === "fetal" ? "booking_intake.html" : `booking.html?service=${data.back}`;
    calendarLink(data);
  };

  document.addEventListener("submit", (e) => {
    if (e.defaultPrevented) return;   // فيه حقل غلط
    const form = e.target;
    const action = e.submitter?.getAttribute("formaction") || form.getAttribute("action") || "";
    // الـ form اتربط بلينك حقيقي: سيبه يتبعت
    if (/^https?:/.test(action)) return;
    e.preventDefault();

    saveBooking(form);
    if ((form.elements.book || form.elements.artwork) && action.endsWith(".html")) addToCart(form);
    if (action === "/orders/pay") {
      const name = form.elements.certificate_name;
      order.set((cart.get() || []).map((item) => ({ ...item, certificate: name.disabled ? "" : name.value })));
      cart.set([]);
    }
    if (action.endsWith(".html")) location.href = action;
    else if (action === "/cart/remove") removeItem(form.elements.book.value);
    else if (nextPage[action]) setTimeout(() => (location.href = nextPage[action]), form.dataset.payModal ? 1500 : 0);
    else showSuccess(form);
  });

  showBooking();
  showCart();
  // الرجوع بزرار الـ back بيفتح الصفحة من الذاكرة
  window.addEventListener("pageshow", (e) => e.persisted && showCart());
})();
