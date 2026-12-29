import {test,expect} from '@playwright/test';

test('catalogue filters, search, chips and results switch stay pinned while cards scroll',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos?anio=2026');
  const head=page.locator('.catalogue-search-head'),count=page.locator('.results-heading');
  const card=page.locator('.listing-grid .course-card').first();
  await expect(card).toBeVisible();
  const start=await head.evaluate(e=>e.getBoundingClientRect().top+scrollY);
  await page.evaluate(y=>window.scrollTo({top:y+220,behavior:'instant'}),start);
  await expect.poll(async()=>Math.abs((await head.boundingBox())!.y)).toBeLessThanOrEqual(1);
  const a=(await head.boundingBox())!,b=(await count.boundingBox())!,c=(await card.boundingBox())!;
  expect(Math.abs(b.y-a.y-a.height)).toBeLessThanOrEqual(1);
  expect((await page.locator('.catalogue-search-row').boundingBox())!.y-a.y).toBeGreaterThanOrEqual(16);
  await expect(head.locator('.active-filters-row')).toBeInViewport();
  await page.evaluate(y=>window.scrollTo({top:y+480,behavior:'instant'}),start);
  expect(Math.abs((await head.boundingBox())!.y-a.y)).toBeLessThanOrEqual(1);
  expect(Math.abs((await count.boundingBox())!.y-b.y)).toBeLessThanOrEqual(1);
  expect((await card.boundingBox())!.y).toBeLessThan(c.y-100);
  if(width>850){
   const sidebar=page.locator('.filter-sidebar');
   expect(Math.abs((await sidebar.boundingBox())!.y-a.height-8)).toBeLessThanOrEqual(2);
   await sidebar.getByRole('button',{name:'Área temática',exact:true}).click();
   const menu=page.locator('.filter-menu');await expect(menu).toBeVisible();
   await expect(menu.getByRole('button',{name:'Confirmar (0)'})).toBeInViewport();
   await page.keyboard.press('Escape');
  }else{
   await head.getByRole('button',{name:/Más filtros/}).click();
   await expect(page.getByRole('dialog',{name:'Filtrar cursos'})).toBeVisible();
   await page.getByRole('dialog').getByRole('button',{name:'Cerrar',exact:true}).click();
   await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  await expect(count.getByRole('button',{name:'Mapa'})).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
