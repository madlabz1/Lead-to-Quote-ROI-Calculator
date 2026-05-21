import { calculateSolarROI } from "./calculator.js";
import { submitLead } from "./api.js";
import Chart from "chart.js/auto";

export class UIController {
  constructor() {
    this.chart = null;
    this.activeMetrics = null;
    this.leadInfo = null;
    
    this.initPrintHandler();
  }

  /**
   * Calculates the ROI metrics, posts the lead details, updates the DOM, 
   * and renders the financial forecast chart.
   * 
   * @param {object} formData - Direct homeowner details + inputs
   */
  async unlockResults(formData) {
    this.leadInfo = formData;
    
    // A. Perform calculations
    const metrics = calculateSolarROI(formData.roofSize, formData.monthlyBill, formData.roofMaterial);
    this.activeMetrics = metrics;

    if (metrics.error) {
      alert(`Calculation error: ${metrics.message}`);
      return;
    }

    // B. Fire the Lead API webhook asynchronously (does not block UI rendering)
    try {
      submitLead({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        roofSize: formData.roofSize,
        roofMaterial: formData.roofMaterial,
        monthlyBill: formData.monthlyBill,
        ...metrics
      });
    } catch (e) {
      console.error("Non-blocking lead API submission failed:", e);
    }

    // C. Update Dashboard DOM elements
    this.updateDashboardDOM(metrics);

    // D. Build the 25-Year Cumulative Savings Chart
    this.renderROIChart(metrics);

    // E. Map values into the Printable PDF Receipt layout
    this.populatePrintReceipt(formData, metrics);
  }

  updateDashboardDOM(metrics) {
    // Top summary stats
    this.animateCount("val-system-size", 0, metrics.recommendedSystemKW, 1, " kW");
    this.animateCount("val-net-cost", 0, metrics.totalCost, 0, "£");
    this.animateCount("val-annual-savings", 0, metrics.totalAnnualSavingsBenefit, 0, "£");
    this.animateCount("val-payback", 0, metrics.paybackPeriodYears, 1, " Years");

    // Grid breakdown details
    document.getElementById("val-grid-panels").textContent = `${metrics.numberOfPanels} Panels (400W)`;
    document.getElementById("val-grid-gen").textContent = `${metrics.annualGenerationKWh.toLocaleString()} kWh/yr`;
    document.getElementById("val-grid-savings").textContent = `£${metrics.annualSelfConsumptionSavings.toLocaleString()}/yr`;
    document.getElementById("val-grid-seg").textContent = `£${metrics.annualSegEarnings.toLocaleString()}/yr`;
    document.getElementById("val-grid-vat").textContent = `£${metrics.vatSavingsAmount.toLocaleString()} Saved`;
    document.getElementById("val-grid-co2").textContent = `${metrics.annualCO2OffsetKg.toLocaleString()} kg/yr`;
    
    // Total 25-Year Net savings display
    const netSavingsDisplay = document.getElementById("val-lifetime-savings");
    if (netSavingsDisplay) {
      netSavingsDisplay.textContent = `£${metrics.lifetimeBenefit25Yrs.toLocaleString()}`;
      if (metrics.lifetimeBenefit25Yrs >= 0) {
        netSavingsDisplay.className = "text-4xl font-extrabold text-eco-emerald tracking-tight";
      } else {
        netSavingsDisplay.className = "text-4xl font-extrabold text-red-500 tracking-tight";
      }
    }
  }

  animateCount(elementId, start, end, decimals = 0, suffix = "", prefix = "") {
    const el = document.getElementById(elementId);
    if (!el) return;

    const duration = 1200; // ms
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quad formula
      const ease = progress * (2 - progress);
      const current = start + (end - start) * ease;

      let formatted = current.toFixed(decimals);
      if (decimals === 0) {
        formatted = Math.round(current).toLocaleString();
      }

      if (prefix === "£" || (prefix === "" && suffix.indexOf("£") === -1 && elementId.indexOf("cost") !== -1 || elementId.indexOf("savings") !== -1)) {
        el.textContent = `£${formatted}${suffix}`;
      } else {
        el.textContent = `${prefix}${formatted}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  renderROIChart(metrics) {
    const canvas = document.getElementById("roi-chart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (this.chart) {
      this.chart.destroy();
    }

    // Chart logic parameters
    // Factor in standard UK variables: 2.5% inflation on energy rates vs. a standard 0.5% solar degradation
    const inflation = 0.025;
    const degradation = 0.005;

    const labels = ["Year 0"];
    const costData = [metrics.totalCost];
    const savingsData = [0];

    let cumulativeSavings = 0;
    let currentAnnualBenefit = metrics.totalAnnualSavingsBenefit;

    for (let year = 1; year <= 25; year++) {
      labels.push(`Yr ${year}`);
      
      // Calculate degraded output and inflated energy costs for that year
      currentAnnualBenefit = currentAnnualBenefit * (1 - degradation) * (1 + inflation);
      cumulativeSavings += currentAnnualBenefit;

      costData.push(metrics.totalCost);
      savingsData.push(Math.round(cumulativeSavings));
    }

    // Create a beautiful, premium visual line chart
    this.chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Cumulative Solar Value (£)",
            data: savingsData,
            borderColor: "#10B981", // Emerald green
            backgroundColor: "rgba(16, 185, 129, 0.08)",
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointRadius: (ctx) => (ctx.dataIndex % 5 === 0 || ctx.dataIndex === 25 ? 5 : 0),
            pointBackgroundColor: "#10B981"
          },
          {
            label: "Initial Cost Baseline (£)",
            data: costData,
            borderColor: "#F59E0B", // Solar amber
            borderDash: [6, 6],
            borderWidth: 2,
            fill: false,
            tension: 0,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: "#e2e8f0",
              font: {
                family: "Inter",
                size: 12
              }
            }
          },
          tooltip: {
            backgroundColor: "rgba(15, 23, 42, 0.95)",
            titleColor: "#F59E0B",
            bodyColor: "#e2e8f0",
            borderColor: "rgba(255, 255, 255, 0.08)",
            borderWidth: 1,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: £${context.raw.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: "rgba(255, 255, 255, 0.05)"
            },
            ticks: {
              color: "#94a3b8"
            }
          },
          y: {
            grid: {
              color: "rgba(255, 255, 255, 0.05)"
            },
            ticks: {
              color: "#94a3b8",
              callback: (value) => `£${value.toLocaleString()}`
            }
          }
        }
      }
    });
  }

  populatePrintReceipt(formData, metrics) {
    const today = new Date().toLocaleDateString("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    // Client contact fields
    document.getElementById("p-client-name").textContent = formData.name;
    document.getElementById("p-client-email").textContent = formData.email;
    document.getElementById("p-client-phone").textContent = formData.phone;
    document.getElementById("p-quote-date").textContent = today;
    
    // System specifications
    document.getElementById("p-roof-size").textContent = `${formData.roofSize} m²`;
    document.getElementById("p-roof-material").textContent = formData.roofMaterial.charAt(0).toUpperCase() + formData.roofMaterial.slice(1);
    document.getElementById("p-bill-input").textContent = `£${formData.monthlyBill}/month`;
    
    // Financial appraisal fields
    document.getElementById("p-system-kw").textContent = `${metrics.recommendedSystemKW} kW`;
    document.getElementById("p-panel-count").textContent = `${metrics.numberOfPanels} Panels (400W)`;
    document.getElementById("p-annual-yield").textContent = `${metrics.annualGenerationKWh.toLocaleString()} kWh`;
    
    document.getElementById("p-total-cost").textContent = `£${metrics.totalCost.toLocaleString()}`;
    document.getElementById("p-vat-saved").textContent = `- £${metrics.vatSavingsAmount.toLocaleString()}`;
    document.getElementById("p-net-investment").textContent = `£${metrics.totalCost.toLocaleString()}`; // Net represents gross with VAT already 0%
    
    document.getElementById("p-annual-savings").textContent = `£${metrics.totalAnnualSavingsBenefit.toLocaleString()}`;
    document.getElementById("p-payback").textContent = `${metrics.paybackPeriodYears} Years`;
    document.getElementById("p-lifetime").textContent = `£${metrics.lifetimeBenefit25Yrs.toLocaleString()}`;
    document.getElementById("p-co2").textContent = `${metrics.annualCO2OffsetKg.toLocaleString()} kg CO2/year`;
  }

  initPrintHandler() {
    const printBtn = document.getElementById("btn-print-pdf");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }
}
