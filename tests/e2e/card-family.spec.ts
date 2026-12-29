import {test,expect} from '@playwright/test';

const course='cursos/crianza-artificial-de-abejas-reinas-actividades-ag';
const institution='instituciones/centrodeeducacionagrariaceandeg4-principal';
const base='instituciones/centrodeeducacionagrariaceandeg4-principal';
test('entity card families share title, surface, CTA, grid and semantics on all viewports',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  const padding=width<=720?'16px':'24px',title=width<=720?'21px':'23px';
  const fullColumns=width>=1100?3:width>720?2:1;
  const check=async(card:ReturnType<typeof page.locator>)=>{
   await expect(card).toHaveCSS('background-color','rgb(255, 252, 241)');
   await expect(card).toHaveCSS('border-radius','16px');
   await expect(card).toHaveCSS('padding-top','24px');await expect(card).toHaveCSS('padding-bottom','24px');
   await expect(card).toHaveCSS('padding-left',padding);await expect(card).toHaveCSS('gap','12px');
   await expect(card.locator('h3').first()).toHaveCSS('font-size',title);
   const action=card.locator('.card-action').first();await expect(action).toHaveCSS('font-size','14px');await expect(action).toHaveCSS('font-weight','700');await expect(action).toHaveCSS('color','rgb(23, 104, 212)');
   expect(await action.evaluate(e=>getComputedStyle(e).borderTopWidth)).toBe('0px');
   const a=(await action.boundingBox())!,b=(await card.boundingBox())!;expect(b.y+b.height-a.y-a.height).toBeGreaterThanOrEqual(23);
  };
  const grid=async(selector:string)=>{const el=page.locator(selector).first();await expect(el).toHaveCSS('gap','16px');expect((await el.evaluate(e=>getComputedStyle(e).gridTemplateColumns)).split(' ').length).toBe(fullColumns)};
  await page.goto('/#/');await grid('.course-grid');await grid('.area-grid');
  await check(page.locator('.course-card .editorial-surface').first());await check(page.locator('.area-card .editorial-surface').first());
  const home=page.locator('[data-card-variant="carousel"]').nth(1);await check(home);
  const image=await home.locator('img').getAttribute('src'),name=await home.locator('h3').textContent();
  await expect(home.locator('.institution-site')).toHaveCount(0);
  await page.goto('/#/instituciones');
  await page.getByRole('combobox',{name:'Buscar institución'}).fill(name!);await page.keyboard.press('Escape');
  const directory=page.locator('[data-card-variant="directory"]').filter({has:page.locator('h3',{hasText:name!})}).first();
  await check(directory);await expect(directory.locator('img')).toHaveAttribute('src',image!);await expect(directory.locator('.institution-site')).toHaveCount(0);
  await page.goto('/#/'+course);const side=page.locator('.institution-context');await check(side);
  await expect(side.locator('.institution-context-link')).toHaveAttribute('href','#/'+base);
  await expect(side.locator('.institution-site')).toHaveText('SEDE PRINCIPAL');
  await grid('.course-section .course-grid');
  await page.goto('/#/'+institution);await grid('.course-grid');await check(page.locator('.course-card .editorial-surface').first());
  await page.goto('/#/localidades');await grid('.resource-grid');const locality=page.locator('.locality-card .editorial-surface').first();await check(locality);await expect(locality.locator('[data-icon="location_on"]')).toHaveCount(1);
  await page.goto('/#/areas');await grid('.area-grid');await check(page.locator('.area-card .editorial-surface').first());
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});

test('institution search formats site suffix in uppercase without losing original matches',async({page})=>{
 await page.goto('/#/instituciones');const search=page.getByRole('combobox',{name:'Buscar institución'});
 await search.fill('subsede adic');const choice=page.getByRole('option').filter({hasText:'SUBSEDE ADIC'}).first();
 await expect(choice).toBeVisible();await choice.click();await expect(page.locator('.page-intro .institution-site')).toHaveText('SUBSEDE ADIC');
});
