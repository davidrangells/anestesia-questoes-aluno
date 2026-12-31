/**
 * Limpeza do HTML das questões antes de ir para a tela do aluno.
 * Usada no simulado, na questão do dia e no caderno de erros, para as três exibirem igual.
 *
 * Cor é semântica, por classe, nunca por style: <span class="destaque"> e <span class="alerta">.
 * As cores de cada tema ficam em globals.css (.comentario-rico).
 */
const ALLOWED_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "sub", "sup", "span",
  "ul", "ol", "li", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "code", "pre", "a",
  "table", "thead", "tbody", "tr", "th", "td",
]);

const TONES = ["destaque", "alerta"];

function isSafeHref(value: string) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(value.trim());
}

function sanitizeRichDocument(doc: Document) {
  doc
    .querySelectorAll("script,style,iframe,object,embed,link,meta")
    .forEach((node) => node.remove());

  Array.from(doc.body.querySelectorAll("*")).forEach((el) => {
    const tag = el.tagName.toLowerCase();

    if (!ALLOWED_TAGS.has(tag)) {
      el.replaceWith(...Array.from(el.childNodes));
      return;
    }

    const tone = tag === "span" ? TONES.find((name) => el.classList.contains(name)) : undefined;
    const href = tag === "a" ? el.getAttribute("href") : null;

    Array.from(el.attributes).forEach((attr) => el.removeAttribute(attr.name));

    if (tone) el.setAttribute("class", tone);
    if (href && isSafeHref(href)) {
      el.setAttribute("href", href);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });

  // A tabela rola dentro da própria caixa em tela estreita, sem empurrar a página.
  doc.body.querySelectorAll("table").forEach((table) => {
    const box = doc.createElement("div");
    box.className = "tabela-rolavel";
    table.replaceWith(box);
    box.appendChild(table);
  });
}

function escapeHtml(raw: string) {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sanitizeRichText(raw: string): string {
  const input = String(raw || "");
  if (!input) return "";
  if (typeof window === "undefined") return escapeHtml(input).replaceAll("\n", "<br />");

  const doc = new window.DOMParser().parseFromString(input, "text/html");
  sanitizeRichDocument(doc);
  return doc.body.innerHTML;
}

/** Igual a sanitizeRichText, mas preserva as quebras de linha de texto sem HTML. */
export function toRichHtml(raw: string): string {
  if (!raw.trim()) return "";
  return sanitizeRichText(/<[a-z][\s\S]*>/i.test(raw) ? raw : raw.replace(/\n/g, "<br>"));
}
