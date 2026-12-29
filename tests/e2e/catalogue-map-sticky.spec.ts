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

test('map footer stays beneath the tallest content column, expanded or collapsed, at every scroll position',async({page})=>{
 for(const width of [1759,1440,1024,768,390,320]){
  await page.setViewportSize({width,height:814});
  await page.goto('/#/cursos?anio=todos&vista=mapa');
  const footer=page.locator('.site-footer'),map=page.locator('.course-results-map'),shell=page.locator('.catalogue-shell');
  const geometry=()=>page.evaluate(()=>{
   const bottom=(selector:string)=>document.querySelector(selector)?.getBoundingClientRect().bottom??-Infinity;
   const top=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect().top;
   return {footer:top('.site-footer'),map:bottom('.course-results-map'),note:bottom('.course-map-note'),sidebar:bottom('.filter-sidebar'),shell:bottom('.catalogue-shell'),height:document.querySelector('.catalogue-shell')!.getBoundingClientRect().height};
  });
  const verify=async()=>{
   for(const atBottom of [false,true]){
    await page.evaluate(bottom=>window.scrollTo({top:bottom?document.documentElement.scrollHeight:0,behavior:'instant'}),atBottom);
    const g=await geometry();
    expect(g.footer).toBeGreaterThanOrEqual(Math.max(g.map,g.note,g.sidebar)+15);
    expect(g.footer).toBeGreaterThanOrEqual(g.shell-1);
    if(atBottom)await expect(footer).toBeInViewport();
   }
  };
  await expect(map).toBeVisible();
  await verify();
  const collapsed=(await geometry()).height;
  const mapHeight=(await map.boundingBox())!.height;
  if(width>850){
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   const more=page.locator('.filter-sidebar').getByRole('button',{name:'Más filtros',exact:true});
   await more.click();
   await expect(more).toHaveAttribute('aria-expanded','true');
   await expect.poll(async()=> (await geometry()).height).toBeGreaterThan(collapsed);
   expect(Math.abs((await map.boundingBox())!.height-mapHeight)).toBeLessThanOrEqual(1);
   await verify();
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await more.click();
   await expect(more).toHaveAttribute('aria-expanded','false');
   await expect.poll(async()=>Math.abs((await shell.boundingBox())!.height-collapsed)).toBeLessThanOrEqual(1);
   expect(Math.abs((await map.boundingBox())!.height-mapHeight)).toBeLessThanOrEqual(1);
   await verify();
  }
 }
});
