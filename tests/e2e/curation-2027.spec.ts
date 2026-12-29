import {test,expect} from '@playwright/test';
test('curated 2027 courses, new sede and locality are visible across viewports',async({page})=>{
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos?anio=2027');
  await expect(page.locator('.results-heading p')).toHaveText('95 cursos encontrados');
  await page.goto('/#/cursos/actuacion-2027-12-a-18-anos');
  await expect(page.getByRole('heading',{name:'Actuación',exact:true,level:1})).toBeVisible();
  await expect(page.locator('.requirements-list')).toContainText('De 12 a 18 años');
  await expect(page.locator('.course-facts')).toContainText('64 horas');
  await page.getByRole('link',{name:'Ver institución',exact:true}).click();
  await expect(page.locator('.page-intro .institution-site')).toHaveText('E.E.S. TÉCNICA N° 7');
  await expect(page.locator('.address-value')).toContainText('Acevedo Nº1864 - Banfield');
  await expect(page.getByRole('link',{name:'Ver en el mapa'})).toHaveAttribute('href',/google\.com\/maps/);
  await page.goto('/#/cursos?anio=2027&localidad=Parque%20Bar%C3%B3n');
  await expect(page.locator('.results-heading p')).toHaveText('2 cursos encontrados');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});