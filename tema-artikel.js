(() => {
  const themes = ['light', 'dark', 'liquid', 'coslo'];
  const key = 'arpimc-article-theme';
  const initial = localStorage.getItem(key);
  const safeInitial = themes.includes(initial) ? initial : 'light';

  window.getArticleTheme = () => document.body?.dataset.articleTheme || safeInitial;
  window.setArticleTheme = theme => {
    const next = themes.includes(theme) ? theme : 'light';
    if (document.body) document.body.dataset.articleTheme = next;
    localStorage.setItem(key, next);
    return next;
  };
  if (document.body) window.setArticleTheme(safeInitial);
})();
