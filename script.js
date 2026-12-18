// =========================================
// 1. DATA & STORAGE KEYS
// =========================================
const READINESS_ITEMS = [
  {
    id: "landlord",
    title: "Landlord or HOA Approval",
    detail: "Written pet permission or homeownership verification."
  },
  {
    id: "yard",
    title: "Secure Yard or Safe Walking Plan",
    detail: "Fenced outdoor area or safe leash routine for daily exercise."
  },
  {
    id: "vet",
    title: "Veterinary Reference",
    detail: "Contact info for a current or planned local veterinarian."
  },
  {
    id: "household",
    title: "Full Household Agreement",
    detail: "All family members and roommates agree to welcome a pet."
  },
  {
    id: "schedule",
    title: "Daily Time & Financial Readiness",
    detail: "Dedicated budget and schedule for feeding, training, and care."
  }
];

const STORAGE_KEYS = {
  checklist: "tcar_readiness_checked",
  formDraft: "tcar_contact_draft"
};

let checkedIds = [];

// =========================================
// 2. INITIALIZATION
// =========================================
document.addEventListener("DOMContentLoaded", () => {
  setupProgramInterestLinks();
  loadChecklistState();
  renderChecklist();
  updateProgressBar();
  setupChecklistEvents();

  loadFormDraft();
  setupFormValidation();
});
function setupProgramInterestLinks() {
  const interestLinks = document.querySelectorAll("a[data-interest]");
  if (!interestLinks.length) return;

  interestLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const selectedInterest = link.dataset.interest;
      const existingDraft = JSON.parse(localStorage.getItem(STORAGE_KEYS.formDraft) || "{}");
      existingDraft.interest = selectedInterest;
      localStorage.setItem(STORAGE_KEYS.formDraft, JSON.stringify(existingDraft));
    });
  });
}

// =========================================
// 3. CHECKLIST & PROGRESS BAR FUNCTIONS
// =========================================
function loadChecklistState() {
  const saved = localStorage.getItem(STORAGE_KEYS.checklist);
  checkedIds = saved ? JSON.parse(saved) : [];
}

function saveChecklistState() {
  localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(checkedIds));
}

function renderChecklist() {
  const container = document.getElementById("checklist-container");
  if (!container) return;

  container.innerHTML = "";

  READINESS_ITEMS.forEach((item) => {
    const isChecked = checkedIds.includes(item.id);
    const li = document.createElement("li");
    li.className = isChecked ? "checklist-item completed" : "checklist-item";

    li.innerHTML = `
      <label class="checklist-label" for="check-${item.id}">
        <input type="checkbox" id="check-${item.id}" data-id="${item.id}" ${isChecked ? "checked" : ""}>
        <span class="checklist-text">
          <strong>${item.title}</strong>
          <small>${item.detail}</small>
        </span>
      </label>
    `;

    container.appendChild(li);
  });
}

function toggleChecklistItem(id, isChecked) {
  if (isChecked && !checkedIds.includes(id)) {
    checkedIds.push(id);
  } else if (!isChecked) {
    checkedIds = checkedIds.filter((itemId) => itemId !== id);
  }

  saveChecklistState();
  renderChecklist();
  updateProgressBar();
}

function updateProgressBar() {
  const total = READINESS_ITEMS.length;
  const completed = checkedIds.length;
  const percent = Math.round((completed / total) * 100);

  const label = document.getElementById("progress-label");
  const fill = document.getElementById("progress-fill");
  const track = document.querySelector(".progress-track");
  const status = document.getElementById("readiness-status");

  if (label) {
    label.textContent = `${completed} of ${total} requirements completed (${percent}%)`;
  }
  if (fill) {
    fill.style.width = `${percent}%`;
  }
  if (track) {
    track.setAttribute("aria-valuenow", percent);
  }
  if (status) {
    status.textContent = getReadinessMessage(completed, total);
  }
}

function getReadinessMessage(completed, total) {
  if (completed === 0) {
    return "Click each requirement below as you complete it.";
  }
  if (completed < total) {
    return `Great progress! ${total - completed} item(s) remaining before you're fully ready.`;
  }
  return "You're 100% ready! Complete the interest form below to get started.";
}

function setupChecklistEvents() {
  const container = document.getElementById("checklist-container");
  const resetBtn = document.getElementById("reset-checklist-btn");

  if (container) {
    container.addEventListener("change", (event) => {
      if (event.target.matches('input[type="checkbox"]')) {
        toggleChecklistItem(event.target.dataset.id, event.target.checked);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      checkedIds = [];
      saveChecklistState();
      renderChecklist();
      updateProgressBar();
    });
  }
}

// =========================================
// 4. FORM STORAGE & VALIDATION FUNCTIONS
// =========================================
function saveFormDraft() {
  const draft = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    interest: document.getElementById("interest").value,
    availability: document.getElementById("availability").value
  };
  localStorage.setItem(STORAGE_KEYS.formDraft, JSON.stringify(draft));
}

function loadFormDraft() {
  const saved = localStorage.getItem(STORAGE_KEYS.formDraft);
  if (!saved) return;

  const draft = JSON.parse(saved);
  const nameEl = document.getElementById("name");
  const emailEl = document.getElementById("email");
  const interestEl = document.getElementById("interest");
  const availabilityEl = document.getElementById("availability");
  
  if (draft.name && nameE1) nameE1.value = draft.name;
  if (draft.email && emailE1) emailE1.value = draft.email;
  if (draft.interest && interestE1) {
    interestE1.value = draft.interest;
    clearFieldError(interest);
  }
  if (draft.availability && availabilityE1) availabilityE1.value = draft.availability;
}

function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}-error`);

  if (field) {
    field.classList.add("input-invalid");
    field.setAttribute("aria-invalid", "true");
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}-error`);

  if (field) {
    field.classList.remove("input-invalid");
    field.removeAttribute("aria-invalid");
  }
  if (errorEl) {
    errorEl.textContent = "";
  }
}

function validateName() {
  const value = document.getElementById("name").value.trim();
  if (value === "") {
    showFieldError("name", "Please enter your full name.");
    return false;
  }
  if (value.length < 2) {
    showFieldError("name", "Name must be at least 2 characters long.");
    return false;
  }
  clearFieldError("name");
  return true;
}

function validateEmail() {
  const value = document.getElementById("email").value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (value === "") {
    showFieldError("email", "Please enter your email address.");
    return false;
  }
  if (!emailPattern.test(value)) {
    showFieldError("email", "Please enter a valid email address (e.g., name@example.com).");
    return false;
  }
  clearFieldError("email");
  return true;
}

function validatePhone() {
  const value = document.getElementById("phone").value.trim();
  const phonePattern = /^[0-9]{10}$/;

  if (value !== "" && !phonePattern.test(value)) {
    showFieldError("phone", "Phone number must be exactly 10 digits with no dashes or spaces.");
    return false;
  }
  clearFieldError("phone");
  return true;
}

function validateSelect(fieldId, message) {
  const value = document.getElementById(fieldId).value;
  if (value === "") {
    showFieldError(fieldId, message);
    return false;
  }
  clearFieldError(fieldId);
  return true;
}

function validateMessage() {
  const value = document.getElementById("message").value.trim();
  if (value === "") {
    showFieldError("message", "Please tell us a little about how you would like to help.");
    return false;
  }
  if (value.length < 10) {
    showFieldError("message", `Please enter at least 10 characters (currently ${value.length}).`);
    return false;
  }
  clearFieldError("message");
  return true;
}

function validateAllFields() {
  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isPhoneValid = validatePhone();
  const isInterestValid = validateSelect("interest", "Please select how you would like to help.");
  const isAvailabilityValid = validateSelect("availability", "Please choose your general availability.");
  const isMessageValid = validateMessage();

  return (
    isNameValid &&
    isEmailValid &&
    isPhoneValid &&
    isInterestValid &&
    isAvailabilityValid &&
    isMessageValid
  );
}

function setupFormValidation() {
  const form = document.getElementById("interest-form");
  const feedback = document.getElementById("form-feedback");
  if (!form) return;

  // Save draft & clear errors live as the user types/selects
  form.addEventListener("input", (event) => {
    saveFormDraft();
    const id = event.target.id;
    if (id === "name") validateName();
    if (id === "email") validateEmail();
    if (id === "phone") validatePhone();
    if (id === "message") validateMessage();
  });

  form.addEventListener("change", (event) => {
    saveFormDraft();
    const id = event.target.id;
    if (id === "interest") validateSelect("interest", "Please select how you would like to help.");
    if (id === "availability") validateSelect("availability", "Please choose your general availability.");
  });

  // Prevent invalid submission and show clear feedback
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateAllFields()) {
      feedback.hidden = false;
      feedback.className = "form-banner error";
      feedback.textContent = "Please fix the highlighted fields below before submitting your form.";
      const firstInvalid = form.querySelector(".input-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const userName = document.getElementById("name").value.trim();
    const interestSelect = document.getElementById("interest");
    const chosenProgram = interestSelect.options[interestSelect.selectedIndex].text;

    feedback.hidden = false;
    feedback.className = "form-banner success";
    feedback.textContent = Thank you, ${userName}! Your interest in "${chosenProgram}" has been recorded. Our team will reach out soon.;
});
}
### 3. CSS to Add to `styles.css`
Append this block to the bottom of your **`styles.css`** file (before `@media (min-width: 768px)`) so the progress bar, checklist cards, and inline error messages match your existing 4-color palette:

```css
/* =========================================
   READINESS CHECKLIST & PROGRESS BAR
   ========================================= */
.progress-wrapper {
    background-color: var(--color-bg);
    border: 1px solid #D8D5CF;
    border-radius: 8px;
    padding: 1rem 1.25rem;
    margin-bottom: 1.25rem;
}

.progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.6rem;
    font-weight: 700;
    color: var(--color-primary);
}

.progress-track {
    width: 100%;
    height: 16px;
    background-color: #E2E0DC;
    border-radius: 999px;
    overflow: hidden;
    margin-bottom: 0.6rem;
}

.progress-fill {
    height: 100%;
    width: 0%;
    background-color: var(--color-secondary);
    transition: width 0.3s ease;
}

.status-text {
    margin-bottom: 0;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--color-primary);
}

.secondary-btn {
    background-color: transparent;
    color: var(--color-primary);
    border: 1px solid var(--color-primary);
    border-radius: 6px;
    padding: 0.35rem 0.75rem;
    font-family: var(--font-body);
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
}

.secondary-btn:hover {
    background-color: var(--color-primary);
    color: var(--color-surface);
}

.checklist {
    list-style: none;
    padding-left: 0;
    margin-bottom: 1.5rem;
}

.checklist-item {
    background-color: var(--color-bg);
    border: 1px solid #D8D5CF;
    border-radius: 8px;
    margin-bottom: 0.75rem;
    transition: border-color 0.2s, background-color 0.2s;
}

.checklist-item.completed {
    border-color: var(--color-primary);
    background-color: #F1F6F4;
}

.checklist-label {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.9rem 1rem;
    margin-bottom: 0;
    cursor: pointer;
}

.checklist-label input[type="checkbox"] {
    width: 1.2rem;
    height: 1.2rem;
    margin-top: 0.2rem;
    accent-color: var(--color-primary);
    cursor: pointer;
}

.checklist-text strong {
    display: block;
    color: var(--color-primary);
}

.checklist-item.completed .checklist-text strong {
    text-decoration: line-through;
}

.checklist-text small {
    display: block;
    font-weight: 400;
    color: var(--color-text);
}

/* =========================================
   FORM VALIDATION FEEDBACK
   ========================================= */
.error-message {
    display: block;
    color: #B42318;
    font-size: 0.875rem;
    font-weight: 600;
    margin-top: 0.35rem;
    min-height: 1.1em;
}

.input-invalid {
    border: 2px solid #B42318 !important;
    background-color: #FFF8F7 !important;
}

.form-banner {
    padding: 0.9rem 1.1rem;
    border-radius: 8px;
    margin-bottom: 1.25rem;
    font-weight: 600;
}

.form-banner.error {
    background-color: #FFF8F7;
    border: 1px solid #B42318;
    color: #B42318;
}

.form-banner.success {
    background-color: #F1F6F4;
    border: 1px solid var(--color-primary);
    color: var(--color-primary);
}
