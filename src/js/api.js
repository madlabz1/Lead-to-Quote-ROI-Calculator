import { CONFIG } from "./config.js";

/**
 * Persists lead details locally and forwards them via HTTP POST to the GHL / Make.com webhook.
 * 
 * @param {object} leadData - Combined dataset containing contact info, roof inputs, and ROI metrics
 * @returns {Promise<object>} Status object detailing webhook confirmation and local database status
 */
export async function submitLead(leadData) {
  // Enrich record with system tracking parameters
  const record = {
    ...leadData,
    timestamp: new Date().toISOString(),
    leadId: "eco_" + Math.random().toString(36).substring(2, 11)
  };

  // --- 1. LOCAL STORAGE BACKUP DATABASE LOG ---
  let savedLeads = [];
  try {
    const rawLeads = localStorage.getItem(CONFIG.leadsStorageKey);
    if (rawLeads) {
      savedLeads = JSON.parse(rawLeads);
    }
  } catch (error) {
    console.error("CRITICAL: Failed to parse backup lead logs from LocalStorage:", error);
  }
  savedLeads.push(record);
  localStorage.setItem(CONFIG.leadsStorageKey, JSON.stringify(savedLeads));

  // --- 2. WEBHOOK DISPATCH (GHL / MAKE.COM) ---
  let webhookSuccess = false;
  let responseData = null;

  if (CONFIG.webhookUrl && CONFIG.webhookUrl.trim() !== "") {
    try {
      const response = await fetch(CONFIG.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(record)
      });

      if (response.ok) {
        webhookSuccess = true;
        responseData = await response.json().catch(() => null);
      } else {
        console.warn(`Webhook failed. Target responded with HTTP code: ${response.status}`);
      }
    } catch (networkError) {
      console.error("Webhook endpoint failed to connect. Network trace:", networkError);
    }
  } else {
    console.info("Info: Webhook URL is unconfigured. Lead logged to browser local storage only.");
  }

  return {
    success: true,
    webhookDelivered: webhookSuccess,
    leadId: record.leadId,
    totalLocalLeads: savedLeads.length
  };
}

/**
 * Helper to retrieve all locally captured lead logs (ideal for testing).
 * @returns {Array} List of all lead objects
 */
export function getLocalLeads() {
  try {
    const rawLeads = localStorage.getItem(CONFIG.leadsStorageKey);
    return rawLeads ? JSON.parse(rawLeads) : [];
  } catch (e) {
    return [];
  }
}

/**
 * Helper to wipe all local records (ideal for development cycles).
 */
export function clearLocalLeads() {
  localStorage.removeItem(CONFIG.leadsStorageKey);
  return true;
}
