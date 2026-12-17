/**
 * Size a one-line wordmark so it spans its parent exactly. Measured, not guessed with vw.
 * maxSize (px), if given, caps the size so tall windows don't get a wordmark taller than the design.
 */
export function fitText(el: HTMLElement, maxSize?: () => number) {
  const parent = el.parentElement!;
  const PROBE = 100;
  const fit = () => {
    el.style.fontSize = `${PROBE}px`;
    const cs = getComputedStyle(parent);
    const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = el.offsetWidth;
    if (natural > 0) el.style.fontSize = `${Math.min((PROBE * available) / natural, maxSize?.() ?? Infinity)}px`;
  };
  fit();
  document.fonts?.ready.then(fit); // re-fit once Anton loads; its widths differ from the fallback
  addEventListener('resize', fit); // width and height both matter once maxSize caps it
  return () => removeEventListener('resize', fit);
}
