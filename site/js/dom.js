// Small helpers for building the page. Text always goes in as text, never as HTML.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (name in node && name !== "list") node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

export function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

export const say = ([bold, rest]) => el("p", {}, el("strong", {}, bold), ` ${rest}`);
// The time machine speaks here: what is on the spot today, and what happened after the investigator’s time.
export const machine = (text) => text && el("p", { className: "machine" }, el("strong", {}, "Your time machine:"), ` ${text}`);
export const button = (text, onclick, quiet) => el("button", { type: "button", className: quiet ? "button quiet" : "button", onclick }, text);
