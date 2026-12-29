import {test,expect} from '@playwright/test';
const site='centrodeeducacionagrariaceandeg4-principal';
const file='sede-1-2.webp';
for(const width of [1440,768,390]){
 test('institution illustration remains consistent in home, directory and details at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  const check=async(selector:string)=>{
   const figure=page.locator(selector).first();
   await figure.scrollIntoViewIfNeeded();
   await expect(figure.locator('img')).toHaveAttribute('src',new RegExp('instituciones/'+file+'$'));
   await expect(figure.locator('figcaption')).toHaveText('Imagen ilustrativa (IA)');
   await expect.poll(()=>figure.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
   expect(await figure.evaluate(el=>el.getBoundingClientRect().width<=innerWidth)).toBe(true);
  };
  await page.goto('/#/');
  await check('.institution-card:has(a[href="#/instituciones/'+site+'"]) .institution-photo');
  await page.goto('/#/instituciones');
  await page.getByRole('combobox',{name:'Buscar institución'}).fill('Centro de Educación Agraria');await page.keyboard.press('Escape');
  await check('.directory-entry:has(a[href="#/instituciones/'+site+'"]) .institution-photo');
  await page.goto('/#/instituciones/'+site);
  await check('.institution-detail .institution-photo');
  await page.goto('/#/cursos/crianza-artificial-de-abejas-reinas-actividades-ag');
  await check('.side-card .institution-photo');
 });
}
