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
   expect(await intro.evaluate(el=>getComputedStyle(el,'::before').opacity)).toBe('0.085');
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
