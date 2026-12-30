import {test,expect,type Locator,type Page} from '@playwright/test';

async function fitBelow(page:Page,anchor:Locator,room:number,gap:number){
 const box=(await anchor.boundingBox())!;
 await page.setViewportSize({width:page.viewportSize()!.width,height:Math.ceil(box.y+box.height+gap+50+room)});
}
async function checkUp(page:Page,anchor:Locator,panel:Locator,gap:number){
 await expect(panel).toHaveClass(/opens-up/);
 await expect.poll(async()=>{
  const a=(await anchor.boundingBox())!,p=(await panel.boundingBox())!;
  return Math.abs(a.y-p.y-p.height-gap);
 }).toBeLessThanOrEqual(2);
 expect((await panel.boundingBox())!.y).toBeGreaterThanOrEqual(49);
}
async function checkDown(page:Page,anchor:Locator,panel:Locator,gap:number){
 await expect(panel).toBeVisible();
 await expect.poll(async()=>{
  const a=(await anchor.boundingBox())!,p=(await panel.boundingBox())!;
  return Math.abs(p.y-a.y-a.height-gap);
 }).toBeLessThanOrEqual(2);
 await expect.poll(async()=>{
  const p=(await panel.boundingBox())!;
  return page.viewportSize()!.height-p.y-p.height;
 }).toBeGreaterThanOrEqual(49);
}

test('catalogue quick menus expand from the available edge and keep a viewport-safe height',async({page})=>{
 for(const width of [1440,1024,900]){
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const toolbar=page.locator('.catalogue-toolbar-controls');
  for(const name of ['Área temática','Localidad']){
   const trigger=toolbar.getByRole('button',{name,exact:true});
   await trigger.click();
   const panel=page.locator('.catalogue-quick-menu');
   await checkDown(page,trigger,panel,6);
   const a=(await trigger.boundingBox())!,p=(await panel.boundingBox())!;
   expect(Math.min(Math.abs(p.x-a.x),Math.abs(p.x+p.width-a.x-a.width))).toBeLessThanOrEqual(2);
   expect(p.x).toBeGreaterThanOrEqual(15);expect(p.x+p.width).toBeLessThanOrEqual(width-15);
   expect(p.width).toBeGreaterThanOrEqual(a.width-1);
   await page.keyboard.press('Escape');
  }
 }
});

test('advanced dropdown opens down and left from right edge, search and actions remain accessible',async({page})=>{
 for(const width of [1440,1024,900]){
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const trigger=page.locator('.catalogue-toolbar-controls').getByRole('button',{name:/Más filtros/});
  await trigger.click();
  const panel=page.locator('.catalogue-advanced-menu');
  await checkDown(page,trigger,panel,6);
  const a=(await trigger.boundingBox())!,p=(await panel.boundingBox())!;
  expect(Math.abs(p.x+p.width-a.x-a.width)).toBeLessThanOrEqual(2);
  expect(p.x).toBeGreaterThanOrEqual(15);
  expect(p.width).toBeGreaterThan(a.width*2);
  await expect(panel.getByRole('button',{name:/Ver resultados/})).toBeInViewport();
  await expect(panel.getByRole('searchbox',{name:'Buscar filtros'})).toBeInViewport();
  const options=panel.getByRole('group',{name:'Opciones de Área temática'});
  const [first,second]=await Promise.all([options.locator('.choice-option').nth(0).boundingBox(),options.locator('.choice-option').nth(1).boundingBox()]);
  expect(first!.y).toBeCloseTo(second!.y,0);expect(second!.x).toBeGreaterThan(first!.x);
  await panel.getByRole('searchbox',{name:'Buscar filtros'}).fill('gastronomía');
  await expect(panel.getByRole('checkbox',{name:'Gastronomía',exact:true})).toBeVisible();
  await panel.getByRole('checkbox',{name:'Gastronomía',exact:true}).check();
  await panel.getByRole('button',{name:/Ver resultados/}).click();
  await expect(page.getByRole('button',{name:'Quitar filtro Gastronomía'})).toBeVisible();
  await expect(panel).toHaveCount(0);
 }
});

for(const width of [1440,768,390]){
 test('autocomplete respects opening margin, normal cap, and internal keyboard scroll at '+width,async({page})=>{
  await page.setViewportSize({width,height:1100});await page.goto('/#/');
  const input=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
  const anchor=page.locator('.autocomplete-hero');
  const panel=page.locator('.autocomplete-panel');
  await input.fill('taller');
  await expect(panel.getByRole('option').nth(2)).toBeAttached();
  const cap=await panel.evaluate(el=>parseFloat(getComputedStyle(el).maxHeight));expect(cap).toBeGreaterThan(0);expect(cap).toBeLessThanOrEqual(width<=720?296:356);
  await input.press('Escape');
  await fitBelow(page,anchor,250,8);await input.click();
  await checkDown(page,anchor,panel,8);
  expect(await panel.evaluate(el=>el.scrollHeight>el.clientHeight)).toBeTruthy();
  const top=await anchor.evaluate(el=>el.getBoundingClientRect().top);
  await input.press('ArrowUp');
  await expect(panel.getByRole('option').last()).toHaveAttribute('aria-selected','true');
  expect(await panel.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  expect(Math.abs(await anchor.evaluate(el=>el.getBoundingClientRect().top)-top)).toBeLessThanOrEqual(2);
  const height=(await panel.boundingBox())!.height;
  await page.evaluate(()=>window.scrollBy(0,60));
  await expect.poll(async()=>Math.abs((await anchor.boundingBox())!.y-top+60)).toBeLessThanOrEqual(2);
  expect((await panel.boundingBox())!.height).toBeCloseTo(height,0);
  await input.press('Escape');await expect(panel).toHaveCount(0);
  await input.click();
  await checkDown(page,anchor,panel,8);
  expect(Math.abs((await panel.boundingBox())!.height-Math.min(height+60,cap))).toBeLessThanOrEqual(2);
  await input.press('Escape');
  await fitBelow(page,anchor,32,8);await input.click();
  await checkUp(page,anchor,panel,8);
 });
}

test('quick dropdown holds its opening height on page scroll and uses L search; load more appends institutions',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/cursos?anio=todos');
 const trigger=page.locator('.catalogue-toolbar-controls').getByRole('button',{name:'Área temática',exact:true});
 await trigger.click();const panel=page.locator('.catalogue-quick-menu');
 await expect(panel).toBeVisible();
 const opening=await panel.evaluate(el=>parseFloat(getComputedStyle(el).maxHeight));
 const h=(await panel.boundingBox())!.height;
 await page.evaluate(()=>window.scrollBy(0,100));
 await expect.poll(()=>panel.evaluate(el=>parseFloat(getComputedStyle(el).maxHeight))).toBe(opening);
 expect((await panel.boundingBox())!.height).toBeCloseTo(h,0);
 await expect(panel.getByRole('searchbox')).toHaveCSS('height','52px');
 await page.keyboard.press('Escape');await page.goto('/#/instituciones');
 const more=page.locator('.load-more').getByRole('button',{name:'Ver más'});
 await expect(page.locator('.directory-entry')).toHaveCount(12);
 await more.click();await expect(page.locator('.directory-entry')).toHaveCount(24);
 const filters=page.getByRole('button',{name:'Más filtros',exact:true});
 await expect(filters.locator('.filter-trigger-text')).toHaveCSS('font-weight','400');
 await filters.click();await expect(page.getByRole('region',{name:'Filtrar instituciones'}).getByRole('searchbox',{name:'Buscar filtros'})).toHaveCount(0);
});

for(const width of [1440,768,390])test('search icons sit at the right and share the exact vertical center of L inputs at '+width,async({page})=>{
 const check=async(input:Locator,icon:Locator)=>{
  await expect(input).toBeVisible();await expect(icon).toBeVisible();
  const geometry=await input.evaluate(el=>{const wrap=el.matches('.search-control')?el:el.parentElement!;const a=el.getBoundingClientRect(),b=wrap.querySelector('[data-icon=search]')!.getBoundingClientRect();return {centerDelta:Math.abs(a.y+a.height/2-b.y-b.height/2),rightInset:a.right-b.right}});
  expect(geometry.centerDelta).toBeLessThanOrEqual(1);
  expect(geometry.rightInset).toBeGreaterThanOrEqual(0);
  expect(geometry.rightInset).toBeLessThanOrEqual(16);
 };
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const control=page.locator('.catalogue-search .search-control');
  await check(control,control.locator('[data-icon=search]'));
  await page.locator('.catalogue-toolbar-controls').getByRole('button',{name:'Área temática',exact:true}).click();
  const options=page.getByRole('searchbox',{name:'Buscar opciones de Área temática'});
  await expect(options).toHaveCSS('height','52px');
  await check(options,options.locator('..').locator('[data-icon=search]'));
  await page.keyboard.press('Escape');
  if(width<=850)await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('.catalogue-toolbar-controls').getByRole('button',{name:'Más filtros',exact:true}).click();
  const advanced=page.getByRole('searchbox',{name:'Buscar filtros'});
  await expect(advanced).toHaveCSS('height','52px');
  await check(advanced,advanced.locator('..').locator('[data-icon=search]'));
  await page.keyboard.press('Escape');
  await expect(advanced).toHaveCount(0);
});
