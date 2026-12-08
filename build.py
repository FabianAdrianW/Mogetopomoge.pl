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


# ---------- kafel (wspólny) ----------
def tile_img(p, sizes):
    if p.get("ey"):
        return ('<div class="tile-img ey"><img class="ey-logo" src="/img/eyelingo-logo.webp" alt="Eyelingo" width="900" height="209" loading="lazy">'
                '<div class="ph"><img src="/img/eyelingo-phone.webp" alt="" width="828" height="1280" loading="lazy"></div></div>')
    k = p.get("swap") or p["key"]
    return f'<div class="tile-img">{img(k, p["alt"], sizes)}<span class="tile-panel">{p["tri"][2]}{ARROW}</span></div>'


def tile(p, href, sizes, ev):
    dot = f'<i class="dot-st{" on" if p["status"] == LIVE else ""}" aria-hidden="true"></i>'
    return (f'<a class="tile" href="{href}" data-case="{p["slug"]}" data-umami-event="{ev}-{p["key"]}">{tile_img(p, sizes)}'
            f'<div class="tile-cap"><b>{escape(p["short"])}</b><span>{dot}{p["kind"]} · {p["place"]}</span></div></a>')


home = [p for p in P if p.get("home")]
projekty_html = "\n".join(f'    <li>{tile(p, "/realizacje/#" + p["slug"], "(min-width:981px) 40vw, 80vw", "kafel")}</li>' for p in home)
projekty_html += ('\n    <li><a class="tile more" href="/realizacje/" data-umami-event="kafel-wszystkie"><div class="tile-img"><span>'
                  f'Wszystkie realizacje ({len(P)}){ARROW}</span></div><div class="tile-cap"><b>Zobacz wszystkie</b><span>z opisami</span></div></a></li>')


# ---------- podstrona: siatka + warstwa ----------
def win(k, label, hidden=False):
    return (f'<div class="win-view" id="w-{k}" tabindex="0" role="region" aria-label="Cała strona {escape(label)}, przewijana"{" hidden" if hidden else ""}>'
            f'<img src="/img/{k}-cala.webp" alt="Cała strona {escape(label)}, od nagłówka do stopki" width="1200" loading="lazy" decoding="async"></div>')


def case(p, i):
    if p.get("ey"):
        view = ('<div class="ey-cover"><div><img class="ey-logo" src="/img/eyelingo-logo.webp" alt="Eyelingo, see the progress" width="900" height="209" loading="lazy">'
                '<p>Nauka języków w tle Twojej pracy. 14 języków, od A1 do C2.</p></div>'
                '<div class="phone"><img src="/img/eyelingo-phone.webp" alt="Fiszka w aplikacji Eyelingo: querer, chcieć" width="828" height="1280" loading="lazy"></div></div>')
    else:
        keys = [("amflowers", "AM Flowers"), ("malgorzata", "Kwiaciarnia Małgorzata")] if p.get("duo") else [(p["key"], p["short"])]
        tabs = ""
        if len(keys) > 1:
            tabs = '<div class="tabs" role="tablist">' + "".join(
                f'<button type="button" role="tab" aria-selected="{"true" if j == 0 else "false"}" aria-controls="w-{k}">{escape(l)}</button>' for j, (k, l) in enumerate(keys)) + '</div>'
        bar = escape(keys[0][1]) if len(keys) == 1 else "Cała strona"
        view = tabs + '<div class="win"><span class="hint glass" aria-hidden="true">Przewiń<svg viewBox="0 0 24 24"><use href="#i-arrow"/></svg></span>' + \
            "".join(win(k, l, j > 0) for j, (k, l) in enumerate(keys)) + '</div>'
    labels = ("Wyzwanie", "Rozwiązanie", "Wyróżnik")
    tri = "".join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in zip(labels, p["tri"]))
    kv = "".join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in p["kv"])
    links = ext_links(p, "podglad-case") or '<span class="tl muted">Podgląd po publikacji</span>'
    decs = "".join(f'<li><b>{escape(t)}.</b> {x}</li>' for t, x in p["dec"])
    s = p["slug"]
    return (f'\n<article class="cs-item" id="{s}" data-slug="{s}" data-meta="{escape(p["short"])}" data-bg="/img/{"eyelingo-phone" if p.get("ey") else (p.get("swap") or p["key"])}.webp" hidden aria-labelledby="h-{s}">'
            f'<div class="cs-view">{view}</div>'
            f'<div class="cs-side glass"><div style="display:grid;gap:10px"><div class="meta">{status(p)}</div><h2 id="h-{s}">{escape(p["name"])}</h2></div>'
            f'<dl class="tri">{tri}</dl><div class="cs-links">{links}</div>'
            f'<button class="more-btn" type="button" aria-expanded="false" aria-controls="m-{s}">Czytaj więcej{ARROW}</button>'
            f'<div class="more cs-more" id="m-{s}"><div>'
            f'<div class="blk"><h3>Punkt wyjścia</h3><p>{p["start"]}</p></div>'
            f'<div class="blk"><h3>Co zrobiłem</h3><p>{p["did"]}</p></div>'
            f'<div class="blk"><h3>Decyzje</h3><ul>{decs}</ul></div>'
            f'<dl class="kv">{kv}</dl></div></div></div></article>')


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
rbody = rd("realizacje.html").replace("<!--KAFLE-->", "\n".join(f'    <li class="rv">{tile(p, "#" + p["slug"], "(min-width:1181px) 31vw, (min-width:641px) 47vw, 92vw", "case")}</li>' for p in P))
rbody = rbody.replace("<!--CASES-->", "\n".join(case(p, i) for i, p in enumerate(P))).replace("<!--LICZBA-->", str(len(P)))
(root / "realizacje").mkdir(exist_ok=True)
(root / "realizacje" / "index.html").write_text(page(rhead, rbody, False), encoding="utf-8")
print("index.html i realizacje/index.html gotowe")
