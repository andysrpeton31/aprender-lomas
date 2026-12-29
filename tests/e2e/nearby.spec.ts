import {test,expect} from '@playwright/test';
import {readFileSync,readdirSync} from 'node:fs';
import {siteDistances,allSiteDistances,courseDistances,formatDistance,type Radius} from '../../src/data/nearby';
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
  const drawer=width<=850?page.getByRole('dialog',{name:'Filtrar cursos'}):page.getByRole('region',{name:'Filtrar cursos'});
  const openFilters=async()=>{if(!await drawer.count())await page.locator('.catalogue-toolbar-controls').getByRole('button',{name:/^Más filtros/}).click()};
  const group=page.getByRole('region',{name:'Filtrar por cercanía'});
  await openFilters();
  const toggle=group.getByRole('switch',{name:'Cerca mío'});await expect(toggle).toHaveAttribute('aria-checked','false');
  const card=group.locator('.course-near-card'),description=toggle.locator('.near-toggle-description'),header=toggle.locator('.near-toggle-card-row');
  await expect(card).toHaveCSS('padding-left','12px');await expect(card).toHaveCSS('padding-right','12px');
  await expect(card).toHaveCSS('border-top-width','1px');
  await expect(toggle).toHaveCSS('gap','4px');await expect(toggle).toHaveCSS('color','rgb(32, 43, 61)');
  await expect(toggle).toHaveCSS('font-weight','700');
  await expect(group.getByRole('slider')).toHaveCount(0);
  // Measure all elements in the same animation frame: the mobile sheet enters with a transform.
  const gaps=await card.evaluate(el=>{
   const box=el.getBoundingClientRect(),glyph=el.querySelector('.svg-icon')!.getBoundingClientRect(),track=el.querySelector('.near-switch-track')!.getBoundingClientRect(),copy=el.querySelector('.near-toggle-description')!.getBoundingClientRect(),row=el.querySelector('.near-toggle-card-row')!.getBoundingClientRect();
   return {left:glyph.left-box.left,right:box.right-track.right,description:copy.top-row.bottom};
  });
  expect(gaps.left).toBeCloseTo(13,0);expect(gaps.right).toBeCloseTo(13,0);
  expect(gaps.description).toBeCloseTo(4,0);
  if(width>850){await description.hover();await expect(card).toHaveCSS('background-color','rgb(240, 248, 254)')}
  const neutralBorder=await card.evaluate(el=>getComputedStyle(el).borderTopColor);
  await description.click();
  await expect(card).toHaveCSS('border-top-color',neutralBorder);
  await expect(card).toHaveCSS('box-shadow','none');
  await expect(toggle).toHaveCSS('color','rgb(32, 43, 61)');
  const slider=group.getByRole('slider',{name:'Distancia'});
  await expect(slider).toHaveValue('5');
  await expect(slider).toHaveAttribute('min','1');
  await expect(slider).toHaveAttribute('max','10');
  await expect(slider).toHaveAttribute('step','1');
  await expect(slider).toHaveAttribute('aria-valuetext','5 km');
  await expect(slider).toHaveCSS('height','32px');
  await expect(results).toHaveText('532 cursos encontrados');
  await drawer.getByRole('button',{name:/Ver resultados/}).click();
  await expect(drawer).toHaveCount(0);
  await expect(results).toHaveText(expected(5).courses.size+' cursos encontrados');
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
  await openFilters();
  // A draft is isolated from active filters at every breakpoint.
  await slider.press('Home');
  await slider.press('ArrowRight');
  await slider.press('End');
  await expect(slider).toHaveValue('10');
  await expect(results).toHaveText(expected(5).courses.size+' cursos encontrados');
  if(width<=850)await drawer.getByRole('button',{name:'Cerrar',exact:true}).click();
  else await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 5 km');
  await openFilters();await slider.press('End');
  await drawer.getByRole('button',{name:/Ver resultados/}).click();await expect(drawer).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveText('Cerca mío · 10 km');
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  await page.getByRole('button',{name:'Mapa',exact:true}).click();
  const map=page.getByRole('region',{name:'Mapa de cursos'});
  await expect(map).toBeVisible();
  const circle=map.locator('.near-radius-circle');
  await expect(circle).toBeVisible();
  // The actual SVG path and base tile layer must survive radius changes.
  const zoom=await map.getAttribute('data-map-zoom');
  const geometry=()=>circle.evaluate(el=>{const b=(el as SVGGraphicsElement).getBBox();return {width:b.width,x:b.x+b.width/2,y:b.y+b.height/2}});
  const at10=await geometry();
  await circle.evaluate(el=>el.setAttribute('data-test-original','yes'));
  await map.locator('.leaflet-tile-pane').evaluate(el=>el.setAttribute('data-test-original','yes'));
  const setDistance=async(n:Radius)=>{
   await openFilters();
   await slider.press('Home');
   for(let i=1;i<n;i++)await slider.press('ArrowRight');
   await drawer.getByRole('button',{name:/Ver resultados/}).click();await expect(drawer).toHaveCount(0)
   await expect(results).toHaveText(expected(n).courses.size+' cursos encontrados');
   await expect(map).toHaveAttribute('data-map-zoom',zoom!);
   await expect(circle).toHaveAttribute('data-test-original','yes');
   await expect(map.locator('.leaflet-tile-pane')).toHaveAttribute('data-test-original','yes');
  };
  await setDistance(5);
  const at5=await geometry();
  expect(at5.width).toBeGreaterThan(0);
  expect(at10.width/at5.width).toBeCloseTo(2,1);
  expect(at5.x).toBeCloseTo(at10.x,0);expect(at5.y).toBeCloseTo(at10.y,0);
  await setDistance(1);
  const at1=await geometry();
  expect(at5.width/at1.width).toBeCloseTo(5,0);
  expect(at1.x).toBeCloseTo(at10.x,0);expect(at1.y).toBeCloseTo(at10.y,0);
  await setDistance(10);
  const restored=await geometry();
  expect(restored.width).toBeCloseTo(at10.width,0);
  // Empty matches must not unmount the active proximity map.
  const search=page.getByRole('combobox',{name:'Buscar por curso o tema'});
  await search.fill('zzzzzzzzzzzzzzzz');
  await expect(results).toHaveText('0 cursos encontrados');
  await expect(circle).toHaveAttribute('data-test-original','yes');
  await expect(map).toHaveAttribute('data-map-zoom',zoom!);
  await search.fill('');
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  expect(await page.evaluate(()=>history.state?.map)).toBeUndefined();
  expect(page.url()).not.toContain(String(point.lat));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await page.getByRole('button',{name:'Lista',exact:true}).click();
  const firstCourse=page.locator('.course-card .course-card-link').first();
  await expect(firstCourse.locator('.course-distance')).toBeVisible();
  await expect(firstCourse.locator('.course-distance')).toHaveCSS('background-color','rgb(23, 104, 212)');
  await expect(firstCourse.locator('.course-distance')).toHaveCSS('color','rgb(255, 255, 255)');
  await firstCourse.click();await page.goBack();
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  // The directory orders all institutions by proximity, regardless of the course radius.
  await page.goto('/#/instituciones');
  const directory=page.locator('.directory-filters');
  const directoryToggle=directory.getByRole('switch',{name:'Cerca mío'});
  await expect(directoryToggle).toHaveAttribute('aria-checked','false');
  await expect(page.locator('.institution-distance')).toHaveCount(0);
  const [searchBox,localityBox,nearBox]=await Promise.all([directory.getByRole('combobox',{name:'Buscar institución'}).boundingBox(),directory.getByRole('button',{name:'Localidad',exact:true}).boundingBox(),directoryToggle.boundingBox()]);
  if(width>850){expect(nearBox!.x).toBeGreaterThan(localityBox!.x);expect(localityBox!.x).toBeGreaterThan(searchBox!.x)}
  else{expect(nearBox!.y).toBeCloseTo(localityBox!.y,0);expect(nearBox!.x).toBeGreaterThan(localityBox!.x);expect(localityBox!.y).toBeGreaterThan(searchBox!.y);expect((await directory.locator('.search-control').boundingBox())!.width).toBeCloseTo(nearBox!.x+nearBox!.width-localityBox!.x,0)}
  await directoryToggle.click();
  await expect(page.locator('.directory-count')).toHaveText(data.institutions.length+' registros encontrados');
  await expect(page.locator('.directory-map .near-reference-point')).toBeVisible();
  await expect(page.locator('.directory-map .near-radius-circle')).toHaveCount(0);
  await expect(directory.getByRole('button',{name:'Distancia',exact:true})).toHaveCount(0);
  await expect(directoryToggle).toHaveText('Cerca mío');
  expect(await directoryToggle.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const directoryRows=page.locator('.directory-entry');
  const expectedSites=allSiteDistances(data.locations,point);
  const displayed=await directoryRows.evaluateAll(rows=>rows.map(row=>({url:(row as HTMLElement).dataset.institution,text:row.querySelector('.institution-distance')?.textContent})));
  expect(displayed.length).toBeGreaterThan(0);
  const sorted=data.institutions.map((i:{url:string})=>i.url).sort((a:string,b:string)=>(expectedSites.get(a)??Infinity)-(expectedSites.get(b)??Infinity));
  expect(displayed.map(row=>row.url)).toEqual(sorted.slice(0,displayed.length));
  for(const row of displayed){const distance=expectedSites.get(row.url!);expect(row.text).toBe(distance===undefined?undefined:formatDistance(distance))}
  if(width>850)expect(displayed.some(row=>(expectedSites.get(row.url!)??0)>5)).toBe(true);
  await expect(directoryRows.first().locator('.institution-distance')).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(directoryRows.first().locator('.institution-distance')).toHaveCSS('background-color','rgb(23, 104, 212)');
  await expect(directoryRows.first().locator('.institution-distance')).toHaveCSS('border-radius','4px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(directory.getByRole('button',{name:'Quitar filtro Cerca mío'})).toHaveCount(0);
  const [afterSearch,afterLocality,afterNear]=await Promise.all([directory.getByRole('combobox',{name:'Buscar institución'}).boundingBox(),directory.getByRole('button',{name:'Localidad',exact:true}).boundingBox(),directoryToggle.boundingBox()]);
  for(const [before,after] of [[searchBox,afterSearch],[localityBox,afterLocality],[nearBox,afterNear]]){expect(after!.width).toBeCloseTo(before!.width,0);expect(after!.x).toBeCloseTo(before!.x,0);}
  await expect(page.getByRole('region',{name:'Mapa de instituciones formativas'})).toBeVisible();
  await directoryToggle.click();await expect(page.locator('.directory-count')).toHaveText(data.institutions.length+' registros encontrados');
  await expect(page.locator('.institution-distance')).toHaveCount(0);
  await page.goto('/#/cursos?anio=todos');
  await expect(results).toHaveText(expected(10).courses.size+' cursos encontrados');
  await page.getByRole('button',{name:'Quitar filtro Cerca mío'}).click();
  await expect(results).toHaveText('532 cursos encontrados');
  await expect(page.locator('.course-distance')).toHaveCount(0);
  await openFilters();await expect(group.getByRole('slider')).toHaveCount(0);await expect(card).toHaveAttribute('data-active','false');await expect(card).toContainText('radio de 5 km');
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
 await page.getByRole('button',{name:/^Más filtros/}).click();
 await page.getByRole('switch',{name:'Cerca mío'}).click();
 await expect(page.getByRole('status').filter({hasText:'No tenemos permiso'})).toBeVisible();
 await expect(page.getByRole('switch',{name:'Cerca mío'})).toHaveAttribute('aria-checked','false');
 await expect(page.locator('.results-heading p')).toHaveText('532 cursos encontrados');
 expect(await page.evaluate(()=>(window as any).geoCalls)).toBe(1);
});

test('nearby map uses the same five kilometre initial frame and preserves manual zoom',async({page,context})=>{
 await page.setViewportSize({width:1440,height:900});
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:point.lat,longitude:point.lng});
 await page.goto('/#/cursos?anio=todos&vista=mapa');
 const map=page.getByRole('region',{name:'Mapa de cursos'});
 const slider=page.getByRole('slider',{name:'Distancia'});
 const open=()=>page.locator('.catalogue-toolbar-controls').getByRole('button',{name:/^Más filtros/}).click(),apply=()=>page.locator('.catalogue-advanced-menu').getByRole('button',{name:/Ver resultados/}).click();
 await open();await page.getByRole('switch',{name:'Cerca mío'}).click();
 await expect(slider).toHaveValue('5');await apply();
 await expect(map.locator('.near-radius-circle')).toBeVisible();
 const initialZoom=await map.getAttribute('data-map-zoom');
 await open();await slider.press('End');await apply();
 await expect(map).toHaveAttribute('data-map-zoom',initialZoom!);
 await page.getByRole('button',{name:'Lista',exact:true}).click();
 await page.getByRole('button',{name:'Mapa',exact:true}).click();
 await expect(map.locator('.near-radius-circle')).toBeVisible();
 await expect(map).toHaveAttribute('data-map-zoom',initialZoom!);
 await map.locator('.leaflet-control-zoom-in').click();
 await expect.poll(async()=>Number(await map.getAttribute('data-map-zoom'))).toBeGreaterThan(Number(initialZoom));
 const manualZoom=await map.getAttribute('data-map-zoom');
 await open();await slider.press('Home');await apply();
 await expect(map).toHaveAttribute('data-map-zoom',manualZoom!);
});
