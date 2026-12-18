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

// =========================================
// 3. CROSS-PAGE PROGRAM LINKS (services.html -> contact.html)
// =========================================
function setupProgramInterestLinks() {
  const interestLinks = document.querySelectorAll("a[data-interest]");
  if (!interestLinks.length) return;

  interestLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const existingDraft = JSON.parse(localStorage.getItem(STORAGE_KEYS.formDraft) || "{}");
      existingDraft.interest = link.dataset.interest;

      if (link.dataset.role) {
        existingDraft.message = `I am interested in helping as a ${link.dataset.role}.`;
      }

      localStorage.setItem(STORAGE_KEYS.formDraft, JSON.stringify(existingDraft));
    });
  });
}

// =========================================
// 4. CHECKLIST & PROGRESS BAR FUNCTIONS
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
// 5. FORM STORAGE & VALIDATION FUNCTIONS
// =========================================
function saveFormDraft() {
  const nameEl = document.getElementById("name");
  if (!nameEl) return;

  const draft = {
    name: nameEl.value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    interest: document.getElementById("interest").value,
    availability: document.getElementById("availability").value,
    experience: document.getElementById("experience").value,
    message: document.getElementById("message").value
  };
  localStorage.setItem(STORAGE_KEYS.formDraft, JSON.stringify(draft));
}

function loadFormDraft() {
  const saved = localStorage.getItem(STORAGE_KEYS.formDraft);
  if (!saved) return;

  const draft = JSON.parse(saved);
  const nameEl = document.getElementById("name");
  const emailEl = document.getElementById("email");
  const phoneEl = document.getElementById("phone");
  const interestEl = document.getElementById("interest");
  const availabilityEl = document.getElementById("availability");
  const experienceEl = document.getElementById("experience");
  const messageEl = document.getElementById("message");

  if (draft.name && nameEl) nameEl.value = draft.name;
  if (draft.email && emailEl) emailEl.value = draft.email;
  if (draft.phone && phoneEl) phoneEl.value = draft.phone;
  if (draft.interest && interestEl) {
    interestEl.value = draft.interest;
    clearFieldError("interest");
  }
  if (draft.availability && availabilityEl) availabilityEl.value = draft.availability;
  if (draft.experience && experienceEl) experienceEl.value = draft.experience;
  if (draft.message && messageEl) messageEl.value = draft.message;
}

function clearFormDraft() {
  localStorage.removeItem(STORAGE_KEYS.formDraft);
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
// Prevent invalid submission, show feedback, and clear draft on valid submit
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
clearFormDraft();
form.reset();
feedback.hidden = false;
feedback.className = "form-banner success";
feedback.textContent = `Thank you, ${userName}! Your interest in "${chosenProgram}" has been recorded. Our team will reach out soon.`;
});
}
