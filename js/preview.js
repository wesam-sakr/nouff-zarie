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

  const emptyCart = () => {
    document.querySelectorAll("[data-cart-items], .cart-count").forEach((el) => (el.hidden = true));
    document.querySelectorAll("[data-cart-empty]").forEach((el) => (el.hidden = false));
    document.querySelectorAll(".cart-btn").forEach((el) => el.setAttribute("aria-label", "Shopping cart, empty"));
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

    if (action.endsWith(".html")) location.href = action;
    else if (action === "/cart/remove") emptyCart();
    else if (nextPage[action]) setTimeout(() => (location.href = nextPage[action]), form.dataset.payModal ? 1500 : 0);
    else showSuccess(form);
  });

  // ملفات لسه مش موجودة (الإيصال، الكتاب، التقويم): اللينك مايطلعش الصفحة لفوق
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[href="#"]')) e.preventDefault();
  });
})();
