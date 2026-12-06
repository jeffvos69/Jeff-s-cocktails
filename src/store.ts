export type BarItem = { id: string; key: string; name: string; have: boolean; custom?: boolean };
export type ListItem = { id: string; key: string; label: string; note?: string; checked: boolean };
export type CustomRecipe = {
  id: string;
  title: string;
  baseSpirit: string;
  style: string;
  yieldText: string;
  timeText: string;
  ingredients: string[];
  steps: string[];
  tips: string[];
  source: string;
  created: string;
};

export type Doc = {
  version: 1;
  bar: BarItem[];
  list: ListItem[];
  custom: CustomRecipe[];
};

const KEY = "jeffs.cocktails.v1";

export const DEFAULT_BAR: BarItem[] = [
  { id: "bar-bourbon", key: "bourbon", name: "Bourbon (Old Forester 1870 or 1910)", have: false },
  { id: "bar-banana-liqueur", key: "banana-liqueur", name: "Banana liqueur (Giffard or Drillaud)", have: false },
  { id: "bar-brown-sugar", key: "brown-sugar", name: "Brown sugar", have: false },
  { id: "bar-luxardo", key: "luxardo-syrup", name: "Luxardo cherries (for the syrup)", have: false },
  { id: "bar-angostura", key: "angostura", name: "Angostura aromatic bitters", have: false },
  { id: "bar-chocolate", key: "chocolate-bitters", name: "Chocolate bitters", have: false },
  { id: "bar-walnut", key: "black-walnut-bitters", name: "Black walnut bitters", have: false },
  { id: "bar-bottle", key: "bottle-32oz", name: "32 oz freezer-safe bottle", have: false },
  { id: "bar-funnel", key: "funnel", name: "Funnel", have: false },
  { id: "bar-rye", key: "rye", name: "Rye whiskey", have: false },
  { id: "bar-rum", key: "rum", name: "Jamaican / pot-still rum (Smith & Cross)", have: false },
  { id: "bar-aperol", key: "aperol", name: "Aperol", have: false },
  { id: "bar-prosecco", key: "prosecco", name: "Prosecco", have: false },
  { id: "bar-amaro-nonino", key: "amaro-nonino", name: "Amaro Nonino", have: false },
  { id: "bar-benedictine", key: "benedictine", name: "Bénédictine", have: false },
  { id: "bar-carpano", key: "carpano-antica", name: "Carpano Antica Formula", have: false },
  { id: "bar-maple", key: "maple-syrup", name: "Maple syrup", have: false },
  { id: "bar-banana-bread-syrup", key: "banana-bread-syrup", name: "Portland Syrups Banana Bread syrup", have: false },
  { id: "bar-cinnamon-syrup", key: "cinnamon-syrup", name: "Cinnamon syrup", have: false },
  { id: "bar-creme-de-banane", key: "creme-de-banane", name: "Tempus Fugit Crème de Banane", have: false },
  { id: "bar-falernum", key: "falernum", name: "Golden falernum", have: false },
  { id: "bar-peach-bitters", key: "peach-bitters", name: "Peach bitters", have: false },
  { id: "bar-orange-bitters", key: "orange-bitters", name: "Orange bitters", have: false },
  { id: "bar-brown-butter", key: "brown-butter-fat-wash", name: "Fee Brothers Brown Butter Fat Wash", have: false },
  { id: "bar-simple-syrup", key: "simple-syrup", name: "Simple syrup", have: false },
];

function emptyDoc(): Doc {
  return { version: 1, bar: DEFAULT_BAR.map((item) => ({ ...item })), list: [], custom: [] };
}

export function loadDoc(): Doc {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyDoc();
    const parsed = JSON.parse(raw) as Doc;
    if (parsed?.version !== 1 || !Array.isArray(parsed.bar) || !Array.isArray(parsed.list) || !Array.isArray(parsed.custom)) {
      return emptyDoc();
    }
    return mergeBarDefaults(parsed);
  } catch {
    return emptyDoc();
  }
}

function mergeBarDefaults(doc: Doc): Doc {
  const have = new Map(doc.bar.map((item) => [item.id, item]));
  const bar = DEFAULT_BAR.map((item) => have.get(item.id) ?? { ...item });
  for (const item of doc.bar) {
    if (!DEFAULT_BAR.some((row) => row.id === item.id)) bar.push(item);
  }
  return { version: 1, bar, list: doc.list, custom: doc.custom };
}

export function saveDoc(doc: Doc): void {
  localStorage.setItem(KEY, JSON.stringify(doc));
}

export function uid(prefix: string): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return prefix + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
