/**
 * UK Regional Energy, Installation, and Webhook Configuration settings.
 * All financial terms are expressed in Great British Pounds (GBP / £).
 */
export const CONFIG = {
  // --- UK ENERGY AND TARIFF SETTINGS ---
  utilityRatePerKWh: 0.24,           // Average standard UK utility electricity rate in GBP
  segExportRatePerKWh: 0.05,         // Average Smart Export Guarantee (SEG) credit rate in GBP
  annualGenerationPerKW: 950,        // Expected solar generation yield in the UK (kWh produced per year per kW installed)
  co2OffsetFactorPerKWh: 0.193,      // kg of CO2 saved per kWh of green electricity generated (UK Grid Intensity)

  // --- SOLAR CAPACITY & SPACE CALCULATIONS ---
  panelDensityKWPerSqM: 0.15,        // Standard panel density (15% efficiency / 150W per sq meter)
  usableRoofAreaRatio: 0.60,         // Usable roof footprint after factoring in setbacks, shading, and spacing (60%)
  baseSolarCostPerKW: 1500.0,        // Base installation cost per installed kW in GBP (includes 0% solar VAT)
  maxResidentialSystemKW: 12.0,       // Max common residential size (UK single-phase G98 limits are typically 3.68kW per phase, G99 for larger)

  // --- UK ROOF MATERIAL COST INDEX MULTIPLIERS ---
  materialMultipliers: {
    asphalt: 1.0,                    // Asphalt shingles / standard tiles: baseline installation complexity
    slate: 1.4,                      // Traditional UK Slate or fragile Clay tiles: requires bespoke flashing & brackets
    metal: 1.15                      // Standing seam metal: durable and highly compatible, slight installation premium
  },

  // --- INTEGRATION WEBHOOK TARGET ---
  // Replace this placeholder with a live GHL (GoHighLevel) inbound lead API or Make.com webhook URL
  webhookUrl: "https://httpbin.org/post",

  // Local Storage Database Key for backup lead retrieval
  leadsStorageKey: "ecoVolt_leads"
};
