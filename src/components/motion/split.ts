/**
 * Tiny text splitter.
 * SplitText is a Club GreenSock plugin, so this does the same job with plain
 * DOM: wrap every character (display headings) or every word (running text) in
 * an inline-block span that GSAP can stagger.
 *
 * The element keeps a visually hidden copy of its sentence for screen readers
 * and hides the animated spans from them, so nobody hears a stream of letters.
 */

export type SplitResult = {
  nodes: HTMLElement[];
  restore: () => void;
};

/**
 * Replaces the element's text with `[visually hidden copy][aria-hidden spans]`,
 * so assistive tech reads the sentence once, whole, while the sighted reader
 * sees the letters arrive.
 */
function prepare(el: HTMLElement, text: string, split: "chars" | "words") {
  el.textContent = "";
  el.dataset.moSplit = split;

  const screenReaderCopy = document.createElement("span");
  screenReaderCopy.className = "mo-sr";
  screenReaderCopy.textContent = text;
  el.appendChild(screenReaderCopy);

  const visual = document.createElement("span");
  visual.className = "mo-visual";
  visual.setAttribute("aria-hidden", "true");
  el.appendChild(visual);

  return visual;
}

export function splitChars(el: HTMLElement): SplitResult {
  if (el.dataset.moSplit === "chars") {
    return { nodes: Array.from(el.querySelectorAll<HTMLElement>(".mo-char")), restore: () => {} };
  }

  const text = el.textContent ?? "";
  const visual = prepare(el, text, "chars");
  const nodes: HTMLElement[] = [];
  const fragment = document.createDocumentFragment();

  // Keep each word in its own inline-block wrapper so line breaks only happen
  // between words, never in the middle of a headline word on narrow screens.
  const parts = text.split(/(\s+)/);
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      fragment.appendChild(document.createTextNode(part));
      continue;
    }
    const word = document.createElement("span");
    word.className = "mo-word";
    for (const character of Array.from(part)) {
      const span = document.createElement("span");
      span.className = "mo-char";
      span.textContent = character;
      word.appendChild(span);
      nodes.push(span);
    }
    fragment.appendChild(word);
  }

  visual.appendChild(fragment);

  return {
    nodes,
    restore: () => {
      el.textContent = text;
      delete el.dataset.moSplit;
    },
  };
}

export function splitWords(el: HTMLElement): SplitResult {
  if (el.dataset.moSplit === "words") {
    return { nodes: Array.from(el.querySelectorAll<HTMLElement>(".mo-word")), restore: () => {} };
  }

  // Only split elements that hold plain text — markup (links, italics) is left
  // alone and simply animated as a block.
  if (el.children.length > 0) return { nodes: [el], restore: () => {} };

  const text = el.textContent ?? "";
  const visual = prepare(el, text, "words");
  const nodes: HTMLElement[] = [];
  const fragment = document.createDocumentFragment();

  const parts = text.split(/(\s+)/);
  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      fragment.appendChild(document.createTextNode(part));
      continue;
    }
    const span = document.createElement("span");
    span.className = "mo-word";
    span.textContent = part;
    fragment.appendChild(span);
    nodes.push(span);
  }

  visual.appendChild(fragment);

  return {
    nodes,
    restore: () => {
      el.textContent = text;
      delete el.dataset.moSplit;
    },
  };
}
