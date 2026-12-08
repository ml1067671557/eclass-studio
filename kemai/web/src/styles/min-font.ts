const MIN_FONT_PX = 10;

function normalizeTinyText(root: ParentNode = document.body) {
  const nodes = root instanceof Element ? [root, ...root.querySelectorAll('*')] : [...root.querySelectorAll('*')];
  for (const el of nodes) {
    if (!(el instanceof HTMLElement)) continue;
    if (el.dataset.minFont === '1') continue;
    const size = Number.parseFloat(getComputedStyle(el).fontSize);
    if (Number.isFinite(size) && size > 0 && size < MIN_FONT_PX) {
      el.style.fontSize = MIN_FONT_PX + 'px';
      el.dataset.minFont = '1';
    }
  }
}

function scheduleNormalize() {
  requestAnimationFrame(() => normalizeTinyText());
}

export function installMinFontGuard() {
  if (typeof window === 'undefined') return;
  scheduleNormalize();
  new MutationObserver(scheduleNormalize).observe(document.body, { childList: true, subtree: true, characterData: true });
}