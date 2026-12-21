"""Extract locality-to-course relationships from public locality pages."""
from scrape_details import get,BASE,clean,ROOT
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor
import json
index=get(BASE+'courses/barrios')
records=[(clean(a),urljoin(BASE,a.get('href'))) for a in index.xpath('//a[contains(@href,"/courses/barrios/")]')]
def extract(record):
    name,url=record
    doc=get(url)
    return name,{'url':url,'courses':list(dict.fromkeys(urljoin(BASE,a) for a in doc.xpath('//a[contains(@href,"/courses/categories/courses/")]/@href')))}
with ThreadPoolExecutor(max_workers=2) as pool:
    data=dict(pool.map(extract,records))
(ROOT/'src/data/localities.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print({k:len(v['courses']) for k,v in data.items()})
