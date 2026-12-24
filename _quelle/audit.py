import os,re,json,sys
from bs4 import BeautifulSoup
D='dist'; BASE='https://alexandralaurenz.com'; bad=[]; rows=[]; canon={}; alts={}
def resolve(frm,href):
    href=href.split('#')[0]
    if not href: return True
    if re.match(r'^(https?:|mailto:|tel:)',href): return True
    p=os.path.normpath(os.path.join(os.path.dirname(frm),href))
    if href.endswith('/') or os.path.isdir(p): p=os.path.join(p,'index.html')
    return os.path.isfile(p) or os.path.isfile(p+'.html')
for lang in ('de','en'):
    for f in sorted(os.listdir(f'{D}/{lang}')):
        p=f'{D}/{lang}/{f}'; s=BeautifulSoup(open(p,encoding='utf-8').read(),'lxml')
        t=s.title.string; d=s.find('meta',attrs={'name':'description'})['content']
        h1=s.find_all('h1'); c=s.find('link',rel='canonical')['href']; canon[p]=c
        alts[c]={l['hreflang']:l['href'] for l in s.find_all('link',rel='alternate')}
        if len(h1)!=1: bad.append((p,'h1',len(h1)))
        if s.html['lang']!=lang: bad.append((p,'lang'))
        other='en' if lang=='de' else 'de'
        if s.select('.'+other): bad.append((p,'fremdsprachige Reste',len(s.select('.'+other))))
        for a in s.select('a[href]'):
            if not resolve(p,a['href']): bad.append((p,'link',a['href']))
            if a['href'].endswith('.html'): bad.append((p,'html-link',a['href']))
        for el in s.select('img[src],script[src],link[rel=stylesheet],link[rel=preload]'):
            u=el.get('src') or el.get('href')
            if not resolve(p,u): bad.append((p,'datei',u))
        for i in s.select('img'):
            if not i.get('alt'): bad.append((p,'alt fehlt'))
        for j in s.find_all('script',type='application/ld+json'):
            g=json.loads(j.string)['@graph']; types=[x['@type'] for x in g]
        levels=[int(h.name[1]) for h in s.find_all(re.compile('^h[1-6]$'))]
        jump=[(a,b) for a,b in zip(levels,levels[1:]) if b-a>1]
        if jump: bad.append((p,'Überschriften-Sprung',jump))
        rows.append((p[5:],len(t),len(d),h1[0].get_text(' ',strip=True)[:28],'/'.join(types),s.find('meta',attrs={'name':'robots'})['content'][:7]))
for c,a in alts.items():
    for l in ('de','en'):
        if a[l] not in alts or alts[a[l]].get('de')!=a['de'] or alts[a[l]].get('en')!=a['en']: bad.append((c,'hreflang nicht wechselseitig'))
    if a[c.split('/')[3]]!=c: bad.append((c,'canonical/hreflang passen nicht'))
for r in rows: print('%-28s title %2d  desc %3d  h1 %-28s %-45s %s'%r)
sm=open(f'{D}/sitemap.xml').read(); print('sitemap urls',sm.count('<loc>'),'| robots:',open(f'{D}/robots.txt').read().replace('\n',' '))
print('PROBLEME:',bad if bad else 'keine')
