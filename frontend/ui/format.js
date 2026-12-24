/* Shared pure formatting and DOM helpers for viewer & lobby UI modules. */

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

export const fmt = (value) =>
  value === null || value === undefined ? '—' : numberFormat.format(value);

export function time(loop) {
  const seconds = Math.floor(((loop || 0) * 5) / 112);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export const pretty = (name) =>
  String(name)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-zA-Z])([0-9])/g, '$1 $2')
    .replace(/\b(\w+)(?:\s+\1)+\b/gi, '$1');

export const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[\s_-]+/g, '');

export function setText(node, value) {
  if (node && node.textContent !== value) {
    node.textContent = value;
  }
}

export function createEl(doc) {
  return (tag, className, value) => {
    const element = doc.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (value !== undefined) {
      element.textContent = value;
    }
    return element;
  };
}
