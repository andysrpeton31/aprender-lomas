"""Public catalogue extraction. Rate-limited, preserves distinct course URLs."""
import json, re, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin, quote
from lxml import html

BASE = "https://aprender.lomasdezamora.gov.ar/"
OUT = Path(__file__).resolve().parents[1] / "src/data/catalog.json"
def get(path):
    url = urljoin(BASE,path)
    return html.fromstring(subprocess.check_output(["curl","-fLsS","--retry","1","--max-time","35",url]))
def clean(e):
    return " ".join(e.text_content().split())
def absolute(s):
    return quote(urljoin(BASE,s), safe=":/?&=%")
def scrape():
    home=get("")
    categories_page=get("courses/courses")
    categories=[{"name":clean(a),"url":absolute(a.get("href")),"image":absolute(a.xpath(".//img/@src")[0])} for a in categories_page.xpath('//a[.//img and contains(@href,"/courses/categories/")]')]
    if len(categories)!=26: raise RuntimeError(f"Expected 26 categories, got {len(categories)}")
    def category_courses(cat):
        time.sleep(.7)
        page=get(cat["url"])
        courses=[]
        for a in page.xpath('//a[contains(@href,"/courses/categories/courses/")]'):
            title=a.xpath('.//h5[contains(@class,"card-title")]')
            institution=a.xpath('.//p[contains(@class,"card-text")]')
            kind=a.xpath('.//p[not(contains(@class,"card-text"))]')
            if title and institution:
                courses.append({"id":a.get("href").split("/")[-1], "name":clean(title[0]),"institution":clean(institution[0]),"category":cat["name"],"type":clean(kind[0]) if kind else "", "url":absolute(a.get("href"))})
        if not courses: raise RuntimeError("No courses: "+cat["name"])
        print(cat["name"],len(courses),flush=True)
        return courses
    with ThreadPoolExecutor(max_workers=2) as pool:
        groups=list(pool.map(category_courses,categories))
    courses=list({c["url"]:c for group in groups for c in group}.values())
    inst=get("courses/academies")
    institutions=[]
    for a in inst.xpath('//a[contains(@href,"/courses/academies/")]'):
        if not clean(a): continue
        institutions.append({"name":clean(a),"url":absolute(a.get("href"))})
    institutions=list({i["url"]:i for i in institutions}.values())
    places=[clean(o) for o in home.xpath('//select[@name="barrio"]/option[@value!=""]')]
    iframe=home.xpath('//iframe[@srcdoc]')
    locations=[]
    if iframe:
        doc=iframe[0].get("srcdoc")
        coords=re.findall(r'= L.marker\(\s*\[([-\d.]+),\s*([-\d.]+)\]',doc)
        popups=re.findall(r'\$\(\`(.*?)\`\)\[0\]',doc,re.S)
        print("Map locations",len(coords),len(popups),flush=True)
        for coord,raw in zip(coords,popups):
            try:
                popup=html.fromstring(raw)
                names=popup.xpath('.//h4')
                if not names: continue
                info=clean(popup)
                address=info.split("Dirección:")[-1].split("Contacto:")[0].strip()
                links=popup.xpath(".//a/@href")
                sites=popup.xpath(".//h5")
                locations.append({"name":clean(names[0]),"info":info,"address":address,"locality":address.split(" - ")[-1],"url":absolute(links[0]) if links else None,"site":clean(sites[0]) if sites else None,"lat":float(coord[0]),"lng":float(coord[1])})
            except ValueError: continue
    featured=[absolute(a.get("href")) for a in home.xpath('//a[contains(@href,"/courses/categories/courses/")]')]
    result={"source":BASE,"declared":{"courses":526,"institutions":56},"categories":categories,"courses":courses,"institutions":institutions,"localities":places,"locations":locations,"featured":featured}
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
    print("Unique courses:",len(courses),"Institution entries:",len(institutions),flush=True)
if __name__=="__main__": scrape()
