import {test,expect} from '@playwright/test';
import {readFileSync,readdirSync} from 'node:fs';
import {institutionIdentity} from '../../src/data/institutionIdentity';
const root=new URL('../../src/data/',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('catalog.json',root),'utf8'));
const details=Object.assign({},...readdirSync(new URL('details/',root)).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(readFileSync(new URL('details/'+p,root),'utf8')).institutions||{}));
const identities=catalog.institutions.map((i:any)=>({url:i.url,identity:institutionIdentity(i,details[i.url],catalog.locations)}));
test('all directory entries show the clean institution title without site subtitle',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/instituciones');
 const rows=page.locator('.directory-entry');
 const rendered=[];for(let p=1;p<=6;p++){
 if(p>1)await page.getByRole('button',{name:'Siguiente'}).click();
 await expect(rows).toHaveCount(p===6?10:12);
 rendered.push(...await rows.evaluateAll(nodes=>nodes.map(n=>({url:(n as HTMLElement).dataset.institution,name:n.querySelector('h3')?.textContent,site:n.querySelector('.institution-site')?.textContent}))));}
 expect(rendered.length).toBe(70);
 for(const row of rendered){
  const match=identities.find((i:any)=>i.url===row.url)!;
  expect(row.name).toBe(match.identity.name);expect(row.site).toBeUndefined();
 }
});
for(const width of [1440,768,390,320]){
 test('institution site subtitle and course card separation at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  for(const site of ['Sede principal','Subsede ADIC','Anexo N.º 3031 – Villa Urbana – CTA']){
   const i=identities.find((i:any)=>i.identity.site===site)!;
   await page.goto('/#/instituciones/'+i.url.split('/').at(-1));
   const intro=page.locator('.page-intro'),heading=intro.getByRole('heading',{level:1}),subtitle=intro.locator('.institution-site');
   await expect(heading).toHaveText(i.identity.name);
   await expect(subtitle).toHaveText(site.toLocaleUpperCase('es-AR'));await expect(subtitle).toHaveCSS('text-transform','uppercase');
   expect(parseFloat(await subtitle.evaluate(e=>getComputedStyle(e).fontSize))).toBeCloseTo(Math.min(32,Math.max(20,width*.022)),1);
   const h=(await heading.boundingBox())!,s=(await subtitle.boundingBox())!;expect(s.y-h.y-h.height).toBeCloseTo(12,0);
   await expect(page.locator('.institution-address-site')).toHaveCount(0);
   await expect(page.locator('.course-card-site')).toHaveCount(0);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  }
  await page.goto('/#/');await expect(page.locator('.home-institutions .institution-site')).toHaveCount(0);
  await expect(page.locator('.course-card-site')).toHaveCount(0);
  await page.goto('/#/cursos/crianza-artificial-de-abejas-reinas-actividades-ag');
  const side=page.locator('.side-card');
  await expect(side.getByRole('heading',{level:3})).toHaveText('Centro de Educación Agraria (CEA) N° 4');
  await expect(side.locator('.institution-site')).toHaveText('SEDE PRINCIPAL');
 });
}
