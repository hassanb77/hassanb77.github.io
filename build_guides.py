"""Builds guides/*.html, guides/index.html, sitemap.xml and robots.txt from guides_src/*.html.
Each source file: header lines (slug/lang/title/desc), a line '---', then the article body HTML.
Run:  python build_guides.py   (then commit + push)"""
import html, json, re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent
SITE = 'https://hassanb77.github.io'
PUB = 'ca-pub-4340369336301723'
TODAY = date.today().isoformat()

def load():
    arts = []
    for f in sorted((ROOT / 'guides_src').glob('*.html')):
        head, body = f.read_text(encoding='utf-8').split('\n---\n', 1)
        meta = dict(line.split(': ', 1) for line in head.strip().splitlines())
        meta['body'] = body.strip()
        meta['words'] = len(re.sub(r'<[^>]+>', ' ', body).split())
        arts.append(meta)
    return arts

CSS = """:root{--bg:#e9efeb;--surface:#fbfdfb;--text:#12292a;--muted:#5a6f6d;--accent:#9a6a12;--border:rgba(14,40,40,.1);color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0c1a1c;--surface:#13262a;--text:#e8f0ee;--muted:#93a8a5;--accent:#e2ad4c;--border:rgba(255,255,255,.09);color-scheme:dark}}
body{margin:0;background:var(--bg);color:var(--text);font:17px/1.7 Manrope,"Noto Sans Telugu","Segoe UI",system-ui,sans-serif}
.nav{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--border)}
.nav div{max-width:760px;margin:0 auto;padding:10px 16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;font-weight:700;font-size:15px}
.nav a{color:var(--text);text-decoration:none}.nav a.brand{font-family:"Bricolage Grotesque",sans-serif;font-size:19px;margin-right:auto}.nav a:hover{color:var(--accent)}
main{max-width:760px;margin:0 auto;padding:24px 16px 48px}
h1,h2,h3{font-family:"Bricolage Grotesque","Noto Sans Telugu","Segoe UI",sans-serif;letter-spacing:-.01em;line-height:1.25;text-wrap:balance}
h1{font-size:34px;margin:6px 0 10px}h2{font-size:23px;margin:32px 0 8px}h3{font-size:19px;margin:22px 0 6px}
a{color:var(--accent)}ul,ol{padding-left:22px}li{margin:5px 0}
.crumb{font-size:14px;color:var(--muted)}.crumb a{color:var(--muted)}.lead{color:var(--muted);font-size:15px;margin-bottom:24px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:16px 20px;margin:14px 0}
.card h2,.card h3{margin:0 0 6px;font-size:19px}.card p{margin:0;color:var(--muted);font-size:15px}
.cta{display:inline-block;margin-top:26px;padding:12px 20px;border-radius:12px;background:var(--accent);color:#fff;font-weight:800;text-decoration:none}
.more{margin-top:40px}.more ul{list-style:none;padding:0}.more li{margin:8px 0}
footer{color:var(--muted);font-size:13px;margin-top:40px;border-top:1px solid var(--border);padding-top:16px}footer a{color:var(--muted)}"""

def page(lang, title, desc, url, body, ld):
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/og.png">
<link rel="icon" href="../favicon.ico" sizes="any"><link rel="apple-touch-icon" href="../apple-touch-icon.png">
<meta name="google-adsense-account" content="{PUB}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={PUB}" crossorigin="anonymous"></script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Manrope:wght@400;600;700;800&family=Noto+Sans+Telugu:wght@400;700&display=swap">
<style>
{CSS}
</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<nav class="nav"><div><a class="brand" href="../">♚ Royal Chess</a><a href="../">Play chess</a><a href="../ashta-chamma/">Ashta Chamma</a><a href="./">Guides</a><a href="../about.html">About</a></div></nav>
<main>
{body}
<footer><a href="../about.html">About &amp; contact</a> · <a href="../privacy.html">Privacy policy</a> · <a href="./">All guides</a> · © 2026 Royal Chess</footer>
</main>
</body>
</html>
"""

def build():
    arts = load()
    out = ROOT / 'guides'; out.mkdir(exist_ok=True)
    for a in arts:
        url = f"{SITE}/guides/{a['slug']}.html"
        game = '../ashta-chamma/' if 'ashta' in a['slug'] else '../'
        play = ('అష్టా చమ్మా ఆడండి →' if 'ashta' in a['slug'] else 'ఉచితంగా చెస్ ఆడండి →') if a['lang'] == 'te' else ('Play Ashta Chamma free →' if 'ashta' in a['slug'] else 'Play chess free →')
        mins = max(2, round(a['words'] / (110 if a['lang'] == 'te' else 200)))
        others = [o for o in arts if o['slug'] != a['slug']]
        more = '\n'.join(f'<li><a href="{o["slug"]}.html">{html.escape(o["title"])}</a></li>' for o in others)
        body = f"""<p class="crumb"><a href="../">Home</a> › <a href="./">Guides</a></p>
<article>
<h1>{html.escape(a['title'])}</h1>
<p class="lead">Royal Chess guides · {mins} min read</p>
{a['body']}
<a class="cta" href="{game}">{play}</a>
</article>
<section class="more"><h2>{'మరిన్ని గైడ్‌లు' if a['lang'] == 'te' else 'More guides'}</h2><ul>
{more}
</ul></section>"""
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": a['title'], "description": a['desc'], "inLanguage": a['lang'],
              "mainEntityOfPage": url, "image": f"{SITE}/og.png", "datePublished": "2026-12-09", "dateModified": TODAY,
              "author": {"@type": "Organization", "name": "Royal Chess"}, "publisher": {"@type": "Organization", "name": "Royal Chess", "logo": {"@type": "ImageObject", "url": f"{SITE}/logo.png"}}}
        (out / f"{a['slug']}.html").write_text(page(a['lang'], a['title'] + ' | Royal Chess', a['desc'], url, body, ld), encoding='utf-8')
    # index
    def card(a): return f'<div class="card"><h2><a href="{a["slug"]}.html">{html.escape(a["title"])}</a></h2><p>{html.escape(a["desc"])}</p></div>'
    chess = [a for a in arts if 'ashta' not in a['slug']]; ashta = [a for a in arts if 'ashta' in a['slug']]
    body = f"""<p class="crumb"><a href="../">Home</a> › Guides</p>
<h1>Chess &amp; Ashta Chamma Guides</h1>
<p>Free, easy-to-read guides for beginners and improving players: the rules of chess, openings, tactics, checkmates and endgames, plus the rules, history and strategy of the traditional Indian game Ashta Chamma. Some guides are also available in Telugu (తెలుగు).</p>
<h2>Chess guides</h2>
{''.join(card(a) for a in chess)}
<h2>Ashta Chamma guides</h2>
{''.join(card(a) for a in ashta)}"""
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Chess & Ashta Chamma Guides", "url": f"{SITE}/guides/"}
    (out / 'index.html').write_text(page('en', 'Chess & Ashta Chamma Guides for Beginners | Royal Chess',
        'Free guides: how to play chess, piece values, openings, tactics, checkmate patterns, endgames, teaching kids, and Ashta Chamma rules, history and strategy.',
        f"{SITE}/guides/", body, ld), encoding='utf-8')
    # sitemap + robots
    urls = [('/', '1.0'), ('/ashta-chamma/', '0.9'), ('/guides/', '0.9')] + [(f"/guides/{a['slug']}.html", '0.8') for a in arts] + [('/about.html', '0.5'), ('/privacy.html', '0.3')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
        ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority></url>\n' for u, p in urls) + '</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sm, encoding='utf-8')
    (ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n', encoding='utf-8')
    for a in arts: print(f"{a['words']:5d} words  {a['slug']}")
    print(len(arts), 'guides built')

if __name__ == '__main__':
    build()
