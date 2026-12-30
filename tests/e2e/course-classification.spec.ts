import {test,expect} from '@playwright/test';

for(const width of [1440,768,390,320]){
 test('course classification is separate in cards, details and filters '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos?anio=2027&educacion=Formal');
  await expect(page.locator('.results-heading p')).toHaveText('65 cursos encontrados');
  await expect(page.getByRole('button',{name:'Quitar filtro Formal'})).toBeVisible();
  await page.getByRole('button',{name:'Quitar filtro Formal'}).click();
  await expect(page.locator('.results-heading p')).toHaveText('95 cursos encontrados');
  await page.goto('/#/cursos?anio=2027&educacion=Formal&tipo=Secundaria%20T%C3%A9cnica');
  await expect(page.locator('.results-heading p')).toHaveText('24 cursos encontrados');
  await expect(page.locator('.course-card .formation-chip').first()).toHaveText('Secundaria Técnica');
  await page.locator('.course-card a').first().click();
  await expect(page.locator('.course-facts')).toContainText('Tipo de educación');
  await expect(page.locator('.course-facts')).toContainText('Formal');
  await expect(page.locator('.course-facts')).toContainText('Tipo de formación');
  await page.goto('/#/cursos/crianza-artificial-de-abejas-reinas-actividades-ag');
  await expect(page.locator('.course-facts')).toContainText('No formal');
  await expect(page.locator('.course-facts')).not.toContainText('Tipo de formación');
  await page.goto('/#/cursos/actuacion-2027-12-a-18-anos');
  await expect(page.locator('.course-facts')).not.toContainText('Tipo de educación');
  await expect(page.locator('.course-facts')).not.toContainText('Tipo de formación');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 });
}
