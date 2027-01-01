#!/usr/bin/env python3
"""Baut aus den zweisprachigen Quelldateien in src/ je eine deutsche und eine englische Seite.
   python3 build.py  ->  dist/ (für GitHub Pages, saubere Adressen)  und  preview/ (für die Vorschau, mit .html)"""
import json, os, re, shutil, sys, datetime
from bs4 import BeautifulSoup

BASE = "https://alexandralaurenz.com"          # Hauptadresse (international); .de leitet auf /de/ weiter (DACH)
MAIL = "kontakt@alexandralaurenz.de"
TODAY = datetime.date(2027, 1, 1).isoformat()
HERE = os.path.dirname(os.path.abspath(__file__))

PAGES = ["index", "ueber-mich", "biografien", "sachbuecher", "leseproben", "kontakt", "impressum", "datenschutz", "buchrichtung", "termin", "bestaetigung"]
SLUG = {
 "de": {"index": "", "ueber-mich": "ueber-mich", "biografien": "biografien", "sachbuecher": "sachbuecher",
        "leseproben": "leseproben", "kontakt": "kontakt", "impressum": "impressum", "datenschutz": "datenschutz",
        "buchrichtung": "buchrichtung", "termin": "termin", "bestaetigung": "bestaetigung"},
 "en": {"index": "", "ueber-mich": "about", "biografien": "biographies", "sachbuecher": "nonfiction",
        "leseproben": "writing-samples", "kontakt": "contact", "impressum": "legal-notice", "datenschutz": "privacy",
        "buchrichtung": "find-your-book-direction", "termin": "book-a-call", "bestaetigung": "confirmation"},
}
NOINDEX = {"impressum", "datenschutz", "bestaetigung"}
META = {
 "de": {
  "index": ("Ghostwriterin für Biografien & Sachbücher | Alexandra Laurenz",
            "Biografie oder Sachbuch schreiben lassen: Alexandra Laurenz bringt deine Lebensgeschichte oder dein Fachwissen zu Papier. Kostenloses Kennenlerngespräch."),
  "ueber-mich": ("Über mich – Autorin und Ghostwriterin | Alexandra Laurenz",
            "Alexandra Laurenz ist Autorin und Ghostwriterin für Biografien und Sachbücher. Klar, bildhaft, nahbar – mit Gesprächen in vier Sprachen."),
  "biografien": ("Biografie schreiben lassen | Ghostwriterin Alexandra Laurenz",
            "Lebensgeschichte, Memoiren oder Familiengeschichte als Buch, in deinem Ton geschrieben. Biografien ab 3.000 €. Kostenloses Kennenlerngespräch."),
  "sachbuecher": ("Ghostwriter für Sachbücher & Expertenbücher | Alexandra Laurenz",
            "Dein Fachwissen als Buch: Ghostwriting für Sachbücher, Ratgeber und Expertenbücher, in deinem Ton. Ab 7.000 €. Kostenloses Kennenlerngespräch."),
  "leseproben": ("Leseproben – Biografie & Sachbuch | Alexandra Laurenz",
            "So klingt es, wenn Alexandra Laurenz schreibt: Textauszüge aus einer Lebensgeschichte, einem erzählenden Werk und einem Sachbuch."),
  "kontakt": ("Kontakt – kostenloses Kennenlerngespräch | Alexandra Laurenz",
            "Erzähl mir von deiner Buchidee. Das erste Kennenlerngespräch am Telefon ist kostenlos und unverbindlich."),
  "impressum": ("Impressum | Alexandra Laurenz", "Impressum der Website von Alexandra Laurenz, Autorin und Ghostwriterin."),
  "datenschutz": ("Datenschutzerklärung | Alexandra Laurenz", "Datenschutzerklärung der Website von Alexandra Laurenz."),
  "buchrichtung": ("Welches Buch steckt in dir? Kurzer Fragebogen | Alexandra Laurenz", "Sieben kurze Fragen zeigen dir, in welche Richtung dein Buch gehen kann: Biografie, Ratgeber, Briefe oder etwas ganz anderes."),
  "termin": ("Kostenloses Probegespräch buchen | Alexandra Laurenz", "Such dir einen freien Termin für ein kostenloses Gespräch von 15 Minuten über dein Buch aus. Alle Zeiten in deutscher Zeit."),
  "bestaetigung": ("Bestätigung | Alexandra Laurenz", "Bestätigung von E-Mail-Adresse, Termin oder Abmeldung."),
 },
 "en": {
  "index": ("Biography & Nonfiction Ghostwriter | Alexandra Laurenz",
            "Hire a ghostwriter for your memoir, family history or nonfiction book, written in your own voice. Free introductory call with Alexandra Laurenz."),
  "ueber-mich": ("About – Author and Ghostwriter | Alexandra Laurenz",
            "Alexandra Laurenz is an author and ghostwriter of biographies, memoirs and nonfiction books. Clear, vivid, approachable, and at home in four languages."),
  "biografien": ("Hire a Biography & Memoir Ghostwriter | Alexandra Laurenz",
            "Personal biography writing service: your life story, memoir or family history, written in your voice. From €3,000. Free introductory call."),
  "sachbuecher": ("Nonfiction Book Ghostwriter for Experts | Alexandra Laurenz",
            "Nonfiction ghostwriting for entrepreneurs, executives, coaches and consultants. Your expertise, in your voice. From €7,000. Free introductory call."),
  "leseproben": ("Writing Samples – Memoir & Nonfiction | Alexandra Laurenz",
            "Read how Alexandra Laurenz writes: excerpts from a life story, a narrative work and a nonfiction book, translated from the German original."),
  "kontakt": ("Contact – Free Introductory Call | Alexandra Laurenz",
            "Tell me about your book idea. The first introductory call is free and without obligation."),
  "impressum": ("Legal Notice | Alexandra Laurenz", "Legal notice for the website of Alexandra Laurenz, author and ghostwriter."),
  "datenschutz": ("Privacy Policy | Alexandra Laurenz", "Privacy policy for the website of Alexandra Laurenz."),
  "buchrichtung": ("Find the Direction of Your Book | Alexandra Laurenz", "Seven short questions show you where your book could go: a memoir, a guide, a book of letters or something else entirely."),
  "termin": ("Book a Free Introductory Call | Alexandra Laurenz", "Choose a free time for a 15-minute call about your book with ghostwriter Alexandra Laurenz. All times in Cancún time."),
  "bestaetigung": ("Confirmation | Alexandra Laurenz", "Confirmation of your email address, booking or unsubscription."),
 },
}
CRUMB = {"de": {"index": "Startseite", "ueber-mich": "Über mich", "biografien": "Biografien", "sachbuecher": "Sachbücher",
                "leseproben": "Leseproben", "kontakt": "Kontakt", "impressum": "Impressum", "datenschutz": "Datenschutz",
                "buchrichtung": "Buchrichtung", "termin": "Termin", "bestaetigung": "Bestätigung"},
         "en": {"index": "Home", "ueber-mich": "About", "biografien": "Biographies", "sachbuecher": "Nonfiction",
                "leseproben": "Writing samples", "kontakt": "Contact", "impressum": "Legal notice", "datenschutz": "Privacy",
                "buchrichtung": "Book direction", "termin": "Book a call", "bestaetigung": "Confirmation"}}
ATTR_EN = {"Gebundenes Buch mit Lesebändchen auf einem Holztisch": "Hardcover book with a ribbon marker on a wooden table", "Hände halten ein altes Fotoalbum mit Familienfotos": "Hands holding an old album of family photographs", "Biografien in einem Bücherregal": "Biographies on a bookshelf", "Porträt von Alexandra Laurenz, Schwarz-Weiß": "Alexandra Laurenz, author and ghostwriter, black-and-white portrait",
           "Alexandra Laurenz mit Notizbuch in einem Café-Garten": "Alexandra Laurenz, author and ghostwriter, holding a notebook in a café garden",
           "Fußnavigation": "Footer navigation", "Sprache / Language": "Language", "Angebot": "Services",
           "Zurück": "Previous", "Weiter": "Next", "Weiter / Continue": "Continue", "Zum Seitenanfang": "Back to top", "Text aufklappen": "Show full text",
           "Alter handgeschriebener Brief und Schwarz-Weiß-Fotografien auf einem Holztisch": "An old handwritten letter and black-and-white photographs on a wooden table",
           "Cremefarbenes Buch in einem Bibliotheksregal": "A cream-coloured book on a library shelf"}
ATTR_DE = {"Porträt von Alexandra Laurenz, Schwarz-Weiß": "Alexandra Laurenz, Autorin und Ghostwriterin, Porträt in Schwarz-Weiß",
           "Alexandra Laurenz mit Notizbuch in einem Café-Garten": "Alexandra Laurenz, Autorin und Ghostwriterin, mit Notizbuch in einem Café-Garten",
           "Sprache / Language": "Sprache", "Weiter / Continue": "Weiter"}
SERVICE = {
 "biografien": {"de": ("Ghostwriting für Biografien und Lebensgeschichten", "Biografien, Autobiografien, Memoiren, Familiengeschichten und Unternehmerbiografien, im Gespräch erfragt und als Buch geschrieben."),
                "en": ("Biography and memoir ghostwriting", "Biographies, memoirs, life stories, family histories and entrepreneur biographies, drawn out in conversation and written as a book."), "min": 3000},
 "sachbuecher": {"de": ("Ghostwriting für Sachbücher und Expertenbücher", "Sachbücher, Ratgeber und Expertenbücher für Unternehmer, Führungskräfte, Coaches und Berater."),
                 "en": ("Nonfiction book ghostwriting", "Nonfiction, how-to and thought-leadership books for entrepreneurs, executives, coaches and consultants."), "min": 7000},
}

def public_url(lang, key):
    s = SLUG[lang][key]
    return f"{BASE}/{lang}/{s}"

def rel(lang, key, where, preview):
    """Relativer Link zur Seite key in Sprache lang. where = Sprache des Ordners, in dem die Seite liegt, oder 'root'."""
    s = SLUG[lang][key]
    if preview: s = (s or "index") + ".html"
    if where == "root": return f"{lang}/{s}"
    if where == lang:   return s or "./"
    return f"../{lang}/{s}"

def jsonld(lang, key, faq=None):
    url = public_url(lang, key); title, desc = META[lang][key]
    person = {"@type": "Person", "@id": f"{BASE}/#alexandra-laurenz", "name": "Alexandra Laurenz",
              "jobTitle": "Autorin und Ghostwriterin" if lang == "de" else "Author and ghostwriter",
              "description": META[lang]["ueber-mich"][1], "url": public_url(lang, "ueber-mich"),
              "image": f"{BASE}/img/portrait.jpg", "email": f"mailto:{MAIL}",
              "knowsLanguage": ["de", "ro", "en", "es"],
              "knowsAbout": ["Ghostwriting", "Biografie", "Memoiren", "Familiengeschichte", "Sachbuch"] if lang == "de"
                            else ["Ghostwriting", "Biography", "Memoir", "Family history", "Nonfiction"]}
    site = {"@type": "WebSite", "@id": f"{BASE}/#website", "url": f"{BASE}/", "name": "Alexandra Laurenz",
            "inLanguage": ["de", "en"], "publisher": {"@id": person["@id"]}}
    page = {"@type": "ContactPage" if key == "kontakt" else "AboutPage" if key == "ueber-mich" else "WebPage",
            "@id": url + "#webpage", "url": url, "name": title, "description": desc, "inLanguage": lang,
            "isPartOf": {"@id": site["@id"]}, "about": {"@id": person["@id"]},
            "primaryImageOfPage": {"@type": "ImageObject", "url": f"{BASE}/img/og.jpg", "width": 1200, "height": 630}}
    graph = [person, site, page]
    if key != "index":
        graph.append({"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": CRUMB[lang]["index"], "item": public_url(lang, "index")},
            {"@type": "ListItem", "position": 2, "name": CRUMB[lang][key], "item": url}]})
        page["breadcrumb"] = {"@id": url + "#breadcrumb"}
    if key in SERVICE:
        name, sdesc = SERVICE[key][lang]
        graph.append({"@type": "Service", "@id": url + "#service", "name": name, "serviceType": name, "description": sdesc,
                      "provider": {"@id": person["@id"]}, "url": url, "availableLanguage": ["de", "en", "ro", "es"],
                      "areaServed": ["DE", "AT", "CH"] if lang == "de" else "Worldwide",
                      "offers": {"@type": "Offer", "priceCurrency": "EUR", "url": url,
                                 "priceSpecification": {"@type": "PriceSpecification", "priceCurrency": "EUR", "minPrice": SERVICE[key]["min"]}}})
    if faq:
        graph.append({"@type": "FAQPage", "@id": url + "#faq", "inLanguage": lang, "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":"))

def head(lang, key, asset, preview, canonical_lang=None, search_note=None, faq=None):
    title, desc = META[lang][key]; url = public_url(lang, key); e = lambda t: t.replace("&", "&amp;").replace('"', "&quot;")
    h = ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">',
         f"<title>{e(title)}</title>", f'<meta name="description" content="{e(desc)}">']
    if search_note: h.append(f'<meta name="claude:search" content="{e(search_note)}">')
    h.append('<meta name="robots" content="noindex, follow">' if key in NOINDEX else '<meta name="robots" content="index, follow, max-image-preview:large">')
    h += [f'<link rel="canonical" href="{url}">',
          f'<link rel="alternate" hreflang="de" href="{public_url("de", key)}">',
          f'<link rel="alternate" hreflang="en" href="{public_url("en", key)}">',
          f'<link rel="alternate" hreflang="x-default" href="{public_url("en", key)}">',
          '<meta property="og:type" content="website">', '<meta property="og:site_name" content="Alexandra Laurenz">',
          f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(desc)}">',
          f'<meta property="og:url" content="{url}">',
          f'<meta property="og:locale" content="{"de_DE" if lang == "de" else "en_US"}">',
          f'<meta property="og:locale:alternate" content="{"en_US" if lang == "de" else "de_DE"}">',
          f'<meta property="og:image" content="{BASE}/img/og.jpg">', '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
          f'<meta property="og:image:alt" content="{e(ATTR_DE["Porträt von Alexandra Laurenz, Schwarz-Weiß"] if lang == "de" else ATTR_EN["Porträt von Alexandra Laurenz, Schwarz-Weiß"])}">',
          '<meta name="twitter:card" content="summary_large_image">', '<meta name="theme-color" content="#23483b">',
          f'<link rel="preload" href="{asset}fonts/playfair-display-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>',
          f'<link rel="preload" href="{asset}fonts/jost-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>']
    if key == "index": h.append(f'<link rel="preload" href="{asset}img/hero.webp" as="image" type="image/webp" fetchpriority="high">')
    h += [f'<link rel="icon" href="{asset}favicon.ico" sizes="48x48">', f'<link rel="icon" type="image/png" sizes="96x96" href="{asset}icon-96.png">', f'<link rel="icon" type="image/png" sizes="192x192" href="{asset}icon-192.png">', f'<link rel="apple-touch-icon" href="{asset}apple-touch-icon.png">']
    h += [f'<link rel="stylesheet" href="{asset}css/site.css">', f'<script type="application/ld+json">{jsonld(lang, key, faq)}</script>']
    return "\n".join(h)

def render(lang, key, where, preview, search_note=None):
    soup = BeautifulSoup(open(os.path.join(HERE, "src", key + ".html"), encoding="utf-8").read(), "lxml")
    other = "en" if lang == "de" else "de"
    for el in soup.select("." + other): el.decompose()
    html = soup.html; html["lang"] = lang; html["data-lang"] = lang
    asset = "" if where == "root" else "../"
    # Links und Dateipfade
    for a in soup.select("a[href]"):
        m = re.match(r"^([a-z-]+)\.html(#.*)?$", a["href"])
        if m and m.group(1) in PAGES:
            a["href"] = rel(lang, m.group(1), where, preview) + (m.group(2) or "")
            if m.group(1) == key and a.find_parent("nav"): a["aria-current"] = "page"
            elif a.get("aria-current"): del a["aria-current"]
    for t, attr in (("img", "src"), ("script", "src")):
        for el in soup.select(f"{t}[{attr}]"):
            if not re.match(r"^(https?:|/|\.\./)", el[attr]): el[attr] = asset + el[attr]
    for img in soup.select("img"):
        if img["src"].endswith("portrait.jpg"):
            img["src"] = img["src"].replace("portrait.jpg", "portrait.webp"); img["width"] = "900"; img["height"] = "1125"
            img["decoding"] = "async"
            if key == "index": img["loading"] = "lazy"
    if key in SERVICE:
        hero = soup.select_one(".page-hero"); eb = hero.select_one(".eyebrow"); h1 = hero.h1
        if eb:
            sp = soup.new_tag("span"); sp["class"] = "eyebrow"; sp.extend(list(eb.contents)); eb.decompose()
            h1.insert(0, sp); h1.insert(1, " ")
    # Sprachwechsel: Link auf dieselbe Unterseite in der anderen Sprache
    box = soup.select_one(".lang")
    if box:
        box.clear(); box["aria-label"] = "Sprache / Language"
        for i, l in enumerate(("de", "en")):
            a = soup.new_tag("a", href=rel(l, key, where, preview), hreflang=l, lang=l); a.string = l.upper()
            a["title"] = "Deutsch" if l == "de" else "English"
            if l == lang: a["aria-current"] = "true"
            box.append(a)
            if i == 0:
                dot = soup.new_tag("span"); dot["aria-hidden"] = "true"; dot.string = "·"; box.append(dot)
    # Alternativtexte und Beschriftungen
    table = ATTR_DE if lang == "de" else ATTR_EN
    for el in soup.select("[alt],[aria-label]"):
        for attr in ("alt", "aria-label"):
            if el.get(attr) in table: el[attr] = table[el[attr]]
    faq = [(d.summary.get_text(" ", strip=True), d.p.get_text(" ", strip=True)) for d in soup.select(".faq details")]
    soup.head.clear()
    out = str(soup)
    out = out.replace("<head></head>", "<head>\n" + head(lang, key, asset, preview, search_note=search_note, faq=faq) + "\n</head>", 1)
    if not out.lower().startswith("<!doctype"): out = "<!DOCTYPE html>\n" + out
    return out

def stub(target_rel, target_abs):
    return f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Alexandra Laurenz</title>
<meta name="robots" content="noindex, follow"><link rel="canonical" href="{target_abs}">
<meta http-equiv="refresh" content="0; url={target_rel}"></head>
<body><p><a href="{target_rel}">Weiter zur Seite / Continue</a></p></body></html>
'''

def build(out, preview):
    out = os.path.join(HERE, out); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    for d in ("css", "js"): shutil.copytree(os.path.join(HERE, d), os.path.join(out, d))
    os.makedirs(os.path.join(out, "img")); os.makedirs(os.path.join(out, "fonts"))
    for f in ("hero.webp", "portrait.webp", "portrait.jpg", "og.jpg", "bio.webp", "sach.webp", "bio-1.webp", "bio-2.webp", "bio-3.webp"): shutil.copy(os.path.join(HERE, "img", f), os.path.join(out, "img", f))
    for f in os.listdir(os.path.join(HERE, "icons")): shutil.copy(os.path.join(HERE, "icons", f), os.path.join(out, f))
    for f in os.listdir(os.path.join(HERE, "fonts")):
        if f.startswith(("playfair", "jost", "z003")): shutil.copy(os.path.join(HERE, "fonts", f), os.path.join(out, "fonts", f))
    for lang in ("de", "en"):
        os.makedirs(os.path.join(out, lang))
        for key in PAGES:
            name = (SLUG[lang][key] or "index") + ".html"
            open(os.path.join(out, lang, name), "w", encoding="utf-8").write(render(lang, key, lang, preview))
    note = ("Vorschau der Autorinnen-Website von Alexandra Laurenz, Ghostwriterin für Biografien und Sachbücher. Getrennte deutsche und englische "
            "Seiten unter de/ und en/, dunkler Kopfbereich mit Porträt, Angebotskarten, Ablauf, Feedback und Kontaktaufruf.")
    # alexandralaurenz.com ist die internationale Hauptadresse und zeigt die englische Startseite (maßgeblich: /en/).
    # alexandralaurenz.de wird bei STRATO auf https://alexandralaurenz.com/de/ umgeleitet. In der Vorschau steht vorn die deutsche Fassung.
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(render("de" if preview else "en", "index", "root", preview, search_note=note if preview else None))
    if not preview:
        for key in PAGES[1:8]:   # alte Adressen aus der Entwurfsphase führen auf die neuen
            open(os.path.join(out, key + ".html"), "w", encoding="utf-8").write(stub(rel("de", key, "root", False), public_url("de", key)))
        open(os.path.join(out, "CNAME"), "w").write("alexandralaurenz.com\n")   # eigene Adresse für GitHub Pages
        open(os.path.join(out, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
        urls = []
        for key in PAGES:
            if key in NOINDEX: continue
            for lang in ("de", "en"):
                alts = "".join(f'\n    <xhtml:link rel="alternate" hreflang="{h}" href="{public_url(l, key)}"/>' for h, l in (("de", "de"), ("en", "en"), ("x-default", "en")))
                urls.append(f"  <url>\n    <loc>{public_url(lang, key)}</loc>\n    <lastmod>{TODAY}</lastmod>{alts}\n  </url>")
        open(os.path.join(out, "sitemap.xml"), "w", encoding="utf-8").write(
            '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n")
        open(os.path.join(out, "404.html"), "w", encoding="utf-8").write('''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seite nicht gefunden | Alexandra Laurenz</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f1e7;color:#695346;font-family:Georgia,serif;text-align:center;padding:24px}
h1{font-weight:400;color:#23483b;letter-spacing:.16em;text-transform:uppercase;font-size:26px}a{color:#23483b}p{font-family:Helvetica,Arial,sans-serif;line-height:1.7}</style></head>
<body><main><h1>Alexandra Laurenz</h1><p>Diese Seite gibt es nicht (mehr). <a href="/de/">Zur Startseite</a></p>
<p lang="en">This page does not exist. <a href="/en/">Go to the home page</a></p></main></body></html>
''')

if __name__ == "__main__":
    build("dist", False); build("preview", True); print("ok")
