import {test,expect,type Locator,type Page} from '@playwright/test';

async function fitBelow(page:Page,anchor:Locator,room:number,gap:number){
 const box=(await anchor.boundingBox())!;
 // Change viewport height instead of moving the anchor off screen.
 await page.setViewportSize({width:page.viewportSize()!.width,height:Math.ceil(box.y+box.height+gap+50+room)});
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

test('desktop dropdown prioritizes below over larger space above and resizes to a 50px bottom margin',async({page})=>{
 await page.setViewportSize({width:1440,height:1200});
 await page.goto('/#/cursos?anio=todos');
 const area=page.getByRole('button',{name:'Área temática',exact:true});
 await area.scrollIntoViewIfNeeded();
 await area.click();
 const panel=page.locator('.filter-menu');
 await checkDown(page,area,panel,6);
 const initial=(await panel.boundingBox())!.height;
 expect(initial).toBeGreaterThan(360);
 await fitBelow(page,area,220,6);
 await checkDown(page,area,panel,6);
 await expect.poll(async()=>Math.abs((await panel.boundingBox())!.height-220)).toBeLessThanOrEqual(2);
 expect(await panel.locator('.choice-options').evaluate(el=>el.scrollHeight>el.clientHeight)).toBeTruthy();
 await expect(panel.getByRole('button',{name:'Confirmar (0)'})).toBeInViewport();
 await fitBelow(page,area,100,6);
 await checkDown(page,area,panel,6);
 await expect(panel).toHaveClass(/compact-menu/);
 expect(await panel.evaluate(el=>el.scrollHeight>el.clientHeight)).toBeTruthy();
 await panel.getByRole('button',{name:'Limpiar',exact:true}).click();
 await fitBelow(page,area,12,6);
 await expect(panel).toHaveClass(/opens-up/);
 await expect.poll(async()=>{
  const a=(await area.boundingBox())!,p=(await panel.boundingBox())!;
  return Math.abs(a.y-(p.y+p.height)-6);
 }).toBeLessThanOrEqual(2);
 await page.keyboard.press('Escape');
 await expect(panel).toHaveCount(0);
});

for(const width of [1440,768,390]){
 test('autocomplete respects the 50px viewport margin and keeps options accessible at '+width,async({page})=>{
  await page.setViewportSize({width,height:1100});
  await page.goto('/#/');
  const input=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
  const anchor=page.locator('.autocomplete-hero');
  await input.fill('taller');
  const panel=page.locator('.autocomplete-panel');
  await expect(panel.getByRole('option').nth(2)).toBeAttached();
  await fitBelow(page,anchor,130,8);
  await checkDown(page,anchor,panel,8);
  expect(await panel.evaluate(el=>el.scrollHeight>el.clientHeight)).toBeTruthy();
  const top=await anchor.evaluate(el=>el.getBoundingClientRect().top);
  await input.press('ArrowUp');
  await expect(panel.getByRole('option').last()).toHaveAttribute('aria-selected','true');
  expect(await panel.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  expect(Math.abs(await anchor.evaluate(el=>el.getBoundingClientRect().top)-top)).toBeLessThanOrEqual(2);
  await input.press('Escape');
  await expect(panel).toHaveCount(0);
 });
}
