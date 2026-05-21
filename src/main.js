import "./css/index.css";
import { UIController } from "./js/ui.js";
import { SolarWizard } from "./js/leadCapture.js";
import { getLocalLeads, clearLocalLeads } from "./js/api.js";

// Initialize the Lead-to-Quote ROI Calculator application
document.addEventListener("DOMContentLoaded", () => {
  // 1. Instantiate the UI & Charting controller
  const uiController = new UIController();

  // 2. Instantiate the step-by-step navigation & Lead gate wizard
  const wizard = new SolarWizard(uiController);

  // 3. Expose diagnostic and data export helpers globally on window
  // Allows the company's website administrator to view or export captured leads directly from the browser console during testing
  window.ecoVolt = {
    wizard,
    ui: uiController,
    getLeads: getLocalLeads,
    clearLeads: clearLocalLeads,
    version: "1.0.0-UK"
  };

  console.info("⚡ EcoVolt UK Solar ROI Calculator Widget initialized successfully.");
  console.info("💡 Developer Tip: Type 'window.ecoVolt.getLeads()' in this console to retrieve browser-cached lead submissions.");
});
