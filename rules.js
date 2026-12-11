/* Public presentation rules for ArpiMC Zone. */
(() => {
  'use strict';
  const PRIMARY_SITE = 'https://arpimc.zone.id/';
  const REPOSITORY_URL = /https?:\/\/(?:www\.)?github\.com\/ppr942731-ship-it\/arpimc(?:\.git)?(?:[^\s<]*)?/gi;
  const REPOSITORY_HOST = /^(?:www\.)?github\.com$/i;
  const REPOSITORY_PATH = /^\/ppr942731-ship-it\/arpimc(?:\.git)?(?:\/|$)/i;

  const cleanText = value => String(value || '').replace(REPOSITORY_URL, PRIMARY_SITE);
  const cleanElement = element => {
    if (!(element instanceof Element)) return;
    for (const attribute of ['href', 'content', 'title', 'aria-label']) {
      if (element.hasAttribute(attribute)) element.setAttribute(attribute, cleanText(element.getAttribute(attribute)));
    }
    if (element.matches('a[href]')) {
      try {
        const url = new URL(element.href, location.href);
        if (REPOSITORY_HOST.test(url.hostname) && REPOSITORY_PATH.test(url.pathname)) {
          element.href = PRIMARY_SITE;
          element.rel = 'nofollow noopener';
          element.dataset.publicRule = 'repository-link-hidden';
        }
      } catch (_) {}
    }
  };
  const cleanTree = root => {
    if (root.nodeType === Node.ELEMENT_NODE) cleanElement(root);
    if (!root.querySelectorAll) return;
    root.querySelectorAll('[href],[content],[title],[aria-label]').forEach(cleanElement);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { const next = cleanText(node.nodeValue); if (next !== node.nodeValue) node.nodeValue = next; });
  };
  const start = () => {
    cleanTree(document.documentElement);
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(cleanTree))).observe(document.documentElement, {childList: true, subtree: true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true}); else start();
})();
