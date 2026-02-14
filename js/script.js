/* One js file linked to all pages */

document.addEventListener("DOMContentLoaded", () => {
  initWeather();
  initBookingCalculator();
  initContactFormValidation();
});

/* Weather - API: Use the Open-Meteo API (No key required) */
function initWeather() {
  const weatherBox = document.getElementById("weatherBox");
  if (!weatherBox) return; // only runs on index.html

  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=51.1784&longitude=-115.5708&current_weather=true";

  weatherBox.innerHTML = `<p class="muted">Loading weather…</p>`;

  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      const current = data.current_weather;
      const temp = current.temperature;
      const code = current.weathercode;
      const wind = current.windspeed;

      const condition = wmoToText(code);

      weatherBox.innerHTML = `
        <p><strong>Temperature:</strong> ${temp}°C</p>
        <p><strong>Condition:</strong> ${condition}</p>
        <p><strong>Wind Speed:</strong> ${wind} km/h</p>
      `;
    })
    .catch(() => {
      weatherBox.innerHTML = `<p class="form-message error">Weather unavailable. Please try again later.</p>`;
    });
}

/* WMO code helper */
function wmoToText(code) {
  if (code === 0) return "Clear sky";
  if (code === 1 || code === 2 || code === 3) return "Cloudy";
  if (code === 61 || code === 63 || code === 65) return "Rain";
  if (code === 71 || code === 73 || code === 75) return "Snow";
}

/* index.html booking calculator */
function initBookingCalculator() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const nameEl = document.getElementById("purchaserName");
  const emailEl = document.getElementById("purchaserEmail");
  const routeEl = document.getElementById("route");
  const travelersEl = document.getElementById("travelers");
  const studentEl = document.getElementById("studentDiscount");
  const totalEl = document.getElementById("estimatedTotal");
  const msgEl = document.getElementById("formMessage");
  const resetBtn = document.getElementById("resetBtn");

  // Elements we can hide on successful submit (but keep buttons visible for Reset)
  const hideOnSubmit = form.querySelectorAll(".form-row, .fieldset, .total");

  function updateTotal() {
    const routePrice = parseFloat(routeEl.value);
    const travelers = parseInt(travelersEl.value, 10);

    if (Number.isNaN(routePrice) || Number.isNaN(travelers)) {
      totalEl.textContent = "$0.00";
      return;
    }

    // Base: route * travelers
    let subtotal = routePrice * travelers;

    // Group discount: travelers >= 5 => -10%
    if (travelers >= 5) subtotal *= 0.90;

    // Student discount: additional -15%
    if (studentEl.checked) subtotal *= 0.85;

    // Tax: +5%
    const total = subtotal * 1.05;

    totalEl.textContent = `$${total.toFixed(2)}`;
  }

  // Real-time updates
  routeEl.addEventListener("change", updateTotal);
  travelersEl.addEventListener("input", updateTotal);
  studentEl.addEventListener("change", updateTotal);

  // Initialize total
  updateTotal();

  // Reset behavior: clear message + restore total + show fields
  form.addEventListener("reset", () => {
    msgEl.textContent = "";
    msgEl.classList.remove("error");
    hideOnSubmit.forEach((el) => (el.style.display = ""));
    // allow DOM to reset values first
    setTimeout(updateTotal, 0);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      // just triggers the form reset handler
    });
  }

  // Submit behavior
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    msgEl.textContent = "";
    msgEl.classList.remove("error");

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const travelers = parseInt(travelersEl.value, 10);
    const routeText = routeEl.options[routeEl.selectedIndex]?.text || "";

    // Basic checks required by spec: name + email filled
    if (!name || !email) {
      msgEl.textContent = "Please enter your name and email.";
      msgEl.classList.add("error");
      return;
    }

    // Also ensure route chosen + payment selected (good practice + avoids weird totals)
    if (!routeEl.value) {
      msgEl.textContent = "Please select a route.";
      msgEl.classList.add("error");
      return;
    }

    const paymentChecked = form.querySelector('input[name="payment"]:checked');
    if (!paymentChecked) {
      msgEl.textContent = "Please choose a payment method.";
      msgEl.classList.add("error");
      return;
    }

    if (Number.isNaN(travelers) || travelers < 1 || travelers > 10) {
      msgEl.textContent = "Number of travelers must be between 1 and 10.";
      msgEl.classList.add("error");
      return;
    }

    // Hide the form container content (but keep buttons visible for reset)
    hideOnSubmit.forEach((el) => (el.style.display = "none"));

    // Success message required by spec
    msgEl.textContent =
      `Thank you ${name}! Your booking for ${travelers} people to ${routeText} has been received. ` +
      `A confirmation email has been sent to ${email}.`;
  });
}

/* contact.html forms validation */
function initContactFormValidation() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const nameEl = document.getElementById("fullName");
  const emailEl = document.getElementById("emailAddress");
  const phoneEl = document.getElementById("phoneNumber");
  const msgEl = document.getElementById("message");

  const nameErr = document.getElementById("nameError");
  const emailErr = document.getElementById("emailError");
  const phoneErr = document.getElementById("phoneError");
  const msgErr = document.getElementById("messageError");

  const successBox = document.getElementById("contactSuccess");

  function clearErrors() {
    [nameEl, emailEl, phoneEl, msgEl].forEach((el) => el.classList.remove("input-error"));
    [nameErr, emailErr, phoneErr, msgErr].forEach((el) => (el.textContent = ""));
    successBox.textContent = "";
  }

  function setError(input, errorEl, text) {
    input.classList.add("input-error");
    errorEl.textContent = text;
  }

  form.addEventListener("reset", clearErrors);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const phone = phoneEl.value.trim();
    const message = msgEl.value.trim();

    let valid = true;

    // Name: must not be empty
    if (!name) {
      setError(nameEl, nameErr, "Name is required.");
      valid = false;
    }

    // Email: must contain "@" and "."
    if (!email.includes("@") || !email.includes(".")) {
      setError(emailEl, emailErr, "Enter a valid email (must include @ and .).");
      valid = false;
    }

    // Phone: must match exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      setError(phoneEl, phoneErr, "Phone must be exactly 10 digits (e.g., 7805551234).");
      valid = false;
    }

    // Message: required (not explicitly required by spec, but it’s a form field)
    if (!message) {
      setError(msgEl, msgErr, "Message is required.");
      valid = false;
    }

    if (!valid) return;

    // If valid: hide form and show thank you message
    form.style.display = "none";
    successBox.textContent = `Thanks ${name}, we will contact you soon!`;
  });
}
