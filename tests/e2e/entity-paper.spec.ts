import {test,expect} from '@playwright/test';

test('entity paper colors preserve the same texture and cream cards across responsive layouts',async({page})=>{
 const cases=[
  ['/\x23/cursos?anio=todos','courses','rgb(240, 248, 255)','rgb(224, 240, 252)'],
  ['/\x23/instituciones','institutions','rgb(245, 240, 255)','rgb(234, 224, 250)'],
  ['/\x23/localidades','localities','rgb(237, 248, 242)','rgb(220, 239, 228)'],
  ['/\x23/areas','areas','rgb(255, 241, 245)','rgb(246, 221, 232)'],
 ] as const;
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});
  for(const [route,entity,start,end] of cases){
   await page.goto(route);
   const intro=page.locator('.page-intro');
   await expect(intro).toHaveAttribute('data-entity',entity);
   await expect(intro).toHaveCSS('background-color',start);
   await expect(intro).toHaveCSS('background-image',new RegExp(end.replace(/[()]/g,'\\$&')));
   await expect(intro).toHaveCSS('background-size','24px 24px, 24px 24px, 100% 100%');
   expect(await intro.evaluate(el=>getComputedStyle(el,'::before').filter)).toBe('none');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  await page.goto('/#/instituciones');
  await page.locator('.directory-entry .institution-card-link').first().click();
  await expect(page.locator('.page-intro')).toHaveAttribute('data-entity','institutions');
  await expect(page.locator('.course-section')).toHaveCSS('background-color','rgb(245, 240, 255)');
  await page.goto('/#/cursos/taller-narracion-oral-virtual-programa-unite-5325');
  await expect(page.locator('.page-intro')).toHaveAttribute('data-entity','courses');
  await page.goto('/#/cursos?anio=todos');
  await expect(page.locator('.course-card > a').first()).toHaveCSS('background-color','rgb(255, 252, 241)');
  await page.goto('/#/cursos?area=Gastronom%C3%ADa&anio=todos');
  await expect(page.locator('.page-intro')).toHaveAttribute('data-entity','areas');
  await page.goto('/#/cursos?localidad=Banfield&anio=todos');
  await expect(page.locator('.page-intro')).toHaveAttribute('data-entity','localities');
  await expect(page.locator('.site-footer')).toHaveCSS('background-image','none');
 }
});

test('internal breadcrumbs and title baselines align across sections with no paper grain',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});
  let reference:number[]|undefined;let referenceHeight:number|undefined;
  for(const route of ['cursos','instituciones','areas','localidades','preguntas']){
   await page.goto('/#/'+route);
   const intro=page.locator('main > .page-intro');
   const crumb=intro.locator('.breadcrumbs'),title=intro.getByRole('heading',{level:1});
   await expect(crumb).toHaveCSS('font-size','16px');
   await expect(crumb).toHaveCSS('line-height','24px');
   const geometry=await intro.evaluate(el=>{const c=el.querySelector('.breadcrumbs')!.getBoundingClientRect(),h=el.querySelector('h1')!.getBoundingClientRect(),d=el.querySelector('.intro-description')!.getBoundingClientRect(),b=el.getBoundingClientRect();return [b.x,b.y,b.width,c.x,c.y,c.width,c.height,h.x,h.y,h.width,parseFloat(getComputedStyle(el.querySelector('h1')!).fontSize),d.x,d.y-h.bottom,d.width,parseFloat(getComputedStyle(el.querySelector('.intro-description')!).fontSize)]});
   if(reference)for(let i=0;i<geometry.length;i++)expect(geometry[i]).toBeCloseTo(reference[i],0);else reference=geometry;
   if(route!=='preguntas'||width===1440){const height=(await intro.boundingBox())!.height;if(referenceHeight===undefined)referenceHeight=height;else expect(height).toBeCloseTo(referenceHeight,0);}
   expect(await intro.evaluate(el=>getComputedStyle(el,'::before').filter)).toBe('none');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
 }
});

test('course detail category uses the institution subtitle scale and heading color',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/instituciones/centrodeeducacionagrariaceandeg4-principal');
  const site=page.locator('.page-intro .institution-site');
  const scale=await site.evaluate(e=>{const s=getComputedStyle(e);return [s.fontSize,s.fontWeight,s.lineHeight,s.marginTop]});
  await page.goto('/#/cursos/huerta-agroecologica-actividades-agropecu');
  const hero=page.locator('.page-intro'),heading=hero.locator('h1'),subtitle=hero.locator('.course-category-subtitle');
  await expect(heading).toHaveText('Huerta Agroecológica');
  await expect(subtitle).toHaveText('Actividades Agropecuarias');
  const actual=await subtitle.evaluate(e=>{const s=getComputedStyle(e);return [s.fontSize,s.fontWeight,s.lineHeight,s.marginTop]});
  expect(actual).toEqual(scale);
  await expect(subtitle).toHaveCSS('color',await heading.evaluate(e=>getComputedStyle(e).color));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
