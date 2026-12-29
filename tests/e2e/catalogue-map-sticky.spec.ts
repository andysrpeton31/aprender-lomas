import {test,expect} from '@playwright/test';

test('course map fills the space below the sticky controls and retains an accessible footer',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:844});
  await page.goto('/#/cursos?anio=todos&vista=mapa');
  const map=page.getByRole('region',{name:'Mapa de cursos'}),head=page.locator('.catalogue-search-head'),heading=page.locator('.results-heading'),footer=page.locator('.site-footer');
  await expect(map).toBeVisible();
  await expect(footer).toBeVisible();
  const workspace=await head.evaluate(e=>e.getBoundingClientRect().top+scrollY);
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

test('map footer stays beneath map and note; overlay never resizes the map',async({page})=>{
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
   const more=page.locator('.catalogue-toolbar-controls').getByRole('button',{name:'Más filtros',exact:true});
   await more.click();
   await expect(more).toHaveAttribute('aria-expanded','true');
   await expect(page.getByRole('region',{name:'Filtrar cursos'})).toBeVisible();
   await expect.poll(async()=>Math.abs((await geometry()).height-collapsed)).toBeLessThanOrEqual(1);
   expect(Math.abs((await map.boundingBox())!.height-mapHeight)).toBeLessThanOrEqual(1);
   await page.keyboard.press('Escape');
   await expect(more).toHaveAttribute('aria-expanded','false');
   await expect.poll(async()=>Math.abs((await shell.boundingBox())!.height-collapsed)).toBeLessThanOrEqual(1);
   expect(Math.abs((await map.boundingBox())!.height-mapHeight)).toBeLessThanOrEqual(1);
   await verify();
  }
 }
});

test('map results header is sticky in both catalogues and footer remains in flow',async({page})=>{
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:900});
  for(const route of ['cursos?anio=todos&vista=mapa','instituciones?vista=mapa']){
   await page.goto('/#/'+route);
   const heading=page.locator('.results-heading'),head=page.locator('.catalogue-search-head'),map=page.locator('.course-results-map');
   await expect(map).toBeVisible();await expect(heading).toHaveCSS('position','sticky');
   await expect(head).toHaveCSS('position','sticky');
   const initial=(await map.boundingBox())!.height;
   await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   await expect(page.locator('.site-footer')).toBeInViewport();
   expect((await map.boundingBox())!.height).toBeCloseTo(initial,0);
  }
 }
});
