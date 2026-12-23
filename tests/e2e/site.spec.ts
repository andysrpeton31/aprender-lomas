import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const pkg=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8'));
const routes=['#/','#/cursos','#/cursos/crianza-artificial-de-abejas-reinas-actividades-ag','#/instituciones','#/instituciones/centrodeeducacionagrariaceandeg4-principal','#/areas','#/localidades','#/preguntas','#/biblioteca','#/tutoriales','#/universidad','#/404'];
for(const width of [1440,768,390,320]){
 test('internal pages fit viewport '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of routes){
   await page.goto('/'+route,{waitUntil:'domcontentloaded'});
   await expect(page.locator('main h1')).toBeVisible();
   const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
   expect(fits,route).toBeTruthy();
  }
  expect(errors).toEqual([]);
 });
}
test('course search, course details, internal institution and missing route',async({page})=>{
 await page.goto('/#/cursos',{waitUntil:'domcontentloaded'});
 await page.getByRole('searchbox').fill('Crianza Artificial de Abejas Reinas');
 await expect(page.getByText('1 curso encontrado',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Ver curso',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Crianza Artificial de Abejas Reinas',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Duración del estudio'})).toBeVisible();
 await expect(page.locator('.detail-section').getByText('30.0 horas',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Ver institución',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Centro de Educación Agraria (CEA) N° 4 Principal',exact:true})).toBeVisible();
 await page.goto('/#/cursos/no-existe',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Página no encontrada'})).toBeVisible();
});
test('search empty state and filter reset',async({page})=>{
 await page.goto('/#/cursos',{waitUntil:'domcontentloaded'});
 await page.getByRole('searchbox').fill('zzzz-no-course-12345');
 await expect(page.getByRole('heading',{name:'No encontramos cursos'})).toBeVisible();
 await page.getByRole('button',{name:'Limpiar filtros'}).first().click();
 await expect(page.getByText('526 cursos encontrados')).toBeVisible();
});
test('recovered course description, requirements and institution data',async({page})=>{
 await page.goto('/#/cursos/cultivo-de-hongos-comestibles-actividades-agropecu',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Acerca del curso'})).toBeVisible();
 await expect(page.getByText(/manejo de sustratos/)).toBeVisible();
 await expect(page.getByText(/alto valor nutricional/)).toBeVisible();
 await expect(page.getByRole('heading',{name:'Requisitos mínimos de acceso'})).toBeVisible();
 await expect(page.getByText('Primaria ó EGB Terminada.',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'@cfl411',exact:true})).toHaveAttribute('href','https://www.instagram.com/cfl411');
 await page.getByRole('link',{name:'Ver institución',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Datos de contacto'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Cultivo de Hongos Comestibles - 2026',exact:true})).toBeVisible();
});

test('version, grid, featured cards and mobile menu',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('navigation',{name:'Navegación principal'}).getByText(pkg.version,{exact:true})).toBeVisible();
 const box=await page.locator('.nav-inner').boundingBox();expect(box?.width).toBe(1200);expect(box?.x).toBe(120);
 const card=page.locator('.course-card').first();await expect(card.getByText('Destacado',{exact:true})).toBeVisible();
 const chip=await card.locator('.featured-chip').boundingBox(), action=await card.locator('.course-link').boundingBox();
 expect(Math.abs((chip!.x+chip!.width)-(action!.x+action!.width))).toBeLessThan(1);
 await expect(card.locator('.course-link')).toHaveText('Ver curso');
 await page.setViewportSize({width:390,height:900});
 await expect(page.getByRole('button',{name:'Abrir menú'})).toBeVisible();
 await page.getByRole('button',{name:'Abrir menú'}).click();
 await expect(page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Cursos',exact:true})).toBeVisible();
});
