(() => {
  const themes = ['light', 'dark', 'liquid', 'coslo'];
  const labels = {
    id: { theme: 'Tema', language: 'EN', back: '← Kembali ke ArpiMC Zone', ticker: ['Selamat datang di pusat artikel ArpiMC Zone.', 'Baca panduan, sejarah, perkembangan koleksi, dan informasi website dalam satu tempat.'], read: 'Baca artikel', related: 'Baca juga' },
    en: { theme: 'Theme', language: 'ID', back: '← Back to ArpiMC Zone', ticker: ['Welcome to the ArpiMC Zone article center.', 'Read guides, history, collection development, and website information in one place.'], read: 'Read article', related: 'Read also' }
  };
  document.body.classList.add('article-enhanced');

  const tools = document.createElement('div');
  tools.className = 'article-tools';
  tools.innerHTML = '<a href="/" aria-label="ArpiMC Zone">ArpiMC Zone</a><button type="button" id="articleThemeButton"></button><button type="button" id="articleLanguageButton"></button>';
  const main = document.querySelector('main');
  if (main) main.insertBefore(tools, main.firstChild);

  const ticker = document.createElement('div');
  ticker.className = 'article-ticker';
  ticker.setAttribute('role', 'region');
  ticker.setAttribute('aria-label', 'Artikel ArpiMC Zone');
  ticker.innerHTML = '<span class="article-ticker-label">INFO</span><div class="article-ticker-window"><div class="article-ticker-track"></div></div>';
  if (main) main.insertBefore(ticker, main.children[2] || null);

  let lang = localStorage.getItem('arpimc-article-language') === 'en' ? 'en' : 'id';
  const themeButton = document.querySelector('#articleThemeButton');
  const languageButton = document.querySelector('#articleLanguageButton');
  const track = document.querySelector('.article-ticker-track');

  function render() {
    const copy = labels[lang];
    const activeTheme = window.getArticleTheme?.() || 'light';
    const themeName = { light: 'Light', dark: 'Dark', liquid: 'Liquid', coslo: 'Coslo' }[activeTheme] || 'Light';
    themeButton.textContent = `${copy.theme}: ${themeName}`;
    themeButton.setAttribute('aria-label', 'Ganti tema artikel');
    languageButton.textContent = copy.language;
    languageButton.setAttribute('aria-label', lang === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia');
    document.documentElement.lang = lang;
    track.replaceChildren();
    const group = document.createElement('div');
    group.className = 'article-ticker-group';
    copy.ticker.forEach(text => { const span = document.createElement('span'); span.textContent = text; group.appendChild(span); });
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.append(group, clone);
    track.style.animation = 'article-ticker-scroll 46s linear infinite';
    track.style.animationPlayState = 'running';
    const back = document.querySelector('.back');
    if (back) back.textContent = copy.back;
    document.querySelectorAll('.related-links strong').forEach(el => { el.textContent = copy.related; });
    document.querySelectorAll('.link').forEach(el => { el.textContent = copy.read; });
  }
  themeButton.addEventListener('click', () => {
    const activeTheme = window.getArticleTheme?.() || 'light';
    const next = themes[(themes.indexOf(activeTheme) + 1) % themes.length];
    window.setArticleTheme?.(next);
    render();
  });
  languageButton.addEventListener('click', () => {
    lang = lang === 'id' ? 'en' : 'id';
    localStorage.setItem('arpimc-article-language', lang);
    render();
  });
  render();
})();
