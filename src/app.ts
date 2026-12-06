import {
  allRecipes,
  catalogForSuggest,
  findRecipe,
  isBatchRecipe,
  SPIRIT_CHIPS,
  STYLE_CHIPS,
  type AnyRecipe,
  type BuiltInRecipe,
} from "./recipes";
import { batchMultiplier, type BatchSize } from "./scale";
import { h } from "./dom";
import { loadDoc, saveDoc, uid, type CustomRecipe, type Doc } from "./store";

const NOTICE_KEY = "jeffs.cocktails.notice.pbj-whiskey-sour-2026-12-01";

type Screen =
  | { name: "recipes" }
  | { name: "recipe"; id: string }
  | { name: "bar" }
  | { name: "list" }
  | { name: "edit"; id: string | null }
  | { name: "settings" }
  | { name: "suggest" };

type SuggestResult = {
  match: "library" | "invented";
  recipeId: string | null;
  title: string;
  reason: string;
  missing: string[];
  baseSpirit: string;
  style: string;
  yieldText: string;
  ingredients: string[];
  steps: string[];
  tips: string[];
};

type Editor = {
  id: string | null;
  title: string;
  baseSpirit: string;
  style: string;
  yieldText: string;
  timeText: string;
  ingredients: string;
  steps: string;
  tips: string;
  source: string;
  error: string;
};

const state: {
  doc: Doc;
  screen: Screen;
  query: string;
  spirit: string;
  style: string;
  batch: BatchSize;
  toast: string;
  editor: Editor | null;
  customName: string;
  confirmDelete: boolean;
  noticeDismissed: boolean;
  suggestInput: string;
  suggestStatus: "idle" | "loading" | "error" | "ready";
  suggestError: string;
  suggestResult: SuggestResult | null;
} = {
  doc: loadDoc(),
  screen: { name: "recipes" },
  query: "",
  spirit: "all",
  style: "all",
  batch: "full",
  toast: "",
  editor: null,
  customName: "",
  confirmDelete: false,
  noticeDismissed: localStorage.getItem(NOTICE_KEY) === "dismissed",
  suggestInput: "",
  suggestStatus: "idle",
  suggestError: "",
  suggestResult: null,
};

let settingHash = false;
let toastTimer = 0;

function persist() {
  saveDoc(state.doc);
}

function recipes(): AnyRecipe[] {
  return allRecipes(state.doc.custom);
}

function filtered(): AnyRecipe[] {
  const q = state.query.trim().toLowerCase();
  return recipes().filter((recipe) => {
    if (state.spirit !== "all" && !recipe.spiritTags.includes(state.spirit)) return false;
    if (state.style !== "all" && !recipe.styleTags.includes(state.style)) return false;
    if (!q) return true;
    const hay = searchHay(recipe).toLowerCase();
    return hay.includes(q);
  });
}

function searchHay(recipe: AnyRecipe): string {
  if (recipe.kind === "builtin") {
    if (isBatchRecipe(recipe)) {
      return `${recipe.title} ${recipe.baseSpirit} ${recipe.method} ${recipe.searchText} ${recipe.tips.join(" ")} ${recipe.batch(1).join(" ")}`;
    }
    return `${recipe.title} ${recipe.baseSpirit} ${recipe.style} ${recipe.searchText} ${recipe.ingredients.join(" ")} ${recipe.steps.join(" ")}`;
  }
  return `${recipe.title} ${recipe.baseSpirit} ${recipe.style} ${recipe.ingredients.join(" ")} ${recipe.steps.join(" ")} ${recipe.tips.join(" ")} ${recipe.source}`;
}

function captureFocus(): { id: string; start: number | null; end: number | null } | null {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    return { id: el.id, start: el.selectionStart, end: el.selectionEnd };
  }
  return null;
}

function render() {
  const focus = captureFocus();
  const app = document.querySelector("#app");
  if (!app) return;
  app.replaceChildren(shell());
  if (state.toast) app.append(h("div", { class: "toast", role: "status" }, state.toast));
  if (!focus) return;
  const next = document.getElementById(focus.id);
  if (next instanceof HTMLInputElement || next instanceof HTMLTextAreaElement) {
    next.focus();
    if (focus.start != null) next.setSelectionRange(focus.start, focus.end ?? focus.start);
  }
}

function shell(): HTMLElement {
  return h("div", null, topbar(), h("main", { class: "view" }, body()), tabs());
}

function topbar(): HTMLElement {
  const screen = state.screen;
  if (screen.name === "recipe" || screen.name === "edit" || screen.name === "settings" || screen.name === "suggest") {
    const title =
      screen.name === "suggest"
        ? "What can I make?"
        : screen.name === "settings"
        ? "Settings"
        : screen.name === "edit"
          ? screen.id
            ? "Edit recipe"
            : "New recipe"
          : findRecipe(screen.id, state.doc.custom)?.title || "Recipe";
    return h(
      "header",
      { class: "topbar" },
      h("button", { class: "icon-btn", type: "button", "aria-label": "Back", onclick: back }, "‹"),
      h("h1", null, title),
      screen.name === "edit"
        ? h("button", { class: "text-btn", type: "button", onclick: saveEditor }, "Save")
        : h("button", { class: "icon-btn", type: "button", "aria-label": "Settings", onclick: () => go({ name: "settings" }) }, "⚙"),
    );
  }
  const heading = screen.name === "bar" ? "Bar" : screen.name === "list" ? "Shopping" : "Cocktails";
  return h(
    "header",
    { class: "topbar" },
    h("h1", null, heading),
    h("button", { class: "icon-btn", type: "button", "aria-label": "Settings", onclick: () => go({ name: "settings" }) }, "⚙"),
  );
}

function body(): HTMLElement {
  const screen = state.screen;
  if (screen.name === "recipes") return recipesView();
  if (screen.name === "recipe") return recipeView(screen.id);
  if (screen.name === "bar") return barView();
  if (screen.name === "list") return listView();
  if (screen.name === "edit") return editView();
  if (screen.name === "suggest") return suggestView();
  return settingsView();
}

function tabs(): HTMLElement {
  const current =
    state.screen.name === "edit" && !state.screen.id
      ? "edit"
      : state.screen.name === "bar"
        ? "bar"
        : state.screen.name === "list"
          ? "list"
          : "recipes";
  const items: [string, string, () => void][] = [
    ["recipes", "Recipes", () => go({ name: "recipes" })],
    ["bar", "Bar", () => go({ name: "bar" })],
    ["list", "List", () => go({ name: "list" })],
    ["edit", "＋", () => openEditor(null)],
  ];
  return h(
    "nav",
    { class: "tabbar", "aria-label": "Sections" },
    ...items.map(([id, label, onclick]) =>
      h(
        "button",
        {
          type: "button",
          class: current === id ? "is-on" : "",
          "aria-label": id === "edit" ? "Add recipe" : label,
          "aria-current": current === id ? "page" : null,
          onclick,
        },
        label,
      ),
    ),
  );
}

function dismissNotice() {
  localStorage.setItem(NOTICE_KEY, "dismissed");
  state.noticeDismissed = true;
  render();
}

function recipesView(): HTMLElement {
  const list = filtered();
  return h(
    "div",
    { class: "stack" },
    state.noticeDismissed
      ? null
      : h(
          "div",
          { class: "banner" },
          h("strong", null, "PB&J Whiskey Sour added"),
          h("button", { class: "ghost", type: "button", onclick: dismissNotice }, "OK"),
        ),
    h(
      "button",
      { class: "grok-card", type: "button", onclick: () => go({ name: "suggest" }) },
      h("span", { class: "pill" }, "Grok"),
      h(
        "span",
        { class: "grow" },
        h("span", { class: "title" }, "What can I make?"),
        h("div", { class: "meta" }, "Tell Grok what’s on the bar. It’ll pick from your list or invent one in your style."),
      ),
    ),
    h("input", {
      id: "q",
      class: "search",
      placeholder: "Search name or ingredient",
      "aria-label": "Search recipes",
      value: state.query,
      oninput: (event: Event) => {
        state.query = (event.target as HTMLInputElement).value;
        render();
      },
    }),
    chips(
      "Base spirit",
      SPIRIT_CHIPS.map((chip) => chip.id),
      state.spirit,
      (value) => {
        state.spirit = value;
        render();
      },
      (id) => SPIRIT_CHIPS.find((chip) => chip.id === id)?.label || id,
    ),
    chips(
      "Style",
      STYLE_CHIPS.map((chip) => chip.id),
      state.style,
      (value) => {
        state.style = value;
        render();
      },
      (id) => STYLE_CHIPS.find((chip) => chip.id === id)?.label || id,
    ),
    list.length
      ? h(
          "div",
          { class: "stack" },
          ...list.map((recipe) =>
            h(
              "button",
              { class: "row", type: "button", onclick: () => go({ name: "recipe", id: recipe.id }) },
              thumb(recipe),
              h("span", { class: "grow" }, h("span", { class: "title" }, recipe.title), h("div", { class: "meta" }, recipe.subtitle)),
            ),
          ),
        )
      : h(
          "div",
          { class: "empty" },
          h("h2", null, recipes().length ? "Nothing matches" : "No cocktails yet"),
          h("p", null, "Try another search, or add a recipe with the plus tab."),
        ),
  );
}

function chips(label: string, values: string[], current: string, choose: (value: string) => void, nameFor?: (id: string) => string): HTMLElement {
  return h(
    "div",
    { class: "chips", role: "listbox", "aria-label": label },
    ...values.map((value) =>
      h(
        "button",
        { class: `chip${current === value ? " is-on" : ""}`, type: "button", onclick: () => choose(value) },
        value === "all" ? "All" : nameFor ? nameFor(value) : value,
      ),
    ),
  );
}

function thumb(recipe: AnyRecipe): HTMLElement {
  if (recipe.kind === "builtin") return h("img", { class: "thumb", src: recipe.photo, alt: "" });
  const initial = recipe.title.trim().slice(0, 1).toUpperCase() || "•";
  return h("span", { class: "num" }, initial);
}

function recipeView(id: string): HTMLElement {
  const recipe = findRecipe(id, state.doc.custom);
  if (!recipe) return h("div", { class: "empty" }, h("h2", null, "That recipe is gone"));
  if (recipe.kind === "builtin") return builtInView(recipe);
  return customView(recipe);
}

function builtInView(recipe: BuiltInRecipe): HTMLElement {
  if (!isBatchRecipe(recipe)) {
    return h(
      "article",
      { class: "stack" },
      h("img", { class: "hero", src: recipe.photo, alt: recipe.title }),
      h("div", { class: "meta" }, `${recipe.baseSpirit} · ${recipe.style} · Saved ${recipe.saved}`),
      section("Ingredients", recipe.ingredients),
      section("Method", recipe.steps, true),
      recipe.tips?.length ? section("Tips", recipe.tips) : null,
      h("section", { class: "section" }, h("h2", null, "Source"), h("p", null, recipe.sourceName, ". Saved ", recipe.saved, ".")),
      h("button", { class: "primary", type: "button", onclick: () => addRecipeToList(recipe) }, "Add ingredients to list"),
    );
  }
  const mult = batchMultiplier(state.batch);
  const meta = [
    recipe.baseSpirit,
    recipe.yieldText(mult),
    `${recipe.timeMin} min`,
    recipe.method,
    recipe.pour ? `${recipe.pour} pour` : "",
  ].filter(Boolean);
  return h(
    "article",
    { class: "stack" },
    h("img", { class: "hero", src: recipe.photo, alt: `Photo of ${recipe.title}` }),
    h("div", { class: "meta" }, meta.join(" · ")),
    h("p", { class: "note" }, "Photo from The G&M Kitchen. Scale the batch you want to bottle. The brown sugar syrup recipe stays the same; you only use part of it in the batch."),
    h(
      "div",
      { class: "scaler", role: "listbox", "aria-label": "Batch size" },
      ...(["half", "full", "double"] as BatchSize[]).map((size) =>
        h(
          "button",
          {
            class: `chip${state.batch === size ? " is-on" : ""}`,
            type: "button",
            onclick: () => {
              state.batch = size;
              render();
            },
          },
          size === "half" ? "Half · 6 drinks" : size === "double" ? "Double · 24 drinks" : "Full batch · 12 drinks",
        ),
      ),
    ),
    section("Supplies", recipe.supplies(mult)),
    section("Brown sugar syrup", recipe.syrup),
    section("Batch", recipe.batch(mult)),
    section("Method", recipe.steps(mult), true),
    section("Tips", recipe.tips),
    h("section", { class: "section" }, h("h2", null, "Source"), h("p", null, recipe.sourceName, ", published ", recipe.published, ". Saved ", recipe.saved, ".")),
    h("a", { class: "source-link", href: recipe.sourceUrl, target: "_blank", rel: "noopener noreferrer" }, recipe.sourceUrl.replace(/^https?:\/\//, "")),
    h("button", { class: "primary", type: "button", onclick: () => addRecipeToList(recipe) }, "Add ingredients to list"),
  );
}

function customView(recipe: CustomRecipe & { kind: "custom"; subtitle: string }): HTMLElement {
  return h(
    "article",
    { class: "stack" },
    h("div", { class: "meta" }, recipe.subtitle || "Your recipe"),
    recipe.ingredients.length ? section("You’ll need", recipe.ingredients) : null,
    recipe.steps.length ? section("Method", recipe.steps, true) : null,
    recipe.tips.length ? section("Tips", recipe.tips) : null,
    recipe.source ? h("section", { class: "section" }, h("h2", null, "Source"), h("p", { class: "source-link" }, recipe.source)) : null,
    h("button", { class: "primary", type: "button", onclick: () => addCustomToList(recipe) }, "Add ingredients to list"),
    h("button", { class: "ghost", type: "button", onclick: () => openEditor(recipe.id) }, "Edit recipe"),
    state.confirmDelete
      ? h(
          "div",
          { class: "stack" },
          h("p", { class: "error" }, "Delete this recipe from this phone?"),
          h(
            "div",
            { class: "row-2" },
            h("button", { class: "ghost", type: "button", onclick: () => { state.confirmDelete = false; render(); } }, "Keep it"),
            h("button", { class: "danger", type: "button", onclick: deleteCurrent }, "Delete"),
          ),
        )
      : h("button", { class: "danger", type: "button", onclick: () => { state.confirmDelete = true; render(); } }, "Delete recipe"),
  );
}

function section(heading: string, lines: string[], numbered = false): HTMLElement {
  const list = numbered
    ? h("ol", null, ...lines.map((line) => h("li", null, line)))
    : h("ul", null, ...lines.map((line) => h("li", null, line)));
  return h("section", { class: "section" }, h("h2", null, heading), list);
}

function barView(): HTMLElement {
  const have = state.doc.bar.filter((item) => item.have).length;
  return h(
    "div",
    { class: "stack" },
    h("p", { class: "count", "aria-live": "polite" }, `${have} of ${state.doc.bar.length}`),
    h("p", { class: "note" }, "Check off the bottles and syrups you already have on hand. When you add a recipe to the shopping list, those items are skipped."),
    ...state.doc.bar.map((item) =>
      h(
        "button",
        { class: `check${item.have ? " is-on" : ""}`, type: "button", onclick: () => toggleBar(item.id) },
        h("span", { class: "box", "aria-hidden": "true" }, item.have ? "✓" : ""),
        h("span", { class: "label" }, item.name),
      ),
    ),
    h(
      "div",
      { class: "add-row" },
      h("input", {
        id: "bar-name",
        placeholder: "Add a bottle or syrup",
        "aria-label": "New bar item",
        value: state.customName,
        oninput: (event: Event) => {
          state.customName = (event.target as HTMLInputElement).value;
        },
        onkeydown: (event: Event) => {
          const key = (event as KeyboardEvent).key;
          if (key === "Enter") addBarItem();
        },
      }),
      h("button", { class: "primary", type: "button", onclick: addBarItem }, "Add to bar"),
    ),
  );
}

function listView(): HTMLElement {
  const items = state.doc.list;
  const remaining = items.filter((item) => !item.checked).length;
  const checkedCount = items.filter((item) => item.checked).length;
  return h(
    "div",
    { class: "stack" },
    h("p", { class: "count", "aria-live": "polite" }, remaining === 1 ? "1 left" : `${remaining} left`),
    h("p", { class: "note" }, "Open a recipe and tap Add ingredients to list, or add your own item below."),
    items.length
      ? items.map((item) =>
          h(
            "button",
            { class: `check${item.checked ? " is-on" : ""}`, type: "button", onclick: () => toggleList(item.id) },
            h("span", { class: "box", "aria-hidden": "true" }, item.checked ? "✓" : ""),
            h("span", { class: "grow" }, h("span", { class: "label" }, item.label), item.note ? h("div", { class: "note" }, item.note) : null),
          ),
        )
      : h("div", { class: "empty" }, h("h2", null, "Nothing to buy yet"), h("p", null, "Add ingredients from a recipe, or type an item below.")),
    h(
      "div",
      { class: "add-row" },
      h("input", {
        id: "list-name",
        placeholder: "Add an item",
        "aria-label": "Custom shopping item",
        value: state.customName,
        oninput: (event: Event) => {
          state.customName = (event.target as HTMLInputElement).value;
        },
        onkeydown: (event: Event) => {
          const key = (event as KeyboardEvent).key;
          if (key === "Enter") addListItem();
        },
      }),
      h("button", { class: "primary", type: "button", onclick: addListItem }, "Add item"),
    ),
    h(
      "div",
      { class: "row-2" },
      h("button", { class: "ghost", type: "button", onclick: () => void copyList() }, "Copy list"),
      h("button", { class: "ghost", type: "button", disabled: checkedCount ? null : true, onclick: clearChecked }, "Clear checked"),
    ),
  );
}

function suggestView(): HTMLElement {
  const loading = state.suggestStatus === "loading";
  const have = state.doc.bar.filter((item) => item.have).map((item) => item.name);
  const result = state.suggestResult;
  return h(
    "div",
    { class: `stack${loading ? " busy" : ""}` },
    h(
      "p",
      { class: "note" },
      "List the bottles and ingredients you have. Grok will match a drink from your recipe list, or invent one in your style if nothing fits.",
    ),
    h(
      "label",
      { class: "field" },
      h("span", null, "What’s on the bar"),
      h("textarea", {
        id: "suggest-input",
        value: state.suggestInput,
        placeholder: "Bourbon, maple syrup, Angostura, orange peel…",
        oninput: (event: Event) => {
          state.suggestInput = (event.target as HTMLTextAreaElement).value;
        },
      }),
    ),
    have.length
      ? h("button", { class: "ghost", type: "button", onclick: fillFromBar }, "Use what’s in my bar")
      : h("p", { class: "hint" }, "Tip: check off bottles on the Bar tab, then you can fill this list from there."),
    h(
      "button",
      { class: "primary", type: "button", onclick: () => void askGrok(), disabled: loading ? "" : null },
      loading ? "Asking Grok…" : "Ask Grok",
    ),
    state.suggestStatus === "error" && state.suggestError ? h("p", { class: "error" }, state.suggestError) : null,
    result ? suggestResultView(result) : null,
  );
}

function suggestResultView(result: SuggestResult): HTMLElement {
  const kind = result.match === "library" ? "From your list" : "Invented for you";
  const actions: (HTMLElement | null)[] = [];
  if (result.match === "library" && result.recipeId) {
    actions.push(
      h("button", { class: "primary", type: "button", onclick: () => go({ name: "recipe", id: result.recipeId as string }) }, "Open this recipe"),
    );
  }
  if (result.match === "invented") {
    actions.push(h("button", { class: "primary", type: "button", onclick: saveSuggestion }, "Save to my recipes"));
  }
  return h(
    "section",
    { class: "suggest-card" },
    h("span", { class: "pill" }, kind),
    h("h2", null, result.title),
    result.baseSpirit || result.style || result.yieldText
      ? h("div", { class: "meta" }, [result.baseSpirit, result.style, result.yieldText].filter(Boolean).join(" · "))
      : null,
    result.reason ? h("p", null, result.reason) : null,
    result.missing.length ? section("You’ll still need", result.missing) : null,
    result.ingredients.length ? section("Ingredients", result.ingredients) : null,
    result.steps.length ? section("Method", result.steps, true) : null,
    result.tips.length ? section("Tips", result.tips) : null,
    ...actions,
  );
}

function fillFromBar() {
  const names = state.doc.bar.filter((item) => item.have).map((item) => item.name);
  if (!names.length) {
    showToast("Check off bottles on the Bar tab first");
    return;
  }
  state.suggestInput = names.join("\n");
  render();
}

async function askGrok() {
  const ingredients = state.suggestInput.trim();
  if (!ingredients) {
    state.suggestStatus = "error";
    state.suggestError = "List a few bottles or ingredients first.";
    render();
    return;
  }
  state.suggestStatus = "loading";
  state.suggestError = "";
  state.suggestResult = null;
  render();
  try {
    const res = await fetch("/api/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ingredients,
        recipes: catalogForSuggest(state.doc.custom),
      }),
    });
    const data = (await res.json().catch(() => null)) as (SuggestResult & { error?: string }) | null;
    if (!res.ok || !data || !data.title) {
      state.suggestStatus = "error";
      state.suggestError = data?.error || "Grok couldn’t answer just now. Try again in a moment.";
      render();
      return;
    }
    state.suggestResult = {
      match: data.match === "library" ? "library" : "invented",
      recipeId: data.recipeId || null,
      title: data.title,
      reason: data.reason || "",
      missing: Array.isArray(data.missing) ? data.missing : [],
      baseSpirit: data.baseSpirit || "",
      style: data.style || "",
      yieldText: data.yieldText || "1 drink",
      ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
      steps: Array.isArray(data.steps) ? data.steps : [],
      tips: Array.isArray(data.tips) ? data.tips : [],
    };
    state.suggestStatus = "ready";
    render();
  } catch {
    state.suggestStatus = "error";
    state.suggestError = "Couldn’t reach Grok. Check your connection and try again.";
    render();
  }
}

function saveSuggestion() {
  const result = state.suggestResult;
  if (!result) return;
  state.editor = {
    id: null,
    title: result.title,
    baseSpirit: result.baseSpirit,
    style: result.style || "Stirred",
    yieldText: result.yieldText || "1 drink",
    timeText: "",
    ingredients: result.ingredients.join("\n"),
    steps: result.steps.join("\n"),
    tips: result.tips.join("\n"),
    source: "Invented by Grok in Jeff’s style",
    error: "",
  };
  go({ name: "edit", id: null });
}

function editView(): HTMLElement {

  const editor = state.editor;
  if (!editor) return h("div", null);
  return h(
    "div",
    { class: "stack" },
    editor.error ? h("p", { class: "error" }, editor.error) : null,
    field("Title", "title", editor.title, (value) => (editor.title = value)),
    field("Base spirit", "spirit", editor.baseSpirit, (value) => (editor.baseSpirit = value), "Bourbon, gin, tequila…"),
    field("Style", "style", editor.style, (value) => (editor.style = value), "Batched, stirred, shaken…"),
    field("Yield", "yield", editor.yieldText, (value) => (editor.yieldText = value), "About 12 drinks"),
    field("Time", "time", editor.timeText, (value) => (editor.timeText = value), "30 min"),
    area("Ingredients", "ingredients", editor.ingredients, (value) => (editor.ingredients = value), "One ingredient per line"),
    area("Steps", "steps", editor.steps, (value) => (editor.steps = value), "One step per line"),
    area("Tips", "tips", editor.tips, (value) => (editor.tips = value), "Optional, one tip per line"),
    field("Source", "source", editor.source, (value) => (editor.source = value), "Optional link or note"),
    h("button", { class: "primary", type: "button", onclick: saveEditor }, "Save recipe"),
  );
}

function field(label: string, id: string, value: string, set: (value: string) => void, placeholder = ""): HTMLElement {
  return h(
    "label",
    { class: "field" },
    h("span", null, label),
    h("input", {
      id,
      value,
      placeholder,
      oninput: (event: Event) => {
        set((event.target as HTMLInputElement).value);
      },
    }),
  );
}

function area(label: string, id: string, value: string, set: (value: string) => void, placeholder = ""): HTMLElement {
  return h(
    "label",
    { class: "field" },
    h("span", null, label),
    h("textarea", {
      id,
      value,
      placeholder,
      oninput: (event: Event) => {
        set((event.target as HTMLTextAreaElement).value);
      },
    }),
  );
}

function settingsView(): HTMLElement {
  return h(
    "div",
    { class: "stack" },
    h(
      "section",
      { class: "card", style: "padding:14px" },
      h("h2", null, "On this phone"),
      h("p", { class: "note" }, "Your bar checklist, shopping list, and any recipes you add stay on this phone. The two old fashioneds from The G&M Kitchen ship with the app."),
    ),
    h(
      "section",
      { class: "stack" },
      h("button", { class: "ghost", type: "button", onclick: () => void exportBackup() }, "Download backup"),
      h("label", { class: "ghost", style: "display:grid;place-items:center;cursor:pointer" }, "Restore backup", h("input", {
        type: "file",
        accept: "application/json,.json",
        "aria-label": "Restore backup file",
        style: "display:none",
        onchange: (event: Event) => void importBackup(event),
      })),
    ),
  );
}

function toggleBar(id: string) {
  const item = state.doc.bar.find((row) => row.id === id);
  if (!item) return;
  item.have = !item.have;
  persist();
  render();
}

function addBarItem() {
  const name = state.customName.trim();
  if (!name) return;
  state.doc.bar.push({ id: uid("bar-"), key: uid("k-"), name, have: false, custom: true });
  state.customName = "";
  persist();
  render();
}

function toggleList(id: string) {
  const item = state.doc.list.find((row) => row.id === id);
  if (!item) return;
  item.checked = !item.checked;
  persist();
  render();
}

function addListItem() {
  const name = state.customName.trim();
  if (!name) return;
  state.doc.list.push({ id: uid("list-"), key: uid("k-"), label: name, checked: false });
  state.customName = "";
  persist();
  render();
}

function onHand(key: string): boolean {
  return state.doc.bar.some((item) => item.key === key && item.have);
}

function addRecipeToList(recipe: BuiltInRecipe) {
  const items = isBatchRecipe(recipe) ? recipe.shop(batchMultiplier(state.batch)) : recipe.shop;
  let added = 0;
  let skippedHave = 0;
  let skippedList = 0;
  for (const item of items) {
    if (onHand(item.key)) {
      skippedHave += 1;
      continue;
    }
    if (state.doc.list.some((row) => row.key === item.key && !row.checked)) {
      skippedList += 1;
      continue;
    }
    state.doc.list.push({ id: uid("list-"), key: item.key, label: item.label, note: recipe.title, checked: false });
    added += 1;
  }
  persist();
  const bits = [`Added ${added} ${added === 1 ? "item" : "items"}`];
  if (skippedHave) bits.push(`${skippedHave} already in your bar`);
  if (skippedList) bits.push(`${skippedList} already on the list`);
  showToast(bits.join(". "));
  go({ name: "list" });
}

function addCustomToList(recipe: CustomRecipe) {
  if (!recipe.ingredients.length) {
    showToast("This recipe has no ingredients to add");
    return;
  }
  let added = 0;
  for (const line of recipe.ingredients) {
    const label = line.trim();
    if (!label) continue;
    if (state.doc.list.some((row) => row.label.toLowerCase() === label.toLowerCase() && !row.checked)) continue;
    state.doc.list.push({ id: uid("list-"), key: uid("k-"), label, note: recipe.title, checked: false });
    added += 1;
  }
  persist();
  showToast(`Added ${added} ${added === 1 ? "item" : "items"}`);
  go({ name: "list" });
}

function clearChecked() {
  state.doc.list = state.doc.list.filter((item) => !item.checked);
  persist();
  render();
}

async function copyList() {
  const lines = state.doc.list.filter((item) => !item.checked).map((item) => (item.note ? `${item.label} (${item.note})` : item.label));
  const text = ["Cocktail shopping list", "", ...lines].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    showToast("List copied");
  } catch {
    showToast("Couldn’t copy the list");
  }
}

function lines(value: string): string[] {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function openEditor(id: string | null) {
  state.confirmDelete = false;
  if (!id) {
    state.editor = {
      id: null,
      title: "",
      baseSpirit: "",
      style: "Batched",
      yieldText: "",
      timeText: "",
      ingredients: "",
      steps: "",
      tips: "",
      source: "",
      error: "",
    };
    go({ name: "edit", id: null });
    return;
  }
  const recipe = state.doc.custom.find((item) => item.id === id);
  if (!recipe) return;
  state.editor = {
    id,
    title: recipe.title,
    baseSpirit: recipe.baseSpirit,
    style: recipe.style,
    yieldText: recipe.yieldText,
    timeText: recipe.timeText,
    ingredients: recipe.ingredients.join("\n"),
    steps: recipe.steps.join("\n"),
    tips: recipe.tips.join("\n"),
    source: recipe.source,
    error: "",
  };
  go({ name: "edit", id });
}

function saveEditor() {
  const editor = state.editor;
  if (!editor) return;
  const title = editor.title.trim();
  if (!title) {
    editor.error = "Give the recipe a title.";
    render();
    return;
  }
  const payload: CustomRecipe = {
    id: editor.id || uid("c-"),
    title,
    baseSpirit: editor.baseSpirit.trim(),
    style: editor.style.trim() || "Batched",
    yieldText: editor.yieldText.trim(),
    timeText: editor.timeText.trim(),
    ingredients: lines(editor.ingredients),
    steps: lines(editor.steps),
    tips: lines(editor.tips),
    source: editor.source.trim(),
    created: new Date().toISOString().slice(0, 10),
  };
  if (editor.id) {
    const existing = state.doc.custom.find((item) => item.id === editor.id);
    if (existing) payload.created = existing.created;
    state.doc.custom = state.doc.custom.map((item) => (item.id === editor.id ? payload : item));
  } else {
    state.doc.custom.push(payload);
  }
  persist();
  state.editor = null;
  go({ name: "recipe", id: payload.id });
}

function deleteCurrent() {
  const screen = state.screen;
  if (screen.name !== "recipe") return;
  state.doc.custom = state.doc.custom.filter((item) => item.id !== screen.id);
  state.confirmDelete = false;
  persist();
  go({ name: "recipes" });
}

async function exportBackup() {
  const blob = new Blob([JSON.stringify(state.doc, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "jeffs-cocktails-backup.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Backup downloaded");
}

async function importBackup(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text()) as Doc;
    if (parsed?.version !== 1 || !Array.isArray(parsed.bar) || !Array.isArray(parsed.list) || !Array.isArray(parsed.custom)) {
      showToast("That file isn’t a Cocktails backup");
      return;
    }
    state.doc = parsed;
    persist();
    render();
    showToast("Backup restored");
  } catch {
    showToast("Couldn’t read that file");
  }
}

function showToast(message: string) {
  state.toast = message;
  render();
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    state.toast = "";
    render();
  }, 2400);
}

function go(screen: Screen) {
  state.screen = screen;
  if (screen.name !== "recipe" && screen.name !== "edit") state.confirmDelete = false;
  if (screen.name !== "bar" && screen.name !== "list") state.customName = "";
  if (screen.name === "recipe") state.batch = "full";
  const hash = hashFor(screen);
  settingHash = true;
  if (location.hash !== hash) location.hash = hash;
  settingHash = false;
  render();
}

function back() {
  const screen = state.screen;
  if (screen.name === "edit" && screen.id) {
    go({ name: "recipe", id: screen.id });
    return;
  }
  go({ name: "recipes" });
}

function hashFor(screen: Screen): string {
  if (screen.name === "recipe") return `#/recipe/${screen.id}`;
  if (screen.name === "bar") return "#/bar";
  if (screen.name === "list") return "#/list";
  if (screen.name === "settings") return "#/settings";
  if (screen.name === "suggest") return "#/suggest";
  if (screen.name === "edit") return screen.id ? `#/edit/${screen.id}` : "#/new";
  return "#/recipes";
}

function screenFromHash(): Screen {
  const hash = location.hash.replace(/^#/, "") || "/recipes";
  if (hash === "/bar") return { name: "bar" };
  if (hash === "/list") return { name: "list" };
  if (hash === "/settings") return { name: "settings" };
  if (hash === "/suggest") return { name: "suggest" };
  if (hash === "/new") return { name: "edit", id: null };
  const recipe = hash.match(/^\/recipe\/([^/]+)$/);
  if (recipe) return { name: "recipe", id: decodeURIComponent(recipe[1]) };
  const edit = hash.match(/^\/edit\/([^/]+)$/);
  if (edit) return { name: "edit", id: decodeURIComponent(edit[1]) };
  return { name: "recipes" };
}

export async function start() {
  const screen = screenFromHash();
  state.screen = screen;
  if (screen.name === "edit") openEditor(screen.id);
  else render();
  window.addEventListener("hashchange", () => {
    if (settingHash) return;
    const next = screenFromHash();
    if (next.name === "edit") openEditor(next.id);
    else {
      state.screen = next;
      state.confirmDelete = false;
      render();
    }
  });
  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }
}
