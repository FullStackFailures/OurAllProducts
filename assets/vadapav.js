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
    return "upi://pay?" + params.toString();
  }

  document.querySelectorAll("[data-preset]").forEach((link) => {
    const amount = Number(link.dataset.preset);
    link.href = buildUpiUri(amount, notes[amount]);
  });

  const customPay = $("#vp-custom-pay");
  if (customPay) customPay.href = buildUpiUri(undefined, notes.custom);

  const upiText = $("#vp-upi-id");
  if (upiText) upiText.textContent = UPI_ID;

  const qrContainer = $("#vp-qr");
  const qrFallback = $("#vp-qr-fallback");
  const qrUri = buildUpiUri(undefined, "A little snack fuel for The Fullstack Failures. Thank you!");

  function showQrFallback() {
    if (qrContainer) qrContainer.hidden = true;
    if (qrFallback) qrFallback.hidden = false;
  }

  function renderQr() {
    if (!qrContainer) return;
    if (typeof window.QRCode !== "function") {
      showQrFallback();
      return;
    }
    try {
      qrContainer.replaceChildren();
      new window.QRCode(qrContainer, {
        text: qrUri,
        width: 236,
        height: 236,
        colorDark: "#10131c",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M
      });
    } catch (error) {
      showQrFallback();
    }
  }

  // QRCodeJS is deferred in the HTML and normally available by DOMContentLoaded.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderQr, { once: true });
  } else {
    renderQr();
  }

  const toast = (message) => {
    const node = $("#vp-toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("on");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove("on"), 2400);
  };

  async function copyText(value, successMessage) {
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
    } catch (error) {
      toast("Copy failed. Please select the text manually.");
    }
  }

  const copyButton = $("#vp-copy-upi");
  if (copyButton) {
    copyButton.addEventListener("click", () => copyText(UPI_ID, "UPI ID copied. Chutney not included."));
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
