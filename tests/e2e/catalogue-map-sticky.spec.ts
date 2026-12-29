import {test,expect} from '@playwright/test';

test('course map fills the space below the sticky controls and retains an accessible footer',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:844});
  await page.goto('/#/cursos?anio=todos&vista=mapa');
  const map=page.getByRole('region',{name:'Mapa de cursos'}),head=page.locator('.catalogue-search-head'),heading=page.locator('.results-heading'),footer=page.locator('.site-footer');
  await expect(map).toBeVisible();
  await expect(footer).toBeVisible();
  const workspace=await page.locator('.catalogue-shell').evaluate(e=>e.getBoundingClientRect().top+scrollY);
  await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),workspace);
  await expect.poll(async()=>Math.abs((await head.boundingBox())!.y)).toBeLessThanOrEqual(2);
  const first=(await map.boundingBox())!,controls=(await heading.boundingBox())!;
  expect(first.y).toBeGreaterThanOrEqual(controls.y+controls.height-1);
  expect(first.y+first.height).toBeLessThanOrEqual(845);
  expect(first.height).toBeGreaterThan(180);
  await expect(heading.getByRole('button',{name:'Mapa'})).toHaveAttribute('aria-pressed','true');
  // The footer is below the map workspace, not suppressed.
  await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
  await expect(footer).toBeInViewport();
  expect(Math.abs((await map.boundingBox())!.height-first.height)).toBeLessThanOrEqual(1);
  await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),workspace);
  await expect.poll(async()=>Math.abs((await map.boundingBox())!.y-first.y)).toBeLessThanOrEqual(1);
  await heading.getByRole('button',{name:'Lista'}).click();
  await expect(footer).toBeVisible();
  await expect(page.locator('.listing-grid .course-card').first()).toBeVisible();
 }
});
