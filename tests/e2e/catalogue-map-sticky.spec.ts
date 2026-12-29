import {test,expect} from '@playwright/test';

test('course map fills the space below the sticky controls and cannot scroll away',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:844});
  await page.goto('/#/cursos?anio=todos&vista=mapa');
  const map=page.getByRole('region',{name:'Mapa de cursos'}),head=page.locator('.catalogue-search-head'),heading=page.locator('.results-heading');
  await expect(map).toBeVisible();
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await expect.poll(async()=>Math.abs((await head.boundingBox())!.y)).toBeLessThanOrEqual(2);
  const first=(await map.boundingBox())!,controls=(await heading.boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(controls.y+controls.height-1);
  expect(first.y+first.height).toBeLessThanOrEqual(845);
  expect(first.height).toBeGreaterThan(180);
  const scroll=await page.evaluate(()=>scrollY);
  await page.evaluate(()=>window.scrollBy({top:1000,behavior:'instant'}));
  expect(await page.evaluate(()=>scrollY)).toBe(scroll);
  expect(Math.abs((await map.boundingBox())!.y-first.y)).toBeLessThanOrEqual(1);
  await expect(heading.getByRole('button',{name:'Mapa'})).toHaveAttribute('aria-pressed','true');
  await heading.getByRole('button',{name:'Lista'}).click();
  await expect(page.locator('.site-footer')).toBeVisible();
  await expect(page.locator('.listing-grid .course-card').first()).toBeVisible();
 }
});
