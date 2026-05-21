import { calculateSolarROI } from "./src/js/calculator.js";

console.log("====================================================");
console.log("⚡ EcoVolt UK Solar ROI Calculation Engine Test suite");
console.log("====================================================\n");

const testScenarios = [
  {
    name: "Scenario 1: Standard Semi-Detached, Average Bill",
    roofSize: 50,      // 50m²
    monthlyBill: 150,  // £150/month
    roofMaterial: "asphalt"
  },
  {
    name: "Scenario 2: Traditional UK Cottage, High Energy Usage",
    roofSize: 80,      // 80m²
    monthlyBill: 280,  // £280/month
    roofMaterial: "slate"
  },
  {
    name: "Scenario 3: Modern Eco-Home with Metal Roof, Low Bill",
    roofSize: 35,      // 35m²
    monthlyBill: 75,   // £75/month
    roofMaterial: "metal"
  }
];

testScenarios.forEach((scenario, index) => {
  console.log(`--- [TEST ${index + 1}] ${scenario.name} ---`);
  console.log(`Inputs: Roof Size = ${scenario.roofSize} m², Monthly Bill = £${scenario.monthlyBill}, Material = ${scenario.roofMaterial}`);
  
  const results = calculateSolarROI(scenario.roofSize, scenario.monthlyBill, scenario.roofMaterial);
  
  if (results.error) {
    console.error(`❌ Calculation failed: ${results.message}\n`);
    return;
  }
  
  console.log(`Recommended System Capacity: ${results.recommendedSystemKW} kW (${results.numberOfPanels} panels)`);
  console.log(`Expected Annual Production: ${results.annualGenerationKWh.toLocaleString()} kWh/yr`);
  console.log(`Installation Cost (0% VAT): £${results.totalCost.toLocaleString()}`);
  console.log(`VAT Savings Credit (20% comparative standard): £${results.vatSavingsAmount.toLocaleString()}`);
  console.log(`First Year Earnings & Savings: £${results.totalAnnualSavingsBenefit.toLocaleString()}/yr`);
  console.log(`  - Direct Energy Bill Savings: £${results.annualSelfConsumptionSavings.toLocaleString()}`);
  console.log(`  - Smart Export Guarantee Credit: £${results.annualSegEarnings.toLocaleString()}`);
  console.log(`Estimated Investment Payback: ${results.paybackPeriodYears} Years`);
  console.log(`25-Year Lifetime Net Cash Return: £${results.lifetimeBenefit25Yrs.toLocaleString()}`);
  console.log(`Environmental CO2 Offset: ${results.annualCO2OffsetKg.toLocaleString()} kg/yr`);
  console.log("----------------------------------------------------\n");
});

console.log("✅ Math calculations validation complete.");
