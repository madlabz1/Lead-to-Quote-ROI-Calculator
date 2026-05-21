import { CONFIG } from "./config.js";

/**
 * Validates form inputs and executes the UK Solar ROI calculations.
 * 
 * @param {number} roofSize - Physical roof size in square meters
 * @param {number} monthlyBill - Homeowner's typical monthly electricity bill in GBP
 * @param {string} roofMaterial - Selected roofing material ("asphalt", "slate", "metal")
 * @returns {object} Calculated metrics or error descriptions
 */
export function calculateSolarROI(roofSize, monthlyBill, roofMaterial) {
  // --- 1. INPUT SANITIZATION AND INITIAL RANGE CHECKS ---
  const size = parseFloat(roofSize);
  const bill = parseFloat(monthlyBill);
  const material = roofMaterial ? roofMaterial.toLowerCase() : "asphalt";

  if (isNaN(size) || size <= 0) {
    return { error: true, message: "Invalid roof size. Please enter a value greater than 0." };
  }
  if (isNaN(bill) || bill <= 0) {
    return { error: true, message: "Invalid monthly bill. Please enter a value greater than 0." };
  }

  // --- 2. RECOMMENDED SYSTEM SIZE CALCULATION ---
  // A. Physical spatial capacity limit of the roof
  const usableArea = size * CONFIG.usableRoofAreaRatio;
  const maxSpaceKW = usableArea * CONFIG.panelDensityKWPerSqM;

  // B. Electrical system size needed to offset 95% of household energy usage
  const annualElectricitySpend = bill * 12;
  const annualConsumptionKWh = annualElectricitySpend / CONFIG.utilityRatePerKWh;
  const targetCapacityKW = (annualConsumptionKWh * 0.95) / CONFIG.annualGenerationPerKW;

  // C. Determine optimal system size based on constraints, clamped between a standard 1.5kW minimum and CONFIG limit
  let recommendedKW = Math.min(maxSpaceKW, targetCapacityKW);
  recommendedKW = Math.min(recommendedKW, CONFIG.maxResidentialSystemKW);
  recommendedKW = Math.max(recommendedKW, 1.5); // Minimum viable size for installation
  
  // Format to 2 decimal places for technical accuracy
  recommendedKW = Math.round(recommendedKW * 100) / 100;

  // --- 3. SYSTEM YIELD & VALUE CALCULATIONS ---
  const annualGenerationKWh = Math.round(recommendedKW * CONFIG.annualGenerationPerKW);

  // --- 4. DETAILED COST CALCULATIONS ---
  const baseCost = recommendedKW * CONFIG.baseSolarCostPerKW;
  const multiplier = CONFIG.materialMultipliers[material] || 1.0;
  const totalCost = Math.round(baseCost * multiplier);

  // UK VAT Credit context (Solar is 0% VAT in UK since 2022. This represents a 20% savings over standard pricing)
  const equivalentStandardVatCost = Math.round(totalCost * 1.20);
  const vatSavingsAmount = equivalentStandardVatCost - totalCost;

  // --- 5. ANNUAL BENEFITS & SMART EXPORT GUARANTEE (SEG) SPLIT ---
  // Homeowners typically self-consume roughly 40% of generated energy directly
  const selfConsumptionRatio = 0.40;
  const exportRatio = 0.60;

  const selfConsumedKWh = annualGenerationKWh * selfConsumptionRatio;
  const exportedKWh = annualGenerationKWh * exportRatio;

  // Benefits
  const annualSelfConsumptionSavings = selfConsumedKWh * CONFIG.utilityRatePerKWh;
  const annualSegEarnings = exportedKWh * CONFIG.segExportRatePerKWh;
  const totalAnnualSavingsBenefit = Math.round(annualSelfConsumptionSavings + annualSegEarnings);

  // --- 6. ROI FORECASTS & LIFETIME METRICS ---
  // Payback Period (Years) = Total Net Cost / Annual Benefit
  const paybackPeriodYears = totalAnnualSavingsBenefit > 0 
    ? Math.round((totalCost / totalAnnualSavingsBenefit) * 10) / 10 
    : 0;

  // 25-Year lifetime savings (taking system degradation of roughly 0.5% per year into account is standard, 
  // but a simplified straight sum is clear. Let's use a standard realistic 25-year straight benefit minus original cost)
  const lifetimeBenefit25Yrs = Math.round((totalAnnualSavingsBenefit * 25) - totalCost);

  // Environmental impact: Carbon offset in kg CO2 per year
  const annualCO2OffsetKg = Math.round(annualGenerationKWh * CONFIG.co2OffsetFactorPerKWh);

  return {
    error: false,
    recommendedSystemKW: recommendedKW,
    annualGenerationKWh,
    totalCost,
    vatSavingsAmount,
    annualSelfConsumptionSavings: Math.round(annualSelfConsumptionSavings),
    annualSegEarnings: Math.round(annualSegEarnings),
    totalAnnualSavingsBenefit,
    paybackPeriodYears,
    lifetimeBenefit25Yrs,
    annualCO2OffsetKg,
    numberOfPanels: Math.ceil(recommendedKW / 0.4) // Assuming modern 400W solar panels
  };
}
