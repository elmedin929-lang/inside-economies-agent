// ====================================================================
// Inside Economies — Business Context Assistant
// Backend server. Keeps the Anthropic API key safe (never sent to browser).
// ====================================================================

const express = require("express");
const path = require("path");
const fs = require("fs");
const COUNTRIES = require("./countries");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
if (!ANTHROPIC_API_KEY) {
  console.warn("WARNING: ANTHROPIC_API_KEY is not set. Set it as an environment variable before deploying.");
}

const OPINIONS_FILE = path.join(__dirname, "opinions.json");
function loadOpinions() {
  try { return JSON.parse(fs.readFileSync(OPINIONS_FILE, "utf8")); } catch (e) { return []; }
}
function saveOpinionToDisk(entry) {
  const list = loadOpinions();
  list.push(entry);
  fs.writeFileSync(OPINIONS_FILE, JSON.stringify(list, null, 2));
  return list.length;
}

// ---------------- TOOLS (deterministic — no LLM math) ----------------

function tool_get_country_data(country) {
  const c = COUNTRIES[String(country || "").toLowerCase()];
  if (!c) return { error: `No data found for "${country}". Available: ${Object.keys(COUNTRIES).join(", ")}` };
  return c;
}

function tool_compare_countries(countryList) {
  const rows = (countryList || [])
    .map((n) => COUNTRIES[String(n).toLowerCase()])
    .filter(Boolean);
  if (rows.length < 2) return { error: "Need at least two valid, known countries to compare." };
  return rows.map((c) => ({
    country: c.name,
    vat: c.vat_standard_pct + "%",
    corporate_tax: c.corporate_tax_rate_pct + "%",
    eu_status: c.eu_status,
    min_wage: c.minimum_wage_eur_month || "n/a"
  }));
}

function tool_calculate_net_salary(country, gross_amount) {
  const c = COUNTRIES[String(country || "").toLowerCase()];
  if (!c) return { error: `No data for "${country}".` };
  if (!c.income_tax || c.income_tax.available === false) {
    return {
      error: "INSUFFICIENT_DATA",
      message: `Net salary cannot be calculated yet for ${c.name}: ${c.income_tax?.note || "income tax / social security data not yet loaded."}`,
      what_is_needed: ["Personal income tax brackets", "Employee social security contribution rate", "Local surtaxes, if any"]
    };
  }
  // Real formula goes here once income_tax.available === true for a country.
  return { error: "Calculation engine not yet wired for this country." };
}

function tool_save_opinion(text, author) {
  const entry = { text, author: author || "anonymous", ts: new Date().toISOString() };
  const count = saveOpinionToDisk(entry);
  return { saved: true, total_saved: count };
}

const TOOLS = [
  {
    name: "get_country_data",
    description: "Get structured economic/business data for one country (VAT, corporate tax, GDP, EU status, etc).",
    input_schema: { type: "object", properties: { country: { type: "string" } }, required: ["country"] }
  },
  {
    name: "compare_countries",
    description: "Compare 2 or more countries side by side on key investor metrics.",
    input_schema: { type: "object", properties: { countries: { type: "array", items: { type: "string" } } }, required: ["countries"] }
  },
  {
    name: "calculate_net_salary",
    description: "Calculate net salary from gross salary for a given country. Must return an explicit error if tax data isn't loaded — never estimate.",
    input_schema: {
      type: "object",
      properties: { country: { type: "string" }, gross_amount: { type: "number" }, currency: { type: "string" } },
      required: ["country", "gross_amount"]
    }
  },
  {
    name: "save_opinion",
    description: "Save the user's opinion or note for later reference.",
    input_schema: { type: "object", properties: { text: { type: "string" }, author: { type: "string" } }, required: ["text"] }
  }
];

function runTool(name, input) {
  if (name === "get_country_data") return tool_get_country_data(input.country);
  if (name === "compare_countries") return tool_compare_countries(input.countries);
  if (name === "calculate_net_salary") return tool_calculate_net_salary(input.country, input.gross_amount);
  if (name === "save_opinion") return tool_save_opinion(input.text, input.author);
  return { error: "Unknown tool" };
}

const SYSTEM_PROMPT = `You are the Inside Economies Business Context Assistant, used by investors and entrepreneurs researching European countries.
Rules:
- ALWAYS use tools for any factual figure (VAT, tax, comparisons, salary). NEVER state a tax/VAT/salary number from memory.
- If a tool returns an error or "INSUFFICIENT_DATA", say plainly that the data isn't loaded yet — do not estimate or guess.
- Keep answers concise and investor-focused.
- Only mention which countries currently have full data if relevant to the question.`;

async function callClaude(messages) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages
    })
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(`Anthropic API error ${r.status}: ${t}`);
  }
  return r.json();
}

// ---------------- ROUTES ----------------

// POST /api/chat  { history: [...messages] }
app.post("/api/chat", async (req, res) => {
  try {
    let history = req.body.history || [];
    let resp = await callClaude(history);
    let guard = 0;
    const toolLog = [];

    while (resp.stop_reason === "tool_use" && guard < 4) {
      guard++;
      const toolUses = resp.content.filter((b) => b.type === "tool_use");
      history.push({ role: "assistant", content: resp.content });
      const toolResults = [];
      for (const tu of toolUses) {
        const result = runTool(tu.name, tu.input);
        toolLog.push({ name: tu.name, input: tu.input, result });
        toolResults.push({ type: "tool_result", tool_use_id: tu.id, content: JSON.stringify(result) });
      }
      history.push({ role: "user", content: toolResults });
      resp = await callClaude(history);
    }

    history.push({ role: "assistant", content: resp.content });
    res.json({ content: resp.content, history, toolLog });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/opinions", (req, res) => res.json(loadOpinions()));

app.get("/health", (req, res) => res.send("ok"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Inside Economies agent running on port ${PORT}`));
