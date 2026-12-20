(() => {
  const q = selector => document.querySelector(selector);
  const COSLO_KEY = 'arpimc-coslo-settings';
  const COSLO_DB = 'arpimc-coslo-media';
  const COSLO_STORE = 'background';
  const THEME_KEY = 'arpimc-theme';
  const CHRISTMAS_TIME_ZONE = 'Asia/Jakarta';
  let cosloDbPromise = null;
  let cosloObjectUrl = '';
  let cosloApplyVersion = 0;

  window.updateLiquidNavPill = function updateLiquidNavPill() {
    const nav = q('.bottom-nav');
    const pill = nav?.querySelector('.liquid-nav-pill');
    if (!nav || !pill) return;
    const active = nav.querySelector('.nav-item.active');
    if (!active) return;
    pill.style.left = '6px';
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translate3d(${Math.max(0, active.offsetLeft - 6)}px,0,0)`;
  };

  let liquidNavSwipe = { active: false, moved: false, startX: 0, index: 0 };
  let liquidNavSuppressClickUntil = 0;
  function liquidNavIndexAt(x) {
    const nav = q('.bottom-nav');
    if (!nav) return -1;
    const items = [...nav.querySelectorAll('.nav-item')];
    const rect = nav.getBoundingClientRect();
    if (!items.length || x < rect.left || x > rect.right) return -1;
    return Math.max(0, Math.min(items.length - 1, Math.floor((x - rect.left) / (rect.width / items.length))));
  }
  function setLiquidNavPreview(index) {
    const nav = q('.bottom-nav');
    const items = [...(nav?.querySelectorAll('.nav-item') || [])];
    if (!items[index]) return;
    items.forEach((item, i) => item.classList.toggle('active', i === index));
    window.updateLiquidNavPill();
  }
  window.setupLiquidNavGesture = function setupLiquidNavGesture() {
    const nav = q('.bottom-nav');
    if (!nav || nav.dataset.liquidGesture === '1') return;
    nav.dataset.liquidGesture = '1';
    const isLiquid = () => document.documentElement.dataset.theme === 'liquid';
    const blockLiquidNative = event => { if (isLiquid()) { event.preventDefault(); event.stopPropagation(); } };
    document.addEventListener('contextmenu', blockLiquidNative, true);
    nav.addEventListener('dragstart', blockLiquidNative, true);
    nav.addEventListener('selectstart', blockLiquidNative, true);
    nav.addEventListener('touchstart', event => {
      if (!isLiquid()) return;
      const touch = event.touches[0];
      if (!touch) return;
      event.preventDefault();
      const index = liquidNavIndexAt(touch.clientX);
      liquidNavSwipe = { active: true, moved: false, startX: touch.clientX, index: index < 0 ? 0 : index };
    }, { passive: false });
    nav.addEventListener('touchmove', event => {
      if (!liquidNavSwipe.active || !isLiquid()) return;
      const touch = event.touches[0];
      if (!touch) return;
      event.preventDefault();
      if (Math.abs(touch.clientX - liquidNavSwipe.startX) > 8) liquidNavSwipe.moved = true;
      const index = liquidNavIndexAt(touch.clientX);
      if (!liquidNavSwipe.moved || index < 0 || index === liquidNavSwipe.index) return;
      liquidNavSwipe.index = index;
      setLiquidNavPreview(index);
    }, { passive: false });
    nav.addEventListener('touchend', event => {
      if (!liquidNavSwipe.active) return;
      event.preventDefault();
      const swipe = liquidNavSwipe;
      liquidNavSwipe = { active: false, moved: false, startX: 0, index: swipe.index };
      const item = document.querySelectorAll('.bottom-nav .nav-item')[swipe.index];
      if (!item || typeof window.navigate !== 'function') return;
      liquidNavSuppressClickUntil = Date.now() + 500;
      window.navigate(item.dataset.href);
    }, { passive: false });
    nav.addEventListener('touchcancel', () => {
      liquidNavSwipe = { active: false, moved: false, startX: 0, index: 0 };
      window.updateLiquidNavPill();
    }, { passive: true });
    window.addEventListener('resize', window.updateLiquidNavPill);
    window.updateLiquidNavPill();
  };
  window.isLiquidNavClickSuppressed = () => Date.now() < liquidNavSuppressClickUntil;

  function readCoslo() {
    try { return JSON.parse(localStorage.getItem(COSLO_KEY) || '{}'); } catch { return {}; }
  }
  function openCosloDb() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('IndexedDB tidak tersedia'));
    if (cosloDbPromise) return cosloDbPromise;
    cosloDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(COSLO_DB, 1);
      request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(COSLO_STORE)) request.result.createObjectStore(COSLO_STORE); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB gagal dibuka'));
    });
    return cosloDbPromise;
  }
  function readCosloMedia() { return openCosloDb().then(db => new Promise((resolve, reject) => { const request = db.transaction(COSLO_STORE, 'readonly').objectStore(COSLO_STORE).get('background'); request.onsuccess = () => resolve(request.result || null); request.onerror = () => reject(request.error || new Error('Media Coslo gagal dibaca')); })); }
  function saveCosloMedia(blob, type) { return openCosloDb().then(db => new Promise((resolve, reject) => { const request = db.transaction(COSLO_STORE, 'readwrite').objectStore(COSLO_STORE).put({ blob, type }, 'background'); request.onsuccess = resolve; request.onerror = () => reject(request.error || new Error('Media Coslo gagal disimpan')); })); }
  function clearCosloMedia() { return openCosloDb().then(db => new Promise((resolve, reject) => { const request = db.transaction(COSLO_STORE, 'readwrite').objectStore(COSLO_STORE).delete('background'); request.onsuccess = resolve; request.onerror = () => reject(request.error || new Error('Media Coslo gagal dihapus')); })); }
  async function migrateLegacyCoslo() {
    const saved = readCoslo();
    if (!saved.mediaUrl || !saved.mediaType) return null;
    try {
      const blob = await (await fetch(saved.mediaUrl)).blob();
      await saveCosloMedia(blob, saved.mediaType);
      const clean = { ...saved };
      delete clean.mediaUrl; delete clean.mediaType;
      localStorage.setItem(COSLO_KEY, JSON.stringify(clean));
      return { blob, type: saved.mediaType };
    } catch { return null; }
  }
  window.applyCoslo = async function applyCoslo() {
    const version = ++cosloApplyVersion;
    const saved = readCoslo();
    const root = document.documentElement;
    root.style.setProperty('--coslo-accent', saved.accent || '#00b894');
    root.style.setProperty('--coslo-surface', saved.surface || '#101820');
    root.style.setProperty('--coslo-text', saved.contrast === false ? '#d7e2e8' : '#ffffff');
    const accent = q('#cosloAccent'); const surface = q('#cosloSurface'); const contrast = q('#cosloContrast'); const controls = q('#cosloControls');
    if (accent) accent.value = saved.accent || '#00b894';
    if (surface) surface.value = saved.surface || '#101820';
    if (contrast) contrast.checked = saved.contrast !== false;
    controls?.classList.toggle('hidden', root.dataset.theme !== 'coslo');
    if (cosloObjectUrl) { URL.revokeObjectURL(cosloObjectUrl); cosloObjectUrl = ''; }
    root.style.setProperty('--coslo-media', 'none');
    const video = q('#cosloVideo');
    video?.pause(); video?.removeAttribute('src'); video?.load(); video?.classList.remove('active');
    let media = null;
    try { media = await readCosloMedia(); if (!media) media = await migrateLegacyCoslo(); } catch {}
    if (version !== cosloApplyVersion || !media?.blob) return;
    cosloObjectUrl = URL.createObjectURL(media.blob);
    if (media.type === 'video' && video) { video.src = cosloObjectUrl; video.classList.add('active'); if (root.dataset.theme === 'coslo') video.play().catch(() => {}); }
    else root.style.setProperty('--coslo-media', `url("${cosloObjectUrl}")`);
  };
  function saveCoslo(patch) { try { localStorage.setItem(COSLO_KEY, JSON.stringify({ ...readCoslo(), ...patch })); void window.applyCoslo(); } catch { window.toast?.('Pengaturan Coslo tidak bisa disimpan di perangkat ini.'); } }

  const manualThemes = new Set(['default', 'neobrutal', 'dark', 'nori', 'coslo', 'liquid', 'christmas', 'minecraft']);
  function getManualTheme() {
    let saved = localStorage.getItem(THEME_KEY) || 'default';
    if (saved === 'ios') { saved = 'default'; localStorage.setItem(THEME_KEY, saved); }
    if (!manualThemes.has(saved)) { localStorage.setItem(THEME_KEY, 'default'); return 'default'; }
    return saved;
  }
  function isChristmasDate(date = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: CHRISTMAS_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date);
      const month = Number(parts.find(part => part.type === 'month')?.value);
      const day = Number(parts.find(part => part.type === 'day')?.value);
      return month === 12 && day === 25;
    } catch { return date.getMonth() === 11 && date.getDate() === 25; }
  }
  function themeForCurrentDate() { return isChristmasDate() ? 'christmas' : getManualTheme(); }
  function applyThemeForCurrentDate() { document.documentElement.dataset.theme = themeForCurrentDate(); }
  function millisecondsUntilJakartaMidnight() {
    const now = Date.now();
    const jakartaNow = new Date(now + 7 * 60 * 60 * 1000);
    const nextMidnightUtc = Date.UTC(jakartaNow.getUTCFullYear(), jakartaNow.getUTCMonth(), jakartaNow.getUTCDate() + 1) - 7 * 60 * 60 * 1000;
    return Math.max(1000, nextMidnightUtc - now + 1000);
  }
  function scheduleSeasonalThemeRefresh() {
    window.setTimeout(() => {
      applyThemeForCurrentDate();
      void window.applyCoslo();
      scheduleSeasonalThemeRefresh();
    }, millisecondsUntilJakartaMidnight());
  }
  applyThemeForCurrentDate();
  scheduleSeasonalThemeRefresh();

  document.addEventListener('DOMContentLoaded', () => {
    window.setupLiquidNavGesture();
    q('#themeOpen')?.addEventListener('click', () => { q('#themePanel')?.classList.remove('hidden'); void window.applyCoslo(); });
    q('#themeClose')?.addEventListener('click', () => q('#themePanel')?.classList.add('hidden'));
    q('#themePanel')?.addEventListener('click', event => { if (event.target.id === 'themePanel') event.currentTarget.classList.add('hidden'); });
    document.querySelectorAll('.theme-choice').forEach(button => button.addEventListener('click', () => { const theme = button.dataset.theme; if (!manualThemes.has(theme)) return; document.documentElement.dataset.theme = theme; localStorage.setItem(THEME_KEY, theme); void window.applyCoslo(); q('#themePanel')?.classList.add('hidden'); }));
    q('#cosloAccent')?.addEventListener('input', event => saveCoslo({ accent: event.target.value }));
    q('#cosloSurface')?.addEventListener('input', event => saveCoslo({ surface: event.target.value }));
    q('#cosloContrast')?.addEventListener('change', event => saveCoslo({ contrast: event.target.checked }));
    q('#cosloReset')?.addEventListener('click', async () => { localStorage.removeItem(COSLO_KEY); try { await clearCosloMedia(); } catch {} void window.applyCoslo(); window.toast?.('Pengaturan Coslo direset.'); });
    q('#cosloMedia')?.addEventListener('change', async event => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 50 * 1024 * 1024) { event.target.value = ''; window.toast?.('Media Coslo maksimal 50 MB.'); return; } try { await saveCosloMedia(file, file.type.startsWith('video/') ? 'video' : 'image'); const saved = readCoslo(); delete saved.mediaUrl; delete saved.mediaType; localStorage.setItem(COSLO_KEY, JSON.stringify(saved)); void window.applyCoslo(); window.toast?.('Media Coslo tersimpan di perangkat ini.'); } catch { window.toast?.('Media Coslo gagal disimpan di perangkat ini.'); } });
    void window.applyCoslo();
  });
})();
