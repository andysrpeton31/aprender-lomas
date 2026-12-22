"""Collect public course and institution detail pages, preserving source URLs.
Run after scrape.py. Cache successful responses outside tracked files.
"""
import json, re, time, subprocess, hashlib
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import urljoin
from lxml import html
from scrape import BASE, clean
ROOT=Path(__file__).resolve().parents[1]
CAT=json.loads((ROOT/'src/data/catalog.json').read_text())
CACHE=ROOT/'.scrape-cache'
CACHE.mkdir(exist_ok=True)
def get(url):
    path=CACHE/(hashlib.sha256(url.encode()).hexdigest()+'.html')
    if path.exists(): return html.fromstring(path.read_bytes())
    time.sleep(.5)
    raw=subprocess.check_output(['curl','-fLsS','--retry','1','--max-time','25',url])
    doc=html.fromstring(raw)
    path.write_bytes(raw)
    return doc
def valid(s):
    return s and s.strip().lower() not in {'-', '–', '—', 'no disponible', 'none', 'null', '0.0 horas','0 horas', '.', '- - -'}
def lines(e):
    return [clean(html.fromstring('<div>'+p+'</div>')) for p in re.split(r'<br\s*/?>',html.tostring(e,encoding='unicode'),flags=re.I) if p.strip()]
def contacts(box):
    result=[]
    for p in box.xpath('./p[contains(@class,"pb-2")]'):
        for line in lines(p):
            if ':' in line:
                label,value=line.split(':',1)
                if valid(value):
                    contact={'label':label.strip(),'value':value.strip()}
                    # Preserve the destination published alongside the contact, not a guessed social URL.
                    for a in p.xpath('.//a[@href]'):
                        if clean(a)==contact['value']:
                            href=urljoin(BASE,a.get('href'))
                            if href.startswith(('https://','http://')): contact['url']=href
                            break
                    result.append(contact)
    return result
def detail(record,kind):
    doc=get(record['url'])
    h=doc.xpath('//h1[contains(@class,"display-6")]')
    if not h: raise ValueError('Missing detail heading')
    box=h[0].getparent()
    d={'name':clean(h[0]),'contacts':contacts(box)}
    top=box.xpath('./h6')
    if top: d['subtitle']=clean(top[0])
    if kind=='courses':
        paragraphs=[clean(p) for p in box.xpath('./p[contains(@class,"pb-4")]')]
        # The CMS nests rich text paragraphs in an outer <p>. HTML parsing
        # closes that wrapper, leaving the real description in sibling nodes.
        d['description']=[]
        d['notices']=[]
        for e in h[0].itersiblings():
            if not isinstance(e.tag,str): continue
            if e.tag=='a' and '/courses/academies/' in e.get('href',''): break
            text=clean(e)
            if re.match(r'^[-\s]*modalidad',text,re.I): break
            if not valid(text): continue
            if e.tag=='small': d['notices'].append(text)
            else: d['description'].append(text)
        if not d['description']: raise ValueError('Missing course description')
        d['enrollmentLinks']=[]
        for a in box.xpath('.//a[@href]'):
            label=clean(a)
            href=urljoin(record['url'],a.get('href'))
            # A literal dash is a CMS placeholder, not an enrollment URL.
            if re.search(r'inscrib|inscrip',label,re.I) and a.get('href').strip() not in ('','-','#') and href.startswith(('https://','http://')) and not href.rstrip('/').endswith('/-'):
                if not any(l['url']==href for l in d['enrollmentLinks']):
                    d['enrollmentLinks'].append({'name':label,'url':href})
        d['modality']=next((p.strip(' -–') for p in paragraphs if re.match(r'^[-\s]*modalidad',p,re.I)), '')
        d['enrollment']=next((p.lstrip('* ') for p in paragraphs if re.match(r'^\*?\s*para mayor informaci',p,re.I)), '')
        inst=box.xpath('.//a[contains(@href,"/courses/academies/")]/@href')
        if inst: d['institutionUrl']=urljoin(BASE,inst[0])
        d['sections']=[]
        for item in doc.xpath('//div[contains(concat(" ",normalize-space(@class)," ")," accordion-item ")]'):
            title=item.xpath('.//h2|.//h3|.//button[contains(@class,"accordion-button")]')
            body=item.xpath('.//div[contains(@class,"accordion-body")]')
            if title and body and valid(clean(body[0])): d['sections'].append({'title':clean(title[0]),'body':clean(body[0])})
    else:
        d['courseUrls']=list(dict.fromkeys(urljoin(BASE,a) for a in doc.xpath('//a[contains(@href,"/courses/categories/courses/")]/@href')))
    return d
def faq():
    doc=get(BASE+'faq')
    groups=[]; group=''
    for h in doc.xpath('//h4[contains(@class,"section-title")]|//h5[@class="mb-4"]'):
        if h.tag=='h4': group=clean(h);continue
        row=h.xpath('ancestor::div[contains(concat(" ",normalize-space(@class)," ")," row ")][1]')
        if not row:continue
        bodies=row[0].xpath('following-sibling::div[1]//p|following-sibling::div[1]//li')
        answer=[clean(p) for p in bodies if valid(clean(p))]
        groups.append({'group':group,'question':clean(h),'answer':answer})
    return groups
def resources():
    out={}
    for slug,path in [('biblioteca','library/library'),('tutoriales','tutorials/tutorials'),('universidad','universidad')]:
        try:
            url=BASE+path; doc=get(url)
            out[slug]={'url':url,'headings':[clean(h) for h in doc.xpath('//h1|//h2|//h3|//h4') if valid(clean(h))], 'links':[], 'paragraphs':[clean(p) for p in doc.xpath('//h1[contains(@class,"display-6")]/../p') if valid(clean(p))]}
            for a in doc.xpath('//a[@href]'):
                href=a.get('href'); title=clean(a)
                if title and not a.xpath('ancestor::nav|ancestor::footer') and not href.startswith(('#','javascript:','mailto:')) and title not in ['Inicio','Sitio oficial del Municipio','Preguntas Frecuentes','Oferta educativa']:
                    out[slug]['links'].append({'name':title,'url':urljoin(BASE,href)})
        except Exception as e: print(slug,e,flush=True)
    return out
def main():
    result={'courses':{},'institutions':{},'faq':faq(),'resources':resources(),'errors':[]}
    records=[(kind,r) for kind in ['courses','institutions'] for r in CAT[kind]]
    with ThreadPoolExecutor(max_workers=5) as pool:
        future={pool.submit(detail,r,k):(k,r) for k,r in records}
        for n,f in enumerate(as_completed(future),1):
            k,r=future[f]
            try: result[k][r['url']]=f.result()
            except Exception as e: result['errors'].append({'url':r['url'],'error':str(e)})
            if n%25==0:print(n,'/',len(records),'errors:',len(result['errors']),flush=True)
            if n%25==0 or n==len(records):
                (ROOT/'src/data/details.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    print('Finished',len(result['courses']),len(result['institutions']),len(result['errors']),flush=True)
if __name__=='__main__':main()
