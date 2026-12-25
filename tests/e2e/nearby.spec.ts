import {test,expect} from '@playwright/test';
import {readFileSync,readdirSync} from 'node:fs';
import {siteDistances,courseDistances,type Radius} from '../../src/data/nearby';
const data=JSON.parse(readFileSync(new URL('../../src/data/catalog.json',import.meta.url),'utf8'));
const root=new URL('../../src/data/details/',import.meta.url);
const details=Object.assign({},...readdirSync(root).filter(p=>p.endsWith('.json')).map(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')).courses||{}));
const point=data.locations[0];
const expected=(radiusKm:Radius)=>{const sites=siteDistances(data.locations,{lat:point.lat,lng:point.lng,radiusKm});return {sites,courses:courseDistances(data.courses,details,sites)}};
for(const width of [1440,390,320]){
 test('near me opt-in, slider radius, preserved navigation and removal '+width,async({page,context})=>{
  await page.setViewportSize({width,height:900});
  await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:point.lat,longitude:point.lng});
  await page.goto('/#/');
  const home=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
  await expect(page.locator('.hero-search')).toHaveCSS('height','52px');
  await expect(page.getByRole('button',{name:'Buscar',exact:true})).toHaveCount(0);
  await expect(page.getByRole('switch',{name:'Cerca mío'})).toHaveCount(0);
  await home.press('Enter');
  const results=page.locator('.results-heading p');await expect(results).toHaveText('532 cursos encontrados');
  await expect(page.locator('.catalogue-search-row').getByRole('switch')).toHaveCount(0);
  const drawer=page.getByRole('dialog',{name:'Filtrar cursos'});
  const openFilters=async()=>{if(width<=850)await page.getByRole('button',{name:/^Más filtros/}).click()};
  const group=page.getByRole('region',{name:'Filtrar por cercanía'});
  await openFilters();
  const toggle=group.getByRole('switch',{name:'Cerca mío'});await expect(toggle).toHaveAttribute('aria-checked','false');
  const card=group.locator('.course-near-card'),description=toggle.locator('.near-toggle-description'),header=toggle.locator('.near-toggle-card-row');
  await expect(card).toHaveCSS('padding-left','12px');await expect(card).toHaveCSS('padding-right','12px');
  await expect(card).toHaveCSS('border-top-width','1px');
  await expect(toggle).toHaveCSS('gap','4px');await expect(toggle).toHaveCSS('color','rgb(16, 47, 70)');
  await expect(toggle).toHaveCSS('font-weight','700');
  await expect(group.getByRole('slider')).toHaveCount(0);
  const [box,glyph,track,copy,row]=await Promise.all([card.boundingBox(),toggle.locator('.svg-icon').boundingBox(),toggle.locator('.near-switch-track').boundingBox(),description.boundingBox(),header.boundingBox()]);
  expect(glyph!.x-box!.x).toBeCloseTo(13,0);expect(box!.x+box!.width-track!.x-track!.width).toBeCloseTo(13,0);
  expect(copy!.y-row!.y-row!.height).toBeCloseTo(4,0);
  if(width>850){await description.hover();await expect(card).toHaveCSS('background-color','rgba(16, 47, 70, 0.035)')}
  const neutralBorder=await card.evaluate(el=>getComputedStyle(el).borderTopColor);
  await description.click();
  await expect(card).toHaveCSS('border-top-color',neutralBorder);
  await expect(card).toHaveCSS('box-shadow','none');
  await expect(toggle).toHaveCSS('color','rgb(0, 116, 168)');
  const slider=group.getByRole('slider',{name:'Distancia'});
  await expect(slider).toHaveValue('5');
  await expect(slider).toHaveAttribute('min','1');
  await expect(slider).toHaveAttribute('max','10');
  await expect(slider).toHaveAttribute('step','1');
  await expect(slider).toHaveAttribute('aria-valuetext','5 km');
  await expect(slider).toHaveCSS('height','32px');
  if(width<=850){
   await expect(results).toHaveText('532 cursos encontrados');
   await drawer.getByRole('button',{name:/Ver resultados/}).click();
   await expect(drawer).toHaveCount(0);
  }
  await expect(results).toHaveText(expected(5).courses.size+' cursos encontrados');
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
  await openFilters();
  if(width>850){
   await slider.press('Home');
   await expect(results).toHaveText(expected(1).courses.size+' cursos encontrados');
   await slider.press('ArrowRight');
   await expect(results).toHaveText(expected(2).courses.size+' cursos encontrados');
   await slider.press('ArrowRight');
   await expect(results).toHaveText(expected(3).courses.size+' cursos encontrados');
   await slider.press('End');
   await expect(slider).toHaveValue('10');
   await expect(card).toContainText('radio de 10 km');
  }else{
   // Cancelled edits must not change the active distance.
   await slider.press('End');
   await drawer.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(drawer).toHaveCount(0);
   await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
   await openFilters();await slider.press('End');
   await drawer.getByRole('button',{name:/Ver resultados/}).click();await expect(drawer).toHaveCount(0);
  }
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 10 km');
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
  // The directory has a separate binary 5 km setting, regardless of the course radius.
  await page.goto('/#/instituciones');
  const directory=page.locator('.directory-filters');
  const directoryToggle=directory.getByRole('switch',{name:'Cerca mío'});
  await expect(directoryToggle).toHaveAttribute('aria-checked','false');
  const [searchBox,localityBox,nearBox]=await Promise.all([directory.getByRole('combobox',{name:'Buscar institución'}).boundingBox(),directory.getByRole('button',{name:'Localidad',exact:true}).boundingBox(),directoryToggle.boundingBox()]);
  if(width>850){expect(nearBox!.x).toBeGreaterThan(localityBox!.x);expect(localityBox!.x).toBeGreaterThan(searchBox!.x)}
  else{expect(nearBox!.y).toBeGreaterThan(localityBox!.y);expect(localityBox!.y).toBeGreaterThan(searchBox!.y)}
  await directoryToggle.click();
  await expect(page.locator('.directory-count')).toHaveText(expected(5).sites.size+' registros encontrados');
  await expect(directory.getByRole('button',{name:'Distancia',exact:true})).toHaveCount(0);
  await expect(directory.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
  await expect(page.getByRole('region',{name:'Mapa de instituciones formativas'})).toBeVisible();
  await directoryToggle.click();await expect(page.locator('.directory-count')).toHaveText(data.institutions.length+' registros encontrados');
  await page.goto('/#/cursos?anio=todos');
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  await page.getByRole('button',{name:'Quitar filtro Cerca mío'}).click();
  await expect(results).toHaveText('532 cursos encontrados');
  if(width>850){await expect(group.getByRole('slider')).toHaveCount(0);await expect(card).toHaveAttribute('data-active','false');await expect(card).toContainText('radio de 5 km');}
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
