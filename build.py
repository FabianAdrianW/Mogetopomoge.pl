"""Buduje stronę: index.html (strona główna) i realizacje/index.html (wszystkie case'y).
Źródła: src/head.html, src/body.html, src/realizacje.html, src/_svg.html, src/_nav.html, src/_footer.html, src/projekty.py.
Style: style.css, skrypt: site.js (wspólne dla obu stron)."""
from pathlib import Path
from html import escape
import re, sys

root = Path(__file__).parent
src = root / "src"
sys.path.insert(0, str(src))
from projekty import P, STATUS, LIVE, PREVIEW  # noqa: E402

rd = lambda n: (src / n).read_text(encoding="utf-8")
ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-arrow"/></svg>'
EXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-ext"/></svg>'
BY = {p["key"]: p for p in P}


def status(p):
    return f'<span class="st{" on" if p["status"] == LIVE else ""}">{STATUS[p["status"]]}</span>'


def meta(p):
    return f'<div class="meta"><span>{p["kind"]} · {p["place"]}</span>{status(p)}</div>'


def ext_links(p, ev_prefix):
    out = []
    for label, url in p["links"]:
        txt = f"Zobacz {label}" if p["status"] == LIVE else (f"Podgląd: {label}" if len(p["links"]) > 1 else "Podgląd roboczy")
        out.append(f'<a class="tl ext" href="{url}" target="_blank" rel="noopener" data-umami-event="{ev_prefix}-{p["key"]}">{txt}{EXT}</a>')
    return "".join(out)


def img(k, alt, sizes, cls="", eager=False):
    c = f' class="{cls}"' if cls else ""
    return (f'<img{c} src="/img/{k}.webp" srcset="/img/{k}.webp 1440w, /img/{k}@2x.webp 2880w" sizes="{sizes}" '
            f'alt="{escape(alt)}" width="1440" height="900"{"" if eager else " loading=\"lazy\""} decoding="async">')


def duo(cls=""):
    a, b = BY["amflowers"], "malgorzata"
    return (f'<div class="duo {cls}" style="--pos:50%">'
            + img("amflowers", a["alt"], "(min-width:981px) 70vw, 100vw")
            + img(b, "Kwiaciarnia Małgorzata: jasna strona z pastelowym bukietem i przyciskiem przejścia do AM Flowers", "(min-width:981px) 70vw, 100vw", "duo-b") +
            '<span class="duo-tag l">Kwiaciarnia Małgorzata</span><span class="duo-tag r">AM Flowers</span>'
            '<span class="duo-line" aria-hidden="true"><span class="duo-knob"><svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span></span>'
            '<input class="duo-range" type="range" min="0" max="100" value="50" aria-label="Przesuń, żeby przejść od Kwiaciarni Małgorzata do AM Flowers"></div>')


# ---------- strona główna: 5 realizacji ----------
def home_card(p, i):
    url = f'/realizacje/#{p["slug"]}'
    lay = p["home"]
    if p.get("duo"):
        media = f'<div class="pj-media rv-clip">{duo()}</div>'
    else:
        swap = img(p["key"], "", "(min-width:981px) 55vw, 100vw", "swap-b") if p.get("swap") else ""
        first = p.get("swap") or p["key"]
        reveal = {"l": "rv-l", "r": "rv-r"}.get(lay, "rv-clip")
        media = (f'<a class="pj-media {reveal}{" swap" if swap else ""}" href="{url}" data-umami-event="case-{p["key"]}" aria-label="Case: {escape(p["name"])}">'
                 + img(first, p["alt"], "(min-width:981px) 60vw, 100vw") + swap +
                 f'<span class="cur" aria-hidden="true">Zobacz case {ARROW}</span></a>')
    acts = f'<div class="acts"><a class="tl" href="{url}">Cały case{ARROW}</a>{ext_links(p, "podglad")}</div>'
    side = f'<p class="pj-side rv" style="--d:2">{p["side"]}</p>' if p.get("side") else ""
    return (f'<article class="pj {lay}">{media}'
            f'<div class="pj-txt rv" style="--d:1">{meta(p)}<h3>{escape(p["name"])}</h3><p>{p["teaser"]}</p>{acts}</div>{side}</article>')


home = [p for p in P if p.get("home")]
projekty_html = "\n".join(home_card(p, i) for i, p in enumerate(home))


# ---------- podstrona: indeks + case'y ----------
def idx_row(p):
    img = "/img/eyelingo-phone.webp" if p.get("ey") else f'/img/{p["key"]}.webp'
    return (f'<li><a href="#{p["slug"]}" data-img="{img}"><b>{escape(p["name"])}</b>'
            f'<span>{p["kind"]} · {p["place"]}</span><span>{STATUS[p["status"]]}</span>{ARROW}</a></li>')


def case(p, i):
    flip = " flip" if i % 2 else ""
    if p.get("duo"):
        cover = duo("case-cover")
    elif p.get("ey"):
        cover = ('<div class="case-cover"><div class="ey-cover"><div><img class="ey-logo" src="/img/eyelingo-logo.webp" alt="Eyelingo, see the progress" width="900" height="209" loading="lazy">'
                 '<p>Nauka języków w tle Twojej pracy. 14 języków, od A1 do C2.</p></div>'
                 '<div class="phone"><img src="/img/eyelingo-phone.webp" alt="Fiszka w aplikacji Eyelingo: querer, chcieć" width="828" height="1280" loading="lazy"></div></div></div>')
    else:
        cover = '<div class="case-cover">' + img(p["key"], p["alt"], "100vw") + '</div>'
    decs = "".join(f'<li><svg aria-hidden="true"><use href="#i-check"/></svg><div><b>{escape(t)}</b><span>{x}</span></div></li>' for t, x in p["dec"])
    kv = "".join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in p["kv"])
    if p.get("ey"):
        win = f'<aside class="case-win rv"><dl class="kv">{kv}</dl></aside>'
        kvblk = ""
    else:
        wins = []
        keys = [("amflowers", "AM Flowers"), ("malgorzata", "Kwiaciarnia Małgorzata")] if p.get("duo") else [(p["key"], p["short"])]
        for k, label in keys:
            wins.append(f'<div class="win"><div class="win-bar"><span>{escape(label)}</span><i>przewiń</i></div>'
                        f'<div class="win-view" tabindex="0" role="region" aria-label="Cała strona {escape(label)}, przewijana w okienku">'
                        f'<img src="/img/{k}-cala.webp" alt="Cała strona {escape(label)}, od nagłówka do stopki" width="1200" loading="lazy" decoding="async"></div></div>')
        cap = ("Każde okienko przewija się osobno." if len(wins) > 1 else "Zrzut całej strony. Przewiń w okienku.")
        win = f'<aside class="case-win rv">{"".join(wins[:1])}<p class="win-cap">{cap}</p></aside>'
        if len(wins) > 1:
            win = f'<aside class="case-win rv" style="display:grid;gap:16px">{"".join(wins)}<p class="win-cap">{cap}</p></aside>'
        kvblk = f'<dl class="kv rv">{kv}</dl>'
    acts = ext_links(p, "podglad-case") or '<span class="tl muted">Podgląd po publikacji</span>'
    return f'''
<section class="case{flip}" id="{p["slug"]}" aria-labelledby="h-{p["slug"]}">
  <div class="case-top">
    {meta(p)}
    <h2 class="rv" id="h-{p["slug"]}">{escape(p["name"])}</h2>
    <div class="acts">{acts}</div>
  </div>
  <div class="rv-clip">{cover}</div>
  <div class="case-body">
    <div class="case-txt">
      <div class="blk rv"><h3>Punkt wyjścia</h3><p>{p["start"]}</p></div>
      <div class="blk rv"><h3>Co zrobiłem</h3><p>{p["did"]}</p></div>
      <div class="blk rv"><h3>Decyzje, które robią różnicę</h3><ul class="dec">{decs}</ul></div>
      {kvblk}
    </div>
    {win}
  </div>
</section>'''


def nav(home_page):
    h = "" if home_page else "/"
    t = rd("_nav.html").replace("{H}", h)
    t = t.replace("{REAL}", "#realizacje" if home_page else "/realizacje/").replace("{CUR}", "" if home_page else ' aria-current="page"')
    return t


def page(head, body, home_page):
    body = body.replace("<!--SVG-->", rd("_svg.html")).replace("<!--NAV-->", nav(home_page))
    body = body.replace("<!--FOOTER-->", rd("_footer.html").replace("{H}", "" if home_page else "/"))
    return ('<!doctype html>\n<html lang="pl">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            + head + "\n</head>\n<body>\n" + body + "\n</body>\n</html>\n")


head = rd("head.html")
body = rd("body.html").replace("<!--PROJEKTY-->", projekty_html).replace("<!--LICZBA-->", str(len(P)))
(root / "index.html").write_text(page(head, body, True), encoding="utf-8")

# head podstrony: inne title/description/canonical/OG, bez danych strukturalnych strony głównej
rhead = re.sub(r'<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
T = "Realizacje: strony i aplikacje dla firm z okolic Wrocławia | Mogę, to pomogę."
D = "Kwiaciarnie, restauracje, studio tatuażu, weterynarz, ubezpieczenia. Każdy projekt opisany od pomysłu do gotowej strony, z podglądem całej strony."
rhead = re.sub(r"<title>.*?</title>", f"<title>{T}</title>", rhead)
rhead = re.sub(r'(<meta name="description" content=")[^"]*', r"\g<1>" + D, rhead)
rhead = rhead.replace('href="https://mogetopomoge.pl/"', 'href="https://mogetopomoge.pl/realizacje/"').replace('content="https://mogetopomoge.pl/"', 'content="https://mogetopomoge.pl/realizacje/"')
rhead = re.sub(r'(<meta property="og:title" content=")[^"]*', r"\g<1>Realizacje · Mogę, to pomogę.", rhead)
rhead = re.sub(r'(<meta name="twitter:title" content=")[^"]*', r"\g<1>Realizacje · Mogę, to pomogę.", rhead)
rhead = re.sub(r'(<meta property="og:description" content=")[^"]*', r"\g<1>" + D, rhead)
rbody = rd("realizacje.html").replace("<!--INDEKS-->", "\n".join(idx_row(p) for p in P))
rbody = rbody.replace("<!--CASES-->", "\n".join(case(p, i) for i, p in enumerate(P))).replace("<!--LICZBA-->", str(len(P)))
(root / "realizacje").mkdir(exist_ok=True)
(root / "realizacje" / "index.html").write_text(page(rhead, rbody, False), encoding="utf-8")
print("index.html i realizacje/index.html gotowe")
