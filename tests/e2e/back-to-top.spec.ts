import {test,expect} from '@playwright/test';

test('global return-to-top threshold, geometry, reduced motion and accessible action',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:820});
  for(const route of ['', 'cursos?anio=todos', 'instituciones', 'areas']){
   await page.goto('/#/'+route);
   const button=page.locator('.back-to-top');
   await expect(button).toHaveAttribute('data-visible','false');
   await expect(button).toHaveAttribute('tabindex','-1');
   await page.evaluate(()=>window.scrollTo({top:400,behavior:'instant'}));
   await expect(button).toHaveAttribute('data-visible','false');
   await page.evaluate(()=>window.scrollTo({top:450,behavior:'instant'}));
   await expect(button).toHaveAttribute('data-visible','true');
   await expect(button).toHaveAccessibleName('Volver arriba');
   await expect(button).toHaveCSS('position','fixed');
   await expect(button).toHaveCSS('width',width<=720?'44px':'48px');
   await expect(button).toHaveCSS('height',width<=720?'44px':'48px');
   await expect(button).toHaveCSS('border-radius','16px');
   await expect(button.locator('[data-icon="arrow_upward"]')).toHaveCSS('width','20px');
   await button.focus();await page.keyboard.press('Enter');
   await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
   await expect(button).toHaveAttribute('data-visible','false');
   await expect(page.locator('#main')).toBeFocused();
  }
 }
});

test('return-to-top supports a nested result viewport',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#/cursos?anio=todos');
 const button=page.locator('.back-to-top'),grid=page.locator('.listing-grid').first();
 await grid.evaluate(el=>{Object.assign((el as HTMLElement).style,{height:'220px',overflowY:'auto'});el.scrollTop=550});
 await expect(button).toHaveAttribute('data-visible','true');
 await button.click();
 await expect.poll(()=>grid.evaluate(el=>el.scrollTop)).toBe(0);
 await expect(button).toHaveAttribute('data-visible','false');
});

test('mobile map attribution remains accessible and filter dialog hides floating action',async({page})=>{
 await page.setViewportSize({width:390,height:640});
 await page.goto('/#/cursos?anio=todos&vista=mapa');
 const button=page.locator('.back-to-top'),attribution=page.locator('.course-results-map .leaflet-control-attribution');
 await expect(attribution).toBeVisible();
 // Simulate a taller intro so the map's attribution can intersect the fixed button after 400px.
 await page.locator('.page-intro').evaluate(el=>(el as HTMLElement).style.minHeight='650px');
 await page.evaluate(()=>window.scrollTo({top:document.querySelector('.course-results-map')!.getBoundingClientRect().bottom+scrollY-innerHeight+35,behavior:'instant'}));
 await expect(button).toHaveAttribute('data-visible','true');
 const a=(await button.boundingBox())!,b=(await attribution.boundingBox())!;
 expect(a.x+a.width<=b.x||a.x>=b.x+b.width||a.y+a.height<=b.y||a.y>=b.y+b.height).toBeTruthy();
 await button.click();
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 await page.goto('/#/cursos?anio=todos');
 await page.evaluate(()=>window.scrollTo({top:600,behavior:'instant'}));
 await expect(button).toHaveAttribute('data-visible','true');
 await page.getByRole('button',{name:/Más filtros/}).click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(button).toBeHidden();
});
