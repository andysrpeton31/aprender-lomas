import {test,expect} from '@playwright/test';

test('map controls and map scroll naturally together in both catalogues',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:844});
  for(const route of ['cursos?anio=todos&vista=mapa','instituciones?vista=mapa']){
   await page.goto('/#/'+route);
   const map=page.locator('.course-results-map'),head=page.locator('.catalogue-search-head'),heading=page.locator('.results-heading'),footer=page.locator('.site-footer');
   await expect(map).toBeVisible();
   await expect(head).toHaveCSS('position','relative');
   await expect(heading).toHaveCSS('position','relative');
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   const initial=await Promise.all([head.boundingBox(),heading.boundingBox(),map.boundingBox()]);
   await page.evaluate(()=>window.scrollTo({top:450,behavior:'instant'}));
   const amount=await page.evaluate(()=>scrollY);
   expect(amount).toBeGreaterThan(0);
   const after=await Promise.all([head.boundingBox(),heading.boundingBox(),map.boundingBox()]);
   for(let i=0;i<initial.length;i++){
    expect(after[i]!.y).toBeCloseTo(initial[i]!.y-amount,0);
    expect(after[i]!.height).toBeCloseTo(initial[i]!.height,0);
   }
   await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   await expect(footer).toBeInViewport();
   await heading.getByRole('button',{name:'Lista'}).click();
   await expect(head).toHaveCSS('position','sticky');
   await expect(heading).toHaveCSS('position','sticky');
   await expect(page.locator('.listing-grid').first()).toBeVisible();
  }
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
