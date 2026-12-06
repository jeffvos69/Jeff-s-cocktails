/**
 * What can I make? — calls the xAI Grok API with Jeff's recipe list
 * and the bottles he has on hand. The API key stays in process.env
 * (XAI_API_KEY) and is never sent to the browser or written to the repo.
 */
const XAI_URL = "https://api.x.ai/v1/chat/completions";
const MODEL = "grok-4.7";
const MAX_INGREDIENT_CHARS = 2000;
const MAX_RECIPES = 40;

const SYSTEM = `You are Grok, helping Jeff Vos pick a cocktail.
His style is whiskey-forward: old fashioneds and Manhattans, batched freezer-door bottles, maple, banana, peach, and smoked variations, with clear measurements and a short method.
Prefer a drink already on his recipe list when he has (or nearly has) what it needs. If nothing on the list is a good fit, invent one drink in that same style.
Be honest about missing ingredients. Do not invent bottles he did not mention unless they are pantry staples (ice, a lemon, a peel, simple syrup, water).
Reply with a JSON object only, no markdown, using these keys:
- match: "library" if you are recommending a drink from his list, or "invented" if you created one
- recipeId: the list id when match is "library", otherwise null
- title: drink name
- reason: 1-3 short sentences on why this fits what he has
- missing: array of ingredients he still needs (empty if he has everything)
- baseSpirit: main spirit
- style: stirred, shaken, built, batched, smoked, or similar
- yieldText: e.g. "1 drink"
- ingredients: array of measured ingredient lines
- steps: array of method steps
- tips: array of short tips (may be empty)`;

export default async (request) => {
  if (request.method === "OPTIONS") {
    return text(null, 204, { Allow: "POST, OPTIONS" });
  }
  if (request.method !== "POST") {
    return json({ error: "Send a POST with the ingredients you have." }, 405);
  }

  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) {
    return json(
      {
        error:
          "Grok isn’t set up on this site yet. Once an XAI_API_KEY is added to the Netlify site environment and the site is redeployed, this feature will work.",
        code: "missing_key",
      },
      503,
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "That request wasn’t valid JSON." }, 400);
  }

  const ingredients = String(body?.ingredients ?? "").trim();
  if (!ingredients) {
    return json({ error: "List a few bottles or ingredients first." }, 400);
  }
  if (ingredients.length > MAX_INGREDIENT_CHARS) {
    return json({ error: "That’s a bit long. Trim the ingredient list and try again." }, 400);
  }

  const recipes = summarizeCatalog(body?.recipes);
  if (!recipes.length) {
    return json({ error: "The recipe list didn’t come through. Reload and try again." }, 400);
  }

  let upstream;
  try {
    upstream = await fetch(XAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: `Ingredients I have:\n${ingredients}\n\nMy recipe list (JSON):\n${JSON.stringify(recipes)}`,
          },
        ],
      }),
    });
  } catch {
    return json({ error: "Couldn’t reach Grok just now. Try again in a moment." }, 502);
  }

  let payload;
  try {
    payload = await upstream.json();
  } catch {
    payload = null;
  }

  if (!upstream.ok) {
    const status = upstream.status === 401 || upstream.status === 403 ? 502 : upstream.status === 429 ? 429 : 502;
    const message =
      upstream.status === 429
        ? "Grok is busy. Wait a few seconds and try again."
        : "Grok couldn’t answer just now. Try again in a moment.";
    return json({ error: message, code: "upstream" }, status);
  }

  const raw = payload?.choices?.[0]?.message?.content;
  const suggestion = parseSuggestion(raw, recipes);
  if (!suggestion) {
    return json({ error: "Grok sent a reply I couldn’t read. Try again." }, 502);
  }
  return json(suggestion);
};

function summarizeCatalog(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const row of raw.slice(0, MAX_RECIPES)) {
    if (!row || typeof row !== "object") continue;
    const id = String(row.id ?? "").trim();
    const title = String(row.title ?? "").trim();
    if (!id || !title) continue;
    const ingredients = Array.isArray(row.ingredients)
      ? row.ingredients.map((line) => String(line).trim()).filter(Boolean).slice(0, 24)
      : [];
    out.push({
      id,
      title,
      baseSpirit: String(row.baseSpirit ?? "").trim(),
      style: String(row.style ?? "").trim(),
      ingredients,
    });
  }
  return out;
}

function parseSuggestion(raw, recipes) {
  if (typeof raw !== "string" || !raw.trim()) return null;
  let text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) text = fenced[1].trim();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const title = String(data.title ?? "").trim();
  if (!title) return null;
  const ingredients = asLines(data.ingredients);
  const steps = asLines(data.steps);
  const known = new Map(recipes.map((row) => [row.id, row]));
  let match = data.match === "library" ? "library" : "invented";
  let recipeId = data.recipeId != null && String(data.recipeId).trim() ? String(data.recipeId).trim() : null;
  if (match === "library" && (!recipeId || !known.has(recipeId))) {
    const byTitle = recipes.find((row) => row.title.toLowerCase() === title.toLowerCase());
    if (byTitle) recipeId = byTitle.id;
    else {
      match = "invented";
      recipeId = null;
    }
  }
  if (match === "invented") recipeId = null;
  return {
    match,
    recipeId,
    title,
    reason: String(data.reason ?? "").trim(),
    missing: asLines(data.missing),
    baseSpirit: String(data.baseSpirit ?? (recipeId ? known.get(recipeId)?.baseSpirit : "") ?? "").trim(),
    style: String(data.style ?? (recipeId ? known.get(recipeId)?.style : "") ?? "").trim(),
    yieldText: String(data.yieldText ?? "1 drink").trim() || "1 drink",
    ingredients,
    steps,
    tips: asLines(data.tips),
  };
}

function asLines(value) {
  if (Array.isArray(value)) return value.map((line) => String(line).trim()).filter(Boolean).slice(0, 24);
  if (typeof value === "string" && value.trim()) {
    return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(0, 24);
  }
  return [];
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extra,
    },
  });
}

function text(body, status, extra = {}) {
  return new Response(body, { status, headers: extra });
}
