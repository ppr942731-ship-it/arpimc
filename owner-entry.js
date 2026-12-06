(() => {
  const logo = document.querySelector('.brand');
  if (!logo) return;
  window.__arpimcOwnerEntryActive = true;
  let clicks = 0;
  let timer;
  logo.addEventListener('click', event => {
    event.preventDefault();
    clicks += 1;
    clearTimeout(timer);
    if (clicks >= 3) {
      clicks = 0;
      const script = document.createElement('script');
      script.src = '/owner-panel.js';
      script.defer = true;
      script.onload = () => window.__arpimcOpenCalculator?.();
      document.head.appendChild(script);
      return;
    }
    timer = setTimeout(() => {
      clicks = 0;
      location.href = '/skin';
    }, 550);
  });
})();
