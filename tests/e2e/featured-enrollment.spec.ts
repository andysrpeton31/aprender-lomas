import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../../src/data/catalog.json',import.meta.url),'utf8')) as {courses:{id:string;url:string}[];featured:string[]};

test('featured enrollment uses the shared ribbon on the title line across viewports',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  const course=catalog.courses.find(c=>catalog.featured.includes(c.url))!;
  await page.goto('/#/cursos/'+course.id);
  const card=page.locator('.enrollment-card'),heading=card.getByRole('heading',{name:'Inscripción',exact:true}),ribbon=card.locator('.featured-ribbon');
  await expect(ribbon).toHaveText('Destacado');
  await expect(ribbon).toHaveCSS('background-color','rgb(23, 104, 212)');
  await expect(ribbon).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(ribbon).toHaveCSS('font-size','15px');
  const [c,h,r]=await Promise.all([card.boundingBox(),heading.boundingBox(),ribbon.boundingBox()]);
  expect(Math.abs(c!.x+c!.width-r!.x-r!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(h!.y+h!.height/2-r!.y-r!.height/2)).toBeLessThanOrEqual(1);
  expect(r!.x-h!.x-h!.width).toBeGreaterThanOrEqual(7);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});

test('enrollment ribbon uses exactly the catalog featured flag',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 for(const course of catalog.courses.filter(c=>catalog.featured.includes(c.url))){
  await page.goto('/#/cursos/'+course.id);
  await expect(page.locator('.enrollment-card .featured-ribbon')).toHaveCount(1);
 }
 const nonFeatured=catalog.courses.find(c=>!catalog.featured.includes(c.url))!;
 await page.goto('/#/cursos/'+nonFeatured.id);
 await expect(page.locator('.enrollment-card .featured-ribbon')).toHaveCount(0);
});
