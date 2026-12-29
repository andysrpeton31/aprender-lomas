import {test,expect} from '@playwright/test';

test('home stats use their own photo backgrounds without overflowing at every viewport',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/');
  await page.evaluate(()=>document.fonts.ready);
  const cards=page.locator('.stat-grid .stat');
  await expect(cards).toHaveCount(3);
  for(const [kind,label,asset] of [
   ['courses','Cursos en el catálogo','cursos-catalogo'],
   ['institutions','Instituciones formativas','instituciones-formativas'],
   ['areas','Áreas temáticas','areas-tematicas'],
  ]){
   const card=page.locator('.stat--'+kind);
   await expect(card.locator('span')).toHaveText(label);
   await expect(card.locator('a')).toBeVisible();
   const result=await card.evaluate(async el=>{
    const style=getComputedStyle(el),rect=el.getBoundingClientRect();
    const imageUrl=style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
    const image=new Image();
    if(imageUrl){image.src=imageUrl;await image.decode()}
    const children=Array.from(el.querySelectorAll('strong,span,a')).map(node=>node.getBoundingClientRect());
    return {imageUrl,loaded:image.naturalWidth>0,gradient:style.backgroundImage.includes('linear-gradient'),contained:children.every(r=>r.left>=rect.left&&r.right<=rect.right+1&&r.bottom<=rect.bottom+1)};
   });
   expect(result.imageUrl).toContain(asset);
   expect(result.loaded).toBeTruthy();
   expect(result.gradient).toBeTruthy();
   expect(result.contained).toBeTruthy();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
