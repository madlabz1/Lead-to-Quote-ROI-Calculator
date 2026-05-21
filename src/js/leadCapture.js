/**
 * Wizard Navigation and Input Validation State Machine
 */
export class SolarWizard {
  constructor(uiController) {
    this.currentStep = 1;
    this.ui = uiController;
    
    // Core data values
    this.formData = {
      roofSize: 50, // default m²
      roofMaterial: "asphalt",
      monthlyBill: 150, // default £
      name: "",
      email: "",
      phone: ""
    };

    // Binding context
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.goToStep(1);
  }

  setupEventListeners() {
    // Range Slider binding for Energy Info
    const billSlider = document.getElementById("monthly-bill-slider");
    const billDisplay = document.getElementById("monthly-bill-val");
    if (billSlider && billDisplay) {
      billSlider.addEventListener("input", (e) => {
        const val = e.target.value;
        billDisplay.textContent = val;
        this.formData.monthlyBill = parseInt(val, 10);
      });
    }

    // Step navigation buttons
    const btnNext1 = document.getElementById("btn-next-1");
    if (btnNext1) {
      btnNext1.addEventListener("click", () => {
        if (this.validateStep1()) {
          this.goToStep(2);
        }
      });
    }

    const btnPrev2 = document.getElementById("btn-prev-2");
    if (btnPrev2) {
      btnPrev2.addEventListener("click", () => {
        this.goToStep(1);
      });
    }

    const btnNext2 = document.getElementById("btn-next-2");
    if (btnNext2) {
      btnNext2.addEventListener("click", () => {
        this.goToStep(3);
      });
    }

    const btnPrev3 = document.getElementById("btn-prev-3");
    if (btnPrev3) {
      btnPrev3.addEventListener("click", () => {
        this.goToStep(2);
      });
    }

    // Lead locking submit trigger
    const leadForm = document.getElementById("lead-capture-form");
    if (leadForm) {
      leadForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (this.validateStep3()) {
          // Gather contact info
          this.formData.name = document.getElementById("lead-name").value.trim();
          this.formData.email = document.getElementById("lead-email").value.trim();
          this.formData.phone = document.getElementById("lead-phone").value.trim();
          this.formData.roofSize = parseFloat(document.getElementById("roof-size-input").value);
          this.formData.roofMaterial = document.getElementById("roof-material-select").value;

          const submitBtn = leadForm.querySelector("button[type='submit']");
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Quote...
            `;
          }

          // Trigger compilation, saving, and webhook post
          await this.ui.unlockResults(this.formData);
          this.goToStep(4);
        }
      });
    }

    // Start Over / Reset button
    const btnReset = document.getElementById("btn-reset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        this.resetWizard();
      });
    }
  }

  goToStep(stepNum) {
    this.currentStep = stepNum;

    // Toggle active classes on steps
    for (let i = 1; i <= 4; i++) {
      const stepEl = document.getElementById(`step-panel-${i}`);
      const indicatorCircle = document.getElementById(`step-indicator-${i}`);
      
      if (stepEl) {
        if (i === stepNum) {
          stepEl.classList.remove("hidden");
          stepEl.classList.add("animate-fade-in-up");
        } else {
          stepEl.classList.add("hidden");
          stepEl.classList.remove("animate-fade-in-up");
        }
      }

      // Update Top Indicator Bar
      if (indicatorCircle) {
        if (i < stepNum) {
          // Completed steps
          indicatorCircle.classList.remove("bg-slate-800", "text-slate-400", "border-slate-700", "bg-solar-amber", "text-slate-950", "border-solar-amber");
          indicatorCircle.classList.add("bg-eco-emerald", "text-slate-950", "border-eco-emerald");
          indicatorCircle.innerHTML = `
            <svg class="w-5 h-5 font-bold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
            </svg>
          `;
        } else if (i === stepNum) {
          // Active step
          indicatorCircle.classList.remove("bg-slate-800", "text-slate-400", "border-slate-700", "bg-eco-emerald", "text-slate-950", "border-eco-emerald");
          indicatorCircle.classList.add("bg-solar-amber", "text-slate-950", "border-solar-amber");
          indicatorCircle.textContent = i;
        } else {
          // Future steps
          indicatorCircle.classList.remove("bg-eco-emerald", "bg-solar-amber", "text-slate-950", "border-eco-emerald", "border-solar-amber");
          indicatorCircle.classList.add("bg-slate-800", "text-slate-400", "border-slate-700");
          indicatorCircle.textContent = i;
        }
      }
    }
  }

  validateStep1() {
    const sizeInput = document.getElementById("roof-size-input");
    const errorEl = document.getElementById("step1-error");
    const val = parseFloat(sizeInput.value);

    if (isNaN(val) || val < 5 || val > 1000) {
      sizeInput.classList.add("border-red-500");
      errorEl.textContent = "Please enter a valid roof size between 5m² and 1000m².";
      errorEl.classList.remove("hidden");
      return false;
    }

    sizeInput.classList.remove("border-red-500");
    errorEl.classList.add("hidden");
    return true;
  }

  validateStep3() {
    let isValid = true;

    // A. Validate Name (Min 2 characters)
    const nameInput = document.getElementById("lead-name");
    const nameError = document.getElementById("name-error");
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      nameInput.classList.add("border-red-500");
      nameError.classList.remove("hidden");
      isValid = false;
    } else {
      nameInput.classList.remove("border-red-500");
      nameError.classList.add("hidden");
    }

    // B. Validate Email (RFC 5322 Email regex)
    const emailInput = document.getElementById("lead-email");
    const emailError = document.getElementById("email-error");
    const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
    if (!emailInput.value.trim() || !emailPattern.test(emailInput.value.trim())) {
      emailInput.classList.add("border-red-500");
      emailError.classList.remove("hidden");
      isValid = false;
    } else {
      emailInput.classList.remove("border-red-500");
      emailError.classList.add("hidden");
    }

    // C. Validate UK Phone Number
    // Pattern matches common UK mobile format (starting with 07 or +447) 
    // and UK landlines (01, 02, 03, 05, 08, etc.)
    const phoneInput = document.getElementById("lead-phone");
    const phoneError = document.getElementById("phone-error");
    const ukPhonePattern = /^(?:(?:\+44\s?|0)7\d{3}\s?\d{6}|(?:\+44\s?|0)[12358]\d{8,9})$/;
    
    if (!phoneInput.value.trim() || !ukPhonePattern.test(phoneInput.value.replace(/\s+/g, ""))) {
      phoneInput.classList.add("border-red-500");
      phoneError.classList.remove("hidden");
      isValid = false;
    } else {
      phoneInput.classList.remove("border-red-500");
      phoneError.classList.add("hidden");
    }

    return isValid;
  }

  resetWizard() {
    // Reset Form Input values
    document.getElementById("roof-size-input").value = 50;
    document.getElementById("roof-material-select").selectedIndex = 0;
    document.getElementById("monthly-bill-slider").value = 150;
    document.getElementById("monthly-bill-val").textContent = 150;
    
    const leadForm = document.getElementById("lead-capture-form");
    if (leadForm) {
      leadForm.reset();
      const submitBtn = leadForm.querySelector("button[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Calculate & Unlock ROI Results`;
      }
    }

    // Clear UI inputs styling
    document.getElementById("roof-size-input").classList.remove("border-red-500");
    document.getElementById("step1-error").classList.add("hidden");
    document.getElementById("lead-name").classList.remove("border-red-500");
    document.getElementById("name-error").classList.add("hidden");
    document.getElementById("lead-email").classList.remove("border-red-500");
    document.getElementById("email-error").classList.add("hidden");
    document.getElementById("lead-phone").classList.remove("border-red-500");
    document.getElementById("phone-error").classList.add("hidden");

    this.goToStep(1);
  }
}
