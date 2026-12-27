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

  // السلة بتتحفظ في المتصفح: "1" فيها الكتاب، "0" اتفضّت. الحفظ ممكن يكون مقفول
  const cart = {
    get: () => {
      try {
        return localStorage.getItem("nz-cart");
      } catch {
        return null;
      }
    },
    set: (value) => {
      try {
        localStorage.setItem("nz-cart", value);
      } catch {}
    },
  };

  const showCart = () => {
    const state = cart.get();
    if (!state) return;   // أول زيارة: الصفحة زي التصميم
    const full = state === "1";
    const cartPage = document.querySelector("[data-cart-items]");
    document.querySelectorAll(".cart-btn").forEach((el) => {
      el.hidden = !full && !cartPage;
      el.setAttribute("aria-label", full ? "Shopping cart, 1 item" : "Shopping cart, empty");
    });
    document.querySelectorAll(".cart-count").forEach((el) => (el.hidden = !full));
    if (!cartPage) return;
    cartPage.hidden = !full;
    document.querySelectorAll("[data-cart-empty]").forEach((el) => (el.hidden = full));
  };

  const emptyCart = () => {
    cart.set("0");
    showCart();
    const title = document.querySelector("[data-cart-empty] h2");
    title.tabIndex = -1;
    title.focus();
  };

  document.addEventListener("submit", (e) => {
    if (e.defaultPrevented) return;   // فيه حقل غلط
    const form = e.target;
    const action = e.submitter?.getAttribute("formaction") || form.getAttribute("action") || "";
    // الـ form اتربط بلينك حقيقي: سيبه يتبعت
    if (/^https?:/.test(action)) return;
    e.preventDefault();

    if (form.elements.book && action.endsWith(".html")) cart.set("1");
    if (action === "/orders/pay") cart.set("0");
    if (action.endsWith(".html")) location.href = action;
    else if (action === "/cart/remove") emptyCart();
    else if (nextPage[action]) setTimeout(() => (location.href = nextPage[action]), form.dataset.payModal ? 1500 : 0);
    else showSuccess(form);
  });

  showCart();
  // الرجوع بزرار الـ back بيفتح الصفحة من الذاكرة
  window.addEventListener("pageshow", (e) => e.persisted && showCart());
})();
