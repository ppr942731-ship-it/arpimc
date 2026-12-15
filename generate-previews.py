#!/usr/bin/env python3
"""Generate stable social-preview pages keyed by category + JSON ID."""
import hashlib
import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote, urljoin

ROOT = Path(__file__).resolve().parent
SITE = 'https://arpimc.zone.id'
SHARE = ROOT / 'share'
MANIFEST = SHARE / '.generated-pages.json'
FALLBACK_IMAGE = 'https://arpihost.lovable.app/f/swmdg9pc.png'
CLOUDFLARE_BEACON = "<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\":\"d2823010cfef49e9b6b122f5ff9ea46a\"}'></script><!-- End Cloudflare Web Analytics -->"


class MetadataParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.title = ''
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag.lower() == 'title':
            self.in_title = True
        if tag.lower() != 'meta':
            return
        key = (attrs.get('property') or attrs.get('name') or '').lower()
        content = attrs.get('content')
        if key and content:
            self.meta[key] = content.strip()

    def handle_endtag(self, tag):
        if tag.lower() == 'title':
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def source_metadata(url, fallback_title, fallback_desc, fallback_image):
    """Use the original website's OG metadata for game/tool share previews."""
    result = {'title': fallback_title, 'description': fallback_desc, 'image': fallback_image}
    try:
        request = Request(url, headers={'User-Agent': 'ArpiMC-PreviewBot/1.0'})
        with urlopen(request, timeout=6) as response:
            parser = MetadataParser()
            parser.feed(response.read(512 * 1024).decode('utf-8', errors='replace'))
        result['title'] = parser.meta.get('og:title') or parser.title.strip() or fallback_title
        result['description'] = parser.meta.get('og:description') or parser.meta.get('description') or fallback_desc
        source_image = parser.meta.get('og:image')
        result['image'] = urljoin(url, source_image) if source_image else fallback_image
    except Exception:
        pass
    return result


def item_slug(item, kind):
    value = item.get('tag') if kind == 'skin' else item.get('nama')
    value = str(value or item.get('slug') or f'{kind}-{item.get("id")}').strip()
    value = re.sub(r'^SKIN\s*', '', value, flags=re.I)
    value = re.sub(r'\s*\|\s*', '-', value)
    value = re.sub(r'[^a-zA-Z0-9]+', '-', value).strip('-').lower()
    return value or f'{kind}-{item.get("id")}'


def detail_url(item, kind):
    slug = item_slug(item, kind)
    return f'{SITE}/{kind}?{quote(slug)}-id={quote(str(item["id"]))}'


def legacy_paths(item, kind):
    """Return old slug directories kept as compatibility aliases."""
    ident = str(item['id'])
    base = item_slug(item, kind)
    candidates = [f'{base}-{ident}', base]
    if kind == 'skin':
        candidates.insert(0, f'skin-{base}-{ident}')
    if kind == 'addon' and base == 'mutants':
        candidates.insert(0, 'mutans-1')
    return dict.fromkeys(candidates)


def render(item, kind):
    title = (item.get('tag') if kind == 'skin' else item.get('nama')) or 'Konten ArpiMC Zone'
    desc = item.get('deskripsi') or f'Lihat {title} di ArpiMC Zone.'
    image = item.get('gambar') or item.get('image') or FALLBACK_IMAGE
    external = kind in ('game', 'tools') and str(item.get('link') or '').strip()
    if external:
        source = source_metadata(external, title, desc, image)
        title, desc, image = source['title'], source['description'], source['image']
    # Keep navigation inside ArpiMC Zone; external is used only as metadata source.
    target = detail_url(item, kind)
    canonical = f'{SITE}/share/{kind}/{quote(str(item["id"]))}/index.html'
    t, d = html.escape(str(title)), html.escape(str(desc))
    img = html.escape(str(image), quote=True)
    dest = html.escape(target, quote=True)
    can = html.escape(canonical, quote=True)
    return f'''<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} | ArpiMC Zone</title><meta name="description" content="{d}"><link rel="canonical" href="{can}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ArpiMC Zone"><meta property="og:title" content="{t} | ArpiMC Zone"><meta property="og:description" content="{d}"><meta property="og:image" content="{img}"><meta property="og:image:secure_url" content="{img}"><meta property="og:image:alt" content="{t}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="{can}"><link rel="image_src" href="{img}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{t} | ArpiMC Zone"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:src" content="{img}">
<meta http-equiv="refresh" content="8;url={dest}">{CLOUDFLARE_BEACON}
<style>*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;background:#f0f7ff;color:#172033;font-family:system-ui,sans-serif;display:grid;place-items:center;padding:22px}}main{{width:min(520px,100%);background:white;border:1px solid #dbeafe;border-radius:20px;overflow:hidden;box-shadow:0 12px 40px #1e40af18}}img{{display:block;width:100%;max-height:420px;object-fit:contain;background:#eaf2ff}}section{{padding:20px}}h1{{font-size:22px;margin:0 0 9px}}p{{color:#64748b;line-height:1.6;margin:0 0 18px}}a{{display:inline-flex;background:#06f;color:white;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:11px}}small{{display:block;color:#94a3b8;margin-top:14px}}</style></head>
<body><main><img src="{img}" alt="{t}"><section><h1>{t}</h1><p>{d}</p><a href="{dest}">Buka di ArpiMC Zone</a><small>{'Anda akan diarahkan ke halaman Game/Tools ArpiMC Zone.' if external else 'Anda akan diarahkan otomatis dalam beberapa detik.'}</small></section></main></body></html>'''


def load_items(filename, kind):
    data = json.loads((ROOT / filename).read_text(encoding='utf-8'))
    if not isinstance(data, list):
        raise ValueError(f'{filename} harus berisi array JSON')
    found, ids = [], set()
    for item in data:
        if not isinstance(item, dict) or item.get('id') is None:
            raise ValueError(f'Item tanpa ID valid ditemukan di {filename}')
        ident = str(item['id']).strip()
        if not ident:
            raise ValueError(f'ID kosong ditemukan di {filename}')
        if ident in ids:
            raise ValueError(f'ID duplikat {ident} ditemukan di {filename}; proses dihentikan agar file tidak tertimpa')
        ids.add(ident)
        typ = str(item.get('jenis', item.get('tipe', item.get('kategori', 'game')))).lower()
        is_tool = typ in ('tools', 'tool', 'alat')
        if kind == 'game' and is_tool:
            continue
        if kind == 'tools' and not is_tool:
            continue
        found.append(item)
    return found


def write_sitemap(items_by_kind):
    """Write a public URL + image sitemap for Google and other crawlers."""
    routes = ['', 'skin', 'addon', 'game', 'tools', 'info', 'sejarah', 'sejarah/arsip', 'sejarah/mc-skin-galeri', 'sejarah/cikal-bakal-arpimc-zone.html', 'cikal-bakal-arpimc-zone.html', 'artikel/f/cara-pasang-koleksi-arpimc', 'h/artikel', 'h/artikel/naungan', 'h/artikel/cabang-naungan', 'h/artikel/sejarah-arpimc-zone', 'h/artikel/tema-coslo', 'h/artikel/pengembangan-koleksi-skin', 'h/artikel/pengembangan-koleksi-addon', 'h/artikel/pengembangan-game-dan-tools', 'h/artikel/pengembangan-info', 'h/artikel/pengembangan-artikel-dan-tampilan', 'h/artikel/kenapa-artikel-dibuat']
    entries = []
    for route in routes:
        loc = f'{SITE}/{route}' if route else f'{SITE}/'
        entries.append(f'  <url><loc>{html.escape(loc)}</loc></url>')
    for kind, items in items_by_kind.items():
        for item in items:
            ident = quote(str(item['id']))
            loc = f'{SITE}/share/{kind}/{ident}/index.html'
            title = item.get('tag') if kind == 'skin' else item.get('nama')
            title = str(title or f'{kind.title()} {item["id"]}').strip()
            image = str(item.get('gambar') or item.get('image') or '').strip()
            image_xml = ''
            if image:
                image_xml = f'<image:image><image:loc>{html.escape(image)}</image:loc><image:title>{html.escape(title)}</image:title></image:image>'
            entries.append(f'  <url><loc>{html.escape(loc)}</loc>{image_xml}</url>')
    content = '<?xml version="1.0" encoding="UTF-8"?>\n'
    content += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    content += '\n'.join(entries)
    content += '\n</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(content, encoding='utf-8')
    (ROOT / 'robots.txt').write_text(
        'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /panel-owner\n\n'
        'User-agent: Googlebot\nAllow: /\nDisallow: /api/\nDisallow: /panel-owner\n\n'
        'User-agent: Googlebot-Image\nAllow: /\nDisallow: /api/\nDisallow: /panel-owner\n'
        f'Sitemap: {SITE}/sitemap.xml\n',
        encoding='utf-8',
    )


def main():
    old = []
    if MANIFEST.exists():
        try:
            old = json.loads(MANIFEST.read_text(encoding='utf-8'))
        except (json.JSONDecodeError, OSError):
            raise RuntimeError('Manifest preview rusak. Tidak menghapus file apa pun; periksa share/.generated-pages.json.')
    if not isinstance(old, list):
        raise RuntimeError('Format manifest preview tidak valid; proses dihentikan demi keamanan.')

    desired = {}
    sitemap_items = {}
    for kind, filename in [('skin', 'skins.json'), ('addon', 'addons.json'), ('game', 'games.json'), ('tools', 'games.json')]:
        loaded_items = load_items(filename, kind)
        sitemap_items[kind] = loaded_items
        for item in loaded_items:
            rel = (Path('share') / kind / str(item['id']) / 'index.html').as_posix()
            if rel in desired:
                raise ValueError(f'Preview duplikat: {rel}')
            content = render(item, kind)
            desired[rel] = content
            for alias in legacy_paths(item, kind):
                alias_rel = (Path('share') / kind / alias / 'index.html').as_posix()
                if alias_rel != rel and alias_rel not in desired:
                    desired[alias_rel] = content

    created = updated = unchanged = 0
    for rel, content in desired.items():
        out = ROOT / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        if out.exists() and out.read_text(encoding='utf-8') == content:
            unchanged += 1
            continue
        was_existing = out.exists()
        out.write_text(content, encoding='utf-8')
        if was_existing: updated += 1
        else: created += 1

    # Delete only files explicitly recorded by the previous generator manifest.
    removed = 0
    for rel in old:
        if not isinstance(rel, str):
            continue
        p = (ROOT / rel).resolve()
        if SHARE.resolve() not in p.parents or p.name != 'index.html':
            continue
        if rel not in desired and p.is_file():
            p.unlink(); removed += 1
            parent = p.parent
            while parent != SHARE and SHARE in parent.parents:
                try: parent.rmdir()
                except OSError: break
                parent = parent.parent

    paths = sorted(desired)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(paths, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    write_sitemap(sitemap_items)
    print(f'Preview selesai: {created} dibuat, {updated} diperbarui, {unchanged} tidak berubah, {removed} dihapus.')


if __name__ == '__main__':
    main()
