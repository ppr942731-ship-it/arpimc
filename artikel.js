(() => {
  const key = 'arpimc-article-theme';
  const themes = ['light', 'dark', 'liquid'];
  const labels = {
    id: { theme: 'Tema', language: 'EN', back: '← Kembali ke ArpiMC Zone', ticker: ['Selamat datang di pusat artikel ArpiMC Zone.', 'Baca panduan, sejarah, perkembangan koleksi, dan informasi website dalam satu tempat.'], read: 'Baca artikel', related: 'Baca juga' },
    en: { theme: 'Theme', language: 'ID', back: '← Back to ArpiMC Zone', ticker: ['Welcome to the ArpiMC Zone article center.', 'Read guides, history, collection development, and website information in one place.'], read: 'Read article', related: 'Read also' }
  };
  const saved = localStorage.getItem(key);
  const theme = themes.includes(saved) ? saved : 'light';
  document.body.classList.add('article-enhanced');
  document.body.dataset.articleTheme = theme;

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
    themeButton.textContent = `${copy.theme}: ${document.body.dataset.articleTheme === 'light' ? 'Light' : document.body.dataset.articleTheme === 'dark' ? 'Dark' : 'Liquid'}`;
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
    const back = document.querySelector('.back');
    if (back) back.textContent = copy.back;
    document.querySelectorAll('.related-links strong').forEach(el => { el.textContent = copy.related; });
    document.querySelectorAll('.link').forEach(el => { el.textContent = copy.read; });
  }
  themeButton.addEventListener('click', () => {
    const next = themes[(themes.indexOf(document.body.dataset.articleTheme) + 1) % themes.length];
    document.body.dataset.articleTheme = next;
    localStorage.setItem(key, next);
    render();
  });
  languageButton.addEventListener('click', () => {
    lang = lang === 'id' ? 'en' : 'id';
    localStorage.setItem('arpimc-article-language', lang);
    render();
  });
  render();
})();
