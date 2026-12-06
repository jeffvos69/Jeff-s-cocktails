# Jeff's Cocktails

A phone-first cocktail recipe app: search and open drinks, check off what's already on the bar, and build a shopping list. Built by Jeff Vos with [Grok Bot](https://grok.com).

Live demo: https://jeffs-cocktails.netlify.app

Open it in Safari, tap Share, then **Add to Home Screen**.

## What can I make? (Grok)

The headline feature is **What can I make?**, powered by Grok (xAI).

1. Open the Recipes tab and tap **What can I make?**
2. Type the bottles and ingredients you have, or tap **Use what's in my bar** after checking items off on the Bar tab.
3. Tap **Ask Grok**.

Grok looks at your recipe list first and recommends a match when you already have (or almost have) what it needs. If nothing on the list is a good fit, it invents a drink in the same whiskey-forward style as the built-in recipes (old fashioneds, Manhattans, batched freezer-door bottles, maple and banana variations). You can open a matched recipe, or save an invented one to the recipes on this phone.

The browser never sees the API key. A Netlify function at `/api/suggest` calls the xAI Chat Completions API (`https://api.x.ai/v1`, model `grok-4.7`) using `process.env.XAI_API_KEY`. If the key is not set, the button still works: the app shows a clear message instead of failing silently. Do not put the key in client code, in this repo, or in a committed `.env` file.

To turn it on for a Netlify deploy, add `XAI_API_KEY` in the site's environment variables and redeploy. Locally, use `netlify dev` so the function and the Vite app run together, with the key in your environment.

## What's in the app

- **Recipes** — Search by name or ingredient, filter by base spirit and style, and open a recipe. Built-in drinks include batched old fashioneds from The G&M Kitchen, drinks from Jeff's recipe file, a Sazerac, and a Peanut Butter & Jelly Whiskey Sour.
- **Bar** — Check off bottles and syrups you already have. Those items are skipped when you add a recipe to the shopping list, and they can fill the Grok prompt.
- **List** — A check-off shopping list. Add ingredients from a recipe, or type your own item.
- **+** — Add a new recipe on the phone. It stays in this browser's storage, together with your bar and list.

Built-in recipes live in `src/recipes.ts`. Photos and placeholders are in `public/photos/`.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:43128. `npm run dev` serves the front end only; **What can I make?** needs the Netlify function, so use this instead to try Grok:

```bash
npm install
npx netlify dev
```

Rebuild the Home Screen icons with `npm run icons` if you change `scripts/icons.mjs`.

```bash
npm run build
```

`netlify.toml` sets the build command, publishes `dist`, and routes `/api/suggest` to the function. Settings in the app can download or restore a JSON backup of the bar, shopping list, and recipes added on the phone.
