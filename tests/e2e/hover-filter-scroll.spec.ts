import {test,expect} from '@playwright/test';

test('hover is the midpoint of idle and previous hover; selected and keyboard focus remain distinct',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/');
 const primary=page.locator('.employment-banner .employment-action');
 await expect(primary).toHaveCSS('background-color','rgb(23, 104, 212)');
 await primary.hover();
 await expect(primary).toHaveCSS('background-color','rgb(21, 95, 197)');
 await page.goto('/#/cursos?anio=todos');
 const card=page.locator('.listing-grid .card-surface').first();
 await page.mouse.move(0,0);
 await expect(card).toHaveCSS('background-color','rgb(255, 252, 241)');
 await card.hover();
 await expect(card).toHaveCSS('background-color','rgb(253, 248, 230)');
 await page.mouse.move(0,0);
 await page.keyboard.press('Tab');
 await card.focus();
 await expect(card).toHaveCSS('background-color','rgb(250, 243, 218)');
 await page.goto('/#/cursos?anio=todos');
 const selected=page.getByRole('button',{name:'Lista',exact:true});
 await expect(selected).toHaveCSS('background-color','rgb(23, 104, 212)');
 await selected.hover();
 await expect(selected).toHaveCSS('background-color','rgb(21, 95, 197)');
});

test('filters have inset scroll fades only where hidden content exists',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:540});
  await page.goto('/#/cursos?anio=todos');
  await page.getByRole('button',{name:/Más filtros/}).click();
  const scope=width>850?page.locator('.catalogue-advanced-menu'):page.getByRole('dialog',{name:'Filtrar cursos'});
  const frame=scope.locator('.filter-scroll-frame'),viewport=frame.locator('.filter-scroll-viewport');
  if(width<850)await scope.getByRole('button',{name:'Área temática',exact:true}).click();
  await viewport.evaluate(e=>e.scrollTop=0);
  await expect(frame).toHaveAttribute('data-scroll-top','false');
  await expect(frame).toHaveAttribute('data-scroll-bottom','true');
  expect(await viewport.evaluate(e=>e.scrollHeight>e.clientHeight)).toBeTruthy();
  expect(await viewport.evaluate(e=>getComputedStyle(e,'::-webkit-scrollbar').width)).toBe('4px');
  await viewport.evaluate(e=>e.scrollTop=(e.scrollHeight-e.clientHeight)/2);
  await expect(frame).toHaveAttribute('data-scroll-top','true');
  await expect(frame).toHaveAttribute('data-scroll-bottom','true');
  await expect.poll(()=>frame.evaluate(e=>getComputedStyle(e,'::before').opacity)).toBe('1');
  await expect.poll(()=>frame.evaluate(e=>getComputedStyle(e,'::after').opacity)).toBe('1');
  await viewport.evaluate(e=>e.scrollTop=e.scrollHeight);
  await expect(frame).toHaveAttribute('data-scroll-bottom','false');
  await expect(frame).toHaveAttribute('data-scroll-top','true');
 }
});

test('desktop advanced menu reserves scrollbar width without changing its content width',async({page})=>{
 for(const width of [1440,1024]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos?anio=todos');
  await page.getByRole('button',{name:/Más filtros/}).click();
  const panel=page.locator('.catalogue-advanced-menu'),viewport=panel.locator('.filter-scroll-viewport'),card=panel.locator('.course-near-card');
  await expect(viewport).toHaveCSS('scrollbar-gutter','stable');
  const before=(await card.boundingBox())!.width;
  await panel.getByRole('button',{name:'Área temática',exact:true}).click();
  const after=(await card.boundingBox())!.width;
  expect(Math.abs(after-before)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
 }
});
