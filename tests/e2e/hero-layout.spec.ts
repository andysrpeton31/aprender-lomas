import {test,expect} from '@playwright/test';

test('hero search and links stay grouped with a 24px gap and centered on desktop',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/');
  await page.evaluate(()=>document.fonts.ready);
  const tools=page.locator('.hero-tools');
  await expect(tools).toHaveCSS('row-gap','24px');
  const search=await tools.locator('.home-search-row').boundingBox();
  const links=await tools.locator('.hero-links').boundingBox();
  expect(search).not.toBeNull();expect(links).not.toBeNull();
  expect(Math.abs(links!.y-search!.y-search!.height-24)).toBeLessThanOrEqual(1);
  if(width>850){
   const hero=await page.locator('.hero-content').boundingBox(),group=await tools.boundingBox();
   expect(Math.abs(hero!.y+hero!.height/2-group!.y-group!.height/2)).toBeLessThanOrEqual(2);
  }
 }
});
