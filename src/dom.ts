type Kid = Node | string | number | null | false | undefined | Kid[];

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> | null,
  ...kids: Kid[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  const deferred: unknown[] = [];
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = String(value);
      else if (key === "value" && (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) {
        node.value = String(value);
      } else if (key === "value" && node instanceof HTMLSelectElement) deferred.push(value);
      else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
      } else if (value === true) node.setAttribute(key, "");
      else node.setAttribute(key, String(value));
    }
  }
  appendKids(node, kids);
  if (node instanceof HTMLSelectElement && deferred.length) node.value = String(deferred[0]);
  return node;
}

function appendKids(node: HTMLElement, kids: Kid[]) {
  for (const kid of kids) {
    if (kid == null || kid === false) continue;
    if (Array.isArray(kid)) appendKids(node, kid);
    else node.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
}
