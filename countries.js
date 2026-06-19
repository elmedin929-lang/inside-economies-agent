// ====================================================================
// COUNTRY DATA — edit this file to add/update countries.
// This is the single source of truth the agent reads from.
// Pull real figures from each insideeconomies.de country profile page.
// ====================================================================

module.exports = {
  albania: {
    name: "Albania", currency: "ALL (Albanian lek)",
    population: "2.7–2.8M", gdp_nominal: "€22–24B", gdp_per_capita: "€8,000–€9,000",
    gdp_growth: "3.0–3.5%", inflation: "2.5–3.5%", unemployment: "10–11%",
    public_debt_pct_gdp: "63–67%",
    corporate_tax_rate_pct: 15,
    vat_standard_pct: 20,
    minimum_wage_eur_month: "400–450",
    eu_status: "EU Candidate Country",
    time_to_start_business_days: "3–5",
    income_tax: {
      available: false,
      note: "Personal income tax bands not yet loaded — needed for net salary calculation."
    },
    social_security_employee_pct: null,
    social_security_employer_pct: null,
    sources: ["IMF", "World Bank", "Eurostat", "INSTAT", "Bank of Albania"],
    last_updated: "April 2026"
  },

  germany: {
    name: "Germany", currency: "EUR",
    corporate_tax_rate_pct: 30,
    vat_standard_pct: 19,
    minimum_wage_eur_month: "~2,054 (based on €12.41/h, 38h week, approx.)",
    eu_status: "EU Member",
    income_tax: { available: false, note: "Needs official current Einkommensteuer brackets." },
    social_security_employee_pct: null,
    social_security_employer_pct: null,
    data_status: "SCAFFOLD — populate from insideeconomies.de Germany profile"
  },

  austria: {
    name: "Austria", currency: "EUR",
    corporate_tax_rate_pct: 23,
    vat_standard_pct: 20,
    eu_status: "EU Member",
    income_tax: { available: false, note: "Needs official Austrian tax bracket data." },
    data_status: "SCAFFOLD — populate from insideeconomies.de Austria profile"
  }

  // Add more countries here, same shape as above.
  // The agent will automatically be able to use any country added to this file.
};
