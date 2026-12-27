(() => {
  "use strict";

  // This uses the same UPI destination shown on the ProblemsHub support page.
  // Payment remains external to this static website; no transaction data is collected.
  const UPI_ID = "patel2007.10@okicici";
  const PAYEE_NAME = "The Fullstack Failures";
  const CURRENCY = "INR";
  const BASE_NOTE = "Thanks for keeping The Fullstack Failures alive. Our bugs appreciate the snack support.";

  const notes = {
    20: "Emergency vada pav fund. The bugs are multiplying faster than our snacks.",
    40: "Two founders. Two vada pavs. Zero guarantee of bug-free code.",
    60: "Chai-powered deployment. May your builds pass on the first try.",
    custom: "Premium vada pav sponsorship. Please accept this chutney-powered thank you."
  };

  const $ = (selector) => document.querySelector(selector);

  function buildUpiUri(amount, note) {
    const params = new URLSearchParams({
      pa: UPI_ID,
      pn: PAYEE_NAME,
      cu: CURRENCY,
      tn: note || BASE_NOTE
    });
    if (Number.isFinite(amount) && amount > 0) params.set("am", String(amount));
    return "upi://pay?" + params.toString().replace(/\+/g, "%20");
  }

  function isMobilePaymentDevice() {
    const userAgent = navigator.userAgent || "";
    const mobileAgent = /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
    const mobileHint = navigator.userAgentData && navigator.userAgentData.mobile === true;
    const compactTouch = window.matchMedia("(pointer: coarse) and (max-width: 900px)").matches;
    return Boolean(mobileHint || mobileAgent || compactTouch);
  }

  const paymentModal = $("#vp-payment-modal");
  const modalQr = $("#vp-modal-qr");
  const modalQrFallback = $("#vp-modal-qr-fallback");
  const modalTitle = $("#vp-payment-modal-title");
  const modalDescription = $("#vp-payment-modal-description");
  const modalItem = $("#vp-modal-item");
  const modalAmount = $("#vp-modal-amount");
  const modalMessage = $("#vp-modal-message");
  const modalClose = $("#vp-payment-modal-close");
  const modalDone = $("#vp-payment-modal-done");
  const modalCopy = $("#vp-modal-copy-upi");
  let modalReturnFocus = null;

  function openPaymentModal(selection, trigger) {
    if (!paymentModal || !paymentModal.hidden) return;
    history.pushState({ vpModal: true }, "");

    const amount = Number.isFinite(selection.amount) && selection.amount > 0
      ? selection.amount
      : undefined;
    const itemName = selection.title || "Custom contribution";
    const note = selection.note || notes.custom;

    modalReturnFocus = trigger || document.activeElement;
    if (modalTitle) {
      modalTitle.textContent = amount
        ? "Your ₹" + amount + " snack is ready."
        : "Your custom snack fund is ready.";
    }
    if (modalDescription) {
      modalDescription.textContent = amount
        ? "The selected amount is already filled in. Scan with any UPI app on your phone."
        : "Scan with any UPI app, then enter the amount you'd like to contribute.";
    }
    if (modalItem) modalItem.textContent = itemName;
    if (modalAmount) modalAmount.textContent = amount ? "₹" + amount : "Choose in app";
    if (modalMessage) {
      modalMessage.textContent = amount
        ? "Your ₹" + amount + " contribution is ready to go. Check the payee and amount in your UPI app before confirming."
        : "Make it any amount you like. Your support goes straight to The Fullstack Failures—no subscription, no middleman.";
    }

    paymentModal.hidden = false;
    paymentModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("vp-payment-modal-open");

    if (modalQr) {
      modalQr.replaceChildren();
      modalQr.hidden = false;
    }
    if (modalQrFallback) modalQrFallback.hidden = true;

    try {
      if (typeof window.QRCode !== "function" || !modalQr) {
        throw new Error("QR generator unavailable");
      }

      new window.QRCode(modalQr, {
        text: buildUpiUri(amount, note),
        width: 240,
        height: 240,
        colorDark: "#10131c",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M
      });

      const canvas = modalQr.querySelector("canvas");
      const table = modalQr.querySelector("table");
      if (!canvas && !table) throw new Error("QR surface was not created");
      if (canvas) {
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.display = "block";
      }
      modalQr.dataset.state = "ready";
    } catch (error) {
      if (modalQr) modalQr.hidden = true;
      if (modalQrFallback) modalQrFallback.hidden = false;
    }

    window.requestAnimationFrame(() => {
      if (modalClose) modalClose.focus();
      else paymentModal.querySelector(".vp-payment-dialog")?.focus();
    });
  }

  function closePaymentModal() {
    if (paymentModal && !paymentModal.hidden && history.state?.vpModal) history.back();
    else hidePaymentModal();
  }
  window.addEventListener("popstate", () => hidePaymentModal());

  function hidePaymentModal() {
    if (!paymentModal || paymentModal.hidden) return;
    paymentModal.hidden = true;
    paymentModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("vp-payment-modal-open");
    if (modalQr) modalQr.replaceChildren();
    if (modalReturnFocus && typeof modalReturnFocus.focus === "function") {
      modalReturnFocus.focus();
    }
    modalReturnFocus = null;
  }

  function trapModalFocus(event) {
    if (!paymentModal || paymentModal.hidden || event.key !== "Tab") return;
    const focusable = Array.from(paymentModal.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter((element) => !element.hidden && element.getAttribute("aria-hidden") !== "true");
    if (!focusable.length) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (history.state?.vpModal) history.replaceState(null, "");

  if (paymentModal) {
    paymentModal.querySelectorAll("[data-vp-modal-dismiss]").forEach((element) => {
      element.addEventListener("click", closePaymentModal);
    });
    if (modalClose) modalClose.addEventListener("click", closePaymentModal);
    if (modalDone) modalDone.addEventListener("click", closePaymentModal);
    document.addEventListener("keydown", (event) => {
      if (!paymentModal.hidden && event.key === "Escape") {
        event.preventDefault();
        closePaymentModal();
      } else {
        trapModalFocus(event);
      }
    });
  }

  document.querySelectorAll("[data-preset]").forEach((link) => {
    const amount = Number(link.dataset.preset);
    link.href = buildUpiUri(amount, notes[amount]);

    link.addEventListener("click", (event) => {
      if (isMobilePaymentDevice()) return;

      event.preventDefault();
      const titleNode = link.querySelector(".vp-treat-copy strong");
      openPaymentModal({
        amount,
        title: titleNode ? titleNode.textContent.trim() : "Snack contribution",
        note: notes[amount]
      }, link);
    });
  });

  const customPay = $("#vp-custom-pay");
  if (customPay) {
    customPay.href = buildUpiUri(undefined, notes.custom);
    customPay.addEventListener("click", (event) => {
      if (isMobilePaymentDevice()) return;
      event.preventDefault();
      openPaymentModal({
        title: "Choose your own amount",
        note: notes.custom
      }, customPay);
    });
  }

  const upiText = $("#vp-upi-id");
  if (upiText) upiText.textContent = UPI_ID;

  const qrContainer = $("#vp-qr");
  const qrFallback = $("#vp-qr-fallback");
  const qrUri = buildUpiUri(undefined, "A little snack fuel for The Fullstack Failures. Thank you!");

  function showQrFallback(message) {
    if (qrContainer) {
      qrContainer.hidden = true;
      qrContainer.replaceChildren();
    }
    if (qrFallback) {
      qrFallback.textContent = message || "QR is temporarily unavailable. Copy the UPI ID instead.";
      qrFallback.hidden = false;
    }
  }

  function renderQr() {
    if (!qrContainer) return false;

    if (typeof window.QRCode !== "function") {
      showQrFallback("QR could not load. Copy the UPI ID below to pay directly.");
      return false;
    }

    try {
      qrContainer.replaceChildren();
      qrContainer.hidden = false;
      if (qrFallback) qrFallback.hidden = true;

      new window.QRCode(qrContainer, {
        text: qrUri,
        width: 220,
        height: 220,
        colorDark: "#10131c",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M
      });

      // QRCodeJS paints this canvas immediately, then creates an image from it
      // asynchronously. Keep the canvas as the durable display surface.
      const canvas = qrContainer.querySelector("canvas");
      const table = qrContainer.querySelector("table");

      if (!canvas && !table) throw new Error("QR surface was not created");

      if (canvas) {
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.display = "block";
      }

      qrContainer.dataset.state = "ready";
      return true;
    } catch (error) {
      qrContainer.dataset.state = "error";
      showQrFallback("QR could not be generated. Copy the UPI ID below to pay directly.");
      return false;
    }
  }

  // The script is deferred in the page. This guard also supports direct reuse
  // if the script is ever moved into the document head.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderQr, { once: true });
  } else {
    renderQr();
  }

  // Rebuild only when a browser restores the page without its generated canvas.
  // This covers mobile tab suspension / back-forward cache restoration without
  // polling or repeatedly regenerating an already-visible QR.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.requestAnimationFrame(renderQr);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !qrContainer) return;
    if (!qrContainer.querySelector("canvas, table")) renderQr();
  });

  const toast = (message) => {
    const node = $("#vp-toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("on");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove("on"), 2400);
  };

  async function copyText(value, successMessage, button) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      toast(successMessage);
      if (button) flashCopied(button);
    } catch (error) {
      toast("Copy failed. Please select the text manually.");
    }
  }

  function flashCopied(button) {
    const label = button.querySelector("span") || button;
    label.dataset.idle = label.dataset.idle || label.textContent;
    label.textContent = "Copied";
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => { label.textContent = label.dataset.idle; }, 2000);
  }

  const copyButton = $("#vp-copy-upi");
  if (copyButton) {
    copyButton.addEventListener("click", () => copyText(UPI_ID, "UPI ID copied. Chutney not included.", copyButton));
  }

  if (modalCopy) {
    modalCopy.addEventListener("click", () => copyText(UPI_ID, "UPI ID copied. Now add the chutney.", modalCopy));
  }

  const shareButton = $("#vp-share");
  if (shareButton) {
    shareButton.addEventListener("click", async () => {
      const shareData = { title: document.title, url: window.location.href };
      try {
        if (navigator.share) await navigator.share(shareData);
        else await copyText(window.location.href, "Page link copied.");
      } catch (error) {
        if (error.name !== "AbortError") toast("Couldn't share this page. Copy its URL instead.");
      }
    });
  }

  const year = $("#vp-year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
