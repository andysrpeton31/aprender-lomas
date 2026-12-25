import {test,expect} from '@playwright/test';
import {readFileSync,readdirSync} from 'node:fs';
import {siteDistances,courseDistances} from '../../src/data/nearby';
const data=JSON.parse(readFileSync(new URL('../../src/data/catalog.json',import.meta.url),'utf8'));
const root=new URL('../../src/data/details/',import.meta.url);
const details=Object.assign({},...readdirSync(root).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')).courses||{}));
const point=data.locations[0];
const expected=(radiusKm:1|3|5|10)=>{const sites=siteDistances(data.locations,{lat:point.lat,lng:point.lng,radiusKm});return {sites,courses:courseDistances(data.courses,details,sites)}};
for(const width of [1440,390,320]){
 test('near me opt-in, radio radius, preserved navigation and removal '+width,async({page,context})=>{
  await page.setViewportSize({width,height:900});
  await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:point.lat,longitude:point.lng});
  await page.goto('/#/');
  const home=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
  await expect(page.locator('.hero-search')).toHaveCSS('height','52px');
  await expect(page.getByRole('button',{name:'Buscar',exact:true})).toHaveCount(0);
  const toggle=page.getByRole('switch',{name:'Cerca mío'});await expect(toggle).toHaveAttribute('aria-checked','false');
  await toggle.click();await expect(page.getByRole('button',{name:'Distancia',exact:true})).toHaveText('5 km');
  await home.press('Enter');
  const results=page.locator('.results-heading p');await expect(results).toHaveText(expected(5).courses.size+' cursos encontrados');
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
  await page.getByRole('button',{name:'Distancia',exact:true}).click();
  const panel=page.locator(width>850?'.filter-menu':'.filter-sheet');
  // Desktop commits immediately and unmounts the radio; assert the applied radius instead.
  if(width>850)await panel.getByRole('radio',{name:'10 km',exact:true}).click();
  else await panel.getByRole('radio',{name:'10 km',exact:true}).check();
  if(width<=850)await panel.getByRole('button',{name:'Confirmar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Distancia',exact:true})).toHaveText('10 km');
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  await page.getByRole('button',{name:'Mapa',exact:true}).click();
  await expect(page.getByRole('region',{name:'Mapa de cursos'})).toBeVisible();
  expect(await page.evaluate(()=>history.state?.map)).toBeUndefined();
  expect(page.url()).not.toContain(String(point.lat));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Lista',exact:true}).click();
  const firstCourse=page.locator('.course-card .course-card-link').first();
  await firstCourse.click();await page.goBack();
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  await page.getByRole('button',{name:'Quitar filtro Cerca mío'}).click();
  await expect(results).toHaveText('532 cursos encontrados');
  await page.goto('/#/instituciones');await page.reload();
  await page.getByRole('switch',{name:'Cerca mío'}).click();
  await expect(page.locator('.directory-count')).toHaveText(expected(5).sites.size+' registros encontrados');
  await expect(page.getByRole('region',{name:'Mapa de instituciones formativas'})).toBeVisible();
 });
}
test('denied location never changes results, requests only after explicit opt-in',async({page})=>{
 await page.addInitScript(()=>{
  let calls=0;
  Object.defineProperty(window,'geoCalls',{get:()=>calls});
  Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:(_ok:unknown,fail:(e:{code:number})=>void)=>{calls++;fail({code:1})}});
 });
 await page.goto('/#/cursos?anio=todos');
 await expect(page.locator('.results-heading p')).toHaveText('532 cursos encontrados');
 expect(await page.evaluate(()=>(window as any).geoCalls)).toBe(0);
 await page.getByRole('switch',{name:'Cerca mío'}).click();
 await expect(page.getByRole('status').filter({hasText:'No tenemos permiso'})).toBeVisible();
 await expect(page.getByRole('switch',{name:'Cerca mío'})).toHaveAttribute('aria-checked','false');
 await expect(page.locator('.results-heading p')).toHaveText('532 cursos encontrados');
 expect(await page.evaluate(()=>(window as any).geoCalls)).toBe(1);
});
