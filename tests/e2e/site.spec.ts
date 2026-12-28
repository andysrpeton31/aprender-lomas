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
 await page.goto('/#/cursos?anio=todos',{waitUntil:'domcontentloaded'});
 await page.getByRole('combobox',{name:'Buscar por curso o tema'}).fill('Crianza Artificial de Abejas Reinas');
 await expect(page.getByText('1 curso encontrado',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Crianza Artificial de Abejas Reinas',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Crianza Artificial de Abejas Reinas',exact:true})).toBeVisible();
 await expect(page.locator('.course-facts').getByText('Duración del estudio',{exact:true})).toBeVisible();
 await expect(page.locator('.detail-section').getByText('30 horas',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Ver institución',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Centro de Educación Agraria (CEA) N° 4',exact:true})).toBeVisible();
 await page.goto('/#/cursos/no-existe',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Página no encontrada'})).toBeVisible();
});
test('search empty state and filter reset',async({page})=>{
 await page.goto('/#/cursos?anio=todos',{waitUntil:'domcontentloaded'});
 await page.getByRole('combobox',{name:'Buscar por curso o tema'}).fill('zzzz-no-course-12345');
 await expect(page.getByRole('heading',{name:'No encontramos cursos'})).toBeVisible();
 await page.getByRole('button',{name:'Limpiar filtros'}).first().click();
 await expect(page.getByText('532 cursos encontrados')).toBeVisible();
});
test('recovered course description, requirements and institution data',async({page})=>{
 await page.goto('/#/cursos/cultivo-de-hongos-comestibles-actividades-agropecu',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('heading',{name:'Acerca del curso'})).toBeVisible();
 if(await page.getByRole('button',{name:'Ver más',exact:true}).count())await page.getByRole('button',{name:'Ver más',exact:true}).click();
 await expect(page.getByText(/manejo de sustratos/)).toBeVisible();
 await expect(page.getByText(/alto valor nutricional/)).toBeVisible();
 await expect(page.getByRole('heading',{name:'Requisitos mínimos de acceso'})).toBeVisible();
 await expect(page.getByText('Primaria o EGB completa',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Contactar a la institución'}).click();
 await expect(page.getByRole('region',{name:'Contactar a la institución'}).getByRole('link',{name:'Instagram',exact:true})).toHaveAttribute('href','https://www.instagram.com/cfl411');
 await page.keyboard.press('Escape');
 await page.getByRole('link',{name:'Ver institución',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Datos de contacto'})).toBeVisible();
 await expect(page.getByRole('link',{name:'Cultivo de Hongos Comestibles',exact:true})).toBeVisible();
});

test('version, grid, featured cards and mobile menu',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('navigation',{name:'Navegación principal'}).getByText(pkg.version,{exact:true})).toBeVisible();
 const box=await page.locator('.nav-inner').boundingBox();expect(box?.width).toBe(1200);expect(box?.x).toBe(120);
 const card=page.locator('.course-card').first();await expect(card.getByText('Destacado',{exact:true})).toBeVisible();
 const ribbon=await card.locator('.featured-ribbon').boundingBox(), action=await card.locator('.course-link').boundingBox();
 const surface=await card.locator(".course-card-link").boundingBox();expect(ribbon!.x+ribbon!.width).toBeCloseTo(surface!.x+surface!.width,0);expect(action!.x-surface!.x).toBe(24);
 await expect(card.locator('.course-link')).toHaveText('Ver curso');
 const cardLink=card.locator('.course-card-link');await expect(cardLink).toHaveCSS('background-color','rgb(255, 252, 241)');await cardLink.hover();await expect(cardLink).toHaveCSS('background-color','rgb(250, 243, 218)');
 await expect(card.locator('.course-link')).toHaveCSS('text-decoration-line','underline');
 await expect(card.locator('.category-label')).toHaveCSS('color','rgb(86, 97, 112)');
 await page.setViewportSize({width:390,height:900});
 await expect(page.getByRole('button',{name:'Abrir menú'})).toBeVisible();
 await page.getByRole('button',{name:'Abrir menú'}).click();
 await expect(page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Cursos',exact:true})).toBeVisible();
});

test('home autocomplete handles typos, result types, navigation and dismissal',async({page})=>{
 await page.goto('/#/',{waitUntil:'domcontentloaded'});
 const search=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
 const list=page.getByRole('listbox',{name:'Coincidencias de búsqueda'});
 await search.fill('ga');await expect(list).toHaveCount(0);
 await search.fill('gastrnomia');
 await expect(list.getByRole('option').first()).toContainText('Gastronomía');
 await expect(list.getByRole('option').first()).toContainText('Categoría');
 await search.press('ArrowDown');await expect(list.getByRole('option').first()).toHaveAttribute('aria-selected','true');
 await search.press('Enter');await expect(page.getByRole('heading',{name:'Gastronomía',exact:true})).toBeVisible();
 await page.goto('/#/');await search.fill('banfiled');
 await expect(list.getByRole('option').first()).toContainText('Lugar · Localidad');
 await list.getByRole('option').first().click();
 await expect(page).toHaveURL(/localidad=Banfield/);
 await page.goto('/#/');await search.fill('cfl 411');
 await expect(list.getByRole('option').first()).toContainText('Lugar · Institución');
 await list.getByRole('option').first().click();await expect(page).toHaveURL(/#\/instituciones\//);
 await page.goto('/#/');await search.fill('hognos');
 await expect(list.getByRole('option').first()).toContainText('Curso');
 await search.press('Escape');await expect(list).toHaveCount(0);
 await search.fill('xxxzzznomatch');await expect(page.getByText('No encontramos coincidencias. Probá con otra palabra.')).toBeVisible();
 await page.getByRole('button',{name:'Limpiar búsqueda'}).click();await expect(search).toHaveValue('');
 await search.fill('orquideas');await list.getByRole('option').first().click();
 await expect(page.getByRole('heading',{name:/Cultivo de Orquídeas/})).toBeVisible();
});
for(const width of [390,320]){
 test('autocomplete and address card fit mobile '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.goto('/#/');
  const search=page.getByRole('combobox',{name:'Buscar un curso o una temática'});
  await search.fill('hognos');
  const panel=page.locator('.autocomplete-panel');
  await expect(panel).toBeVisible();
  const box=await panel.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width);
  await expect(page.locator('.autocomplete-kind-symbol').first()).toBeVisible();
  await page.goto('/#/cursos/taller-narracion-oral-virtual-programa-unite-5325');
  const address=page.getByRole('region',{name:'Dirección de la institución'});
  await expect(address.getByText('Camino de Cintura y Juan XXIII NºS/N - Lomas de Zamora')).toBeVisible();
  await expect(address.getByRole('region',{name:'Ubicación de la institución'})).toBeVisible();
  await expect(address.getByRole('link',{name:'Ver en el mapa'})).toHaveAttribute('href',/openstreetmap.org\/\?mlat=/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 });
}
test('featured ribbon is present and the hero uses three distinct Material Symbols',async({page})=>{
 await page.goto('/#/');
 await expect(page.locator('.hero-links .material-symbols-outlined')).toHaveCount(3);
 await expect(page.locator('.hero-links a [data-icon=location_on]')).toHaveCount(1);
 await expect(page.locator('.hero-links a [data-icon=school]')).toHaveCount(1);
 await expect(page.locator('.hero-links a [data-icon=map]')).toHaveCount(1);
 await expect(page.locator('main a [data-icon=arrow_forward]')).toHaveCount(0);
 const ribbon=page.locator('.featured-ribbon').first();
 await expect(ribbon).toHaveText('Destacado');await expect(ribbon.locator('[data-icon]')).toHaveCount(0);
 await expect(ribbon).toHaveCSS('color','rgb(255, 255, 255)');
 await expect(ribbon).toHaveCSS('background-color','rgb(23, 104, 212)');
 await expect(ribbon).toHaveCSS('clip-path',/^polygon/);
 await page.locator('.area-card .text-link').first().hover();
 expect(await page.locator('.area-card .text-link').first().evaluate(el=>getComputedStyle(el).textDecorationLine)).toBe('underline');
});

test('course detail collapses long description, structures requirements and keeps address to the left',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/cursos/taller-narracion-oral-virtual-programa-unite-5325');
 const desc=page.locator('.description-preview');await expect(desc).toBeVisible();
 expect(await desc.evaluate(el=>el.clientHeight<=parseFloat(getComputedStyle(el).lineHeight)*3+1)).toBeTruthy();
 const expand=page.getByRole('button',{name:'Ver más',exact:true});await expect(expand).toBeVisible();await expand.click();
 await expect(page.locator('.description-full')).toBeVisible();await page.getByRole('button',{name:'Ver menos'}).click();await expect(desc).toBeVisible();
 const req=page.locator('.requirements-list');await expect(req.locator('li')).toHaveCount(4);await expect(req.getByText('Acceso a internet')).toBeVisible();
 await expect(req.locator('.requirement-icon')).toHaveCount(4);
 const copy=await page.locator('.address-copy').boundingBox(),map=await page.locator('.address-map-card').boundingBox();expect(copy!.x+copy!.width).toBeLessThan(map!.x);
 await expect(page.getByText('Consultar ficha oficial')).toHaveCount(0);
 await page.setViewportSize({width:320,height:900});
 const crumb=page.getByRole('navigation',{name:'Ruta de navegación'});
 expect(await crumb.evaluate(el=>el.clientHeight<=24)).toBeTruthy();
});

test('desktop custom multi-select combines filters and exposes removable active chips',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/cursos?anio=todos');
 const area=page.getByRole('button',{name:'Área temática',exact:true});await expect(area.locator('span').first()).toHaveCSS('font-weight','400');await area.click();
 await expect(page.locator('.filter-menu')).toBeVisible();await expect(page.locator('.filter-sheet-layer')).toHaveCount(0);
 const tb=await area.boundingBox(),mb=await page.locator('.filter-menu').boundingBox();expect(mb!.x).toBeCloseTo(tb!.x,0);expect(mb!.width).toBeCloseTo(tb!.width,0);
 await page.keyboard.press('Escape');await expect(page.locator('.filter-menu')).toHaveCount(0);await expect(area).toBeFocused();await area.click();
 await page.getByRole('checkbox',{name:'Gastronomía',exact:true}).check();
 await page.getByRole('checkbox',{name:'Informática',exact:true}).check();
 await page.getByRole('button',{name:'Confirmar (2)',exact:true}).click();await expect(area).toContainText('2 seleccionadas');await expect(area.locator('span').first()).toHaveCSS('font-weight','700');
 await expect(page.getByRole('button',{name:'Quitar filtro Gastronomía'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Quitar filtro Informática'})).toBeVisible();
 await page.getByRole('button',{name:'Localidad',exact:true}).click();
 await page.getByRole('radio',{name:'Banfield',exact:true}).click();
 await expect(page.getByRole('button',{name:'Localidad',exact:true})).toContainText('Banfield');await expect(page.getByRole('button',{name:'Localidad',exact:true}).locator('span').first()).toHaveCSS('font-weight','700');
 await expect(page.getByRole('button',{name:'Quitar filtro Banfield'})).toBeVisible();
 await page.getByRole('button',{name:'Quitar filtro Gastronomía'}).click();
 await expect(page.getByRole('button',{name:'Quitar filtro Gastronomía'})).toHaveCount(0);
 await page.getByRole('button',{name:'Limpiar filtros'}).first().click();await expect(page.getByText('532 cursos encontrados')).toBeVisible();
 const card=page.locator('.course-card-link').first();await expect(card).toHaveCSS('background-color','rgb(255, 252, 241)');await card.hover();await expect(card).toHaveCSS('background-color','rgb(250, 243, 218)');
 const pagination=page.locator('.page-index .button').first();const b=await pagination.boundingBox();expect(b!.width).toBe(b!.height);
 await card.click();await expect(page).toHaveURL(/#\/cursos\//);
});
test('mobile filters drawer applies selections, cancels drafts and follows a drag',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto('/#/cursos?anio=todos');
 await expect(page.locator('.filter-sidebar')).toHaveCount(0);
 await page.getByRole('button',{name:'Más filtros',exact:true}).click();const drawer=page.getByRole('dialog',{name:'Filtrar cursos'});
 await expect(drawer).toBeVisible();await drawer.getByRole('button',{name:'Área temática',exact:true}).click();
 await drawer.getByRole('checkbox',{name:'Gastronomía',exact:true}).check();
 await drawer.getByRole('checkbox',{name:'Informática',exact:true}).check();
 await drawer.getByRole('button',{name:'Localidad',exact:true}).click();
 await drawer.getByRole('radio',{name:'Banfield',exact:true}).check();
 await drawer.getByRole('button',{name:/Ver resultados/}).click();
 await expect(drawer).toHaveCount(0);await expect(page.getByRole('button',{name:'Más filtros (3)'})).toBeVisible();
 await page.getByRole('button',{name:'Más filtros (3)'}).click();await expect(drawer).toBeVisible();
 const handle=drawer.getByRole('button',{name:'Deslizá hacia abajo para cerrar'});await expect(handle).toBeVisible();
 await page.waitForTimeout(300);const b=await handle.boundingBox();await page.mouse.move(b!.x+b!.width/2,b!.y+b!.height/2);
 await page.mouse.down();await page.mouse.move(b!.x+b!.width/2,b!.y+b!.height/2+90,{steps:5});
 expect(await drawer.evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(180);
 await page.mouse.move(b!.x+b!.width/2,b!.y+b!.height/2+220,{steps:4});await page.mouse.up();await expect(drawer).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Más filtros (3)'})).toBeVisible();
});

test('footer separates navigation and municipal identity at all breakpoints',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  const footer=page.locator('.site-footer'),grid=footer.locator('.footer-grid'),bar=footer.locator('.footer-municipal');
  const brand=grid.locator('.footer-brand'),logo=bar.locator('.municipal-mark');
  const explore=grid.getByRole('navigation',{name:'Explorá'}),info=grid.getByRole('navigation',{name:'Información'});
  await expect(brand).toBeVisible();await expect(logo).toBeVisible();await expect(grid.locator('.municipal-mark')).toHaveCount(0);
  expect(await footer.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(240, 248, 255)');
  expect(await bar.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe('rgb(194, 226, 247)');
  await expect(footer).toHaveCSS('background-image','none');
  await expect(bar.locator('p')).toHaveCSS('color','rgb(11, 40, 80)');
  await expect(logo.locator('img').first()).toHaveCSS('filter',/brightness\(0\)/);
  const [b,m,g,r,e,i]=await Promise.all([brand.boundingBox(),logo.boundingBox(),grid.boundingBox(),bar.boundingBox(),explore.boundingBox(),info.boundingBox()]);
  expect(Math.abs(b!.width*.59-m!.width)).toBeLessThan(2);
  expect(Math.abs(r!.y-g!.y-g!.height)).toBeLessThan(2);
  expect(m!.y).toBeGreaterThan(g!.y+g!.height);
  expect(await footer.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  if(width>720){expect(Math.abs(b!.y-e!.y)).toBeLessThan(2);expect(Math.abs(e!.y-i!.y)).toBeLessThan(2);expect(e!.x).toBeGreaterThan(b!.x);expect(i!.x).toBeGreaterThan(e!.x)}
  else{expect(e!.y).toBeGreaterThan(b!.y+b!.height);if(width<360){expect(i!.y).toBeGreaterThan(e!.y+e!.height)}else{expect(Math.abs(e!.y-i!.y)).toBeLessThan(2);expect(i!.x).toBeGreaterThan(e!.x)}}
  const images=await footer.locator('img').evaluateAll(els=>els.every(el=>el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0));expect(images).toBe(true);
  await expect(explore.getByRole('link',{name:'Cursos',exact:true})).toHaveAttribute('href','#/cursos');
  await expect(info.getByRole('link',{name:'Preguntas frecuentes'})).toHaveAttribute('href','#/preguntas');
 }
});

test('course cost differentiates explicit UniTE no fee from unpublished information',async({page})=>{
 await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');
 const missing=page.locator('.enrollment-facts .cost-not-published');
 await expect(missing).toHaveText('No informado. Consultá con la institución.');
 await expect(missing).toHaveCSS('color','rgb(172, 29, 55)');
 await page.goto('/#/cursos/cultivo-de-orquideas-i-programa-unite-1532');
 const cost=page.locator('.enrollment-facts dd').first();
 await expect(cost).toHaveText('No arancelado (programa UniTE)');
 await expect(cost).toHaveAttribute('title',/no arancelado/);
 await expect(page.locator('.enrollment-facts .cost-not-published')).toHaveCount(0);
});

test('help center filters by category, tolerates typos and handles empty results',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});await page.goto('/#/preguntas');
  const main=page.locator('main'),categories=main.locator('.help-categories'),questions=main.locator('.help-accordion details');
  await expect(main.getByRole('heading',{name:'¿En qué podemos ayudarte?'})).toBeVisible();
  await expect(categories.getByRole('button')).toHaveCount(4);
  await expect(questions).toHaveCount(15);
  await expect(questions.first()).toHaveAttribute('open','');
  await questions.first().locator('summary').click();await expect(questions.first()).not.toHaveAttribute('open','');
  const mode=categories.getByRole('button',{name:/Modalidad y cursada/});
  await mode.click();await expect(mode).toHaveAttribute('aria-pressed','true');await expect(questions).toHaveCount(3);
  await main.getByRole('button',{name:'Ver todas',exact:true}).click();await expect(questions).toHaveCount(15);
  const search=main.getByRole('searchbox',{name:'¿Qué necesitás saber?'});
  await search.fill('inscrpcion');await expect(main.getByRole('status')).toContainText('resultado');
  await expect(questions.filter({hasText:'¿Cómo me inscribo en un curso?'})).toBeVisible();
  await search.fill('zzzz12345');await expect(main.getByRole('heading',{name:'No encontramos coincidencias'})).toBeVisible();
  await main.getByRole('button',{name:'Ver todas las preguntas'}).click();await expect(search).toHaveValue('');await expect(questions).toHaveCount(15);
  await expect(main.getByRole('link',{name:'Contactanos'})).toHaveAttribute('href','mailto:aprenderlomas@lomasdezamora.gov.ar');
  const cols=await categories.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);expect(cols).toBe(width>850?4:2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});

test('icon masks render actual glyphs, dropdown hover shades entire option, footer has both marks',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/');
 await expect(page.locator('footer .footer-brand')).toBeVisible();await expect(page.locator('footer .municipal-mark')).toBeVisible();
 await expect(page.locator('footer .community-mark,footer h2')).toHaveCount(0);
 const logo=await page.locator('footer .footer-brand').boundingBox(),muni=await page.locator('footer .municipal-mark').boundingBox();expect(Math.abs(logo!.width*.59-muni!.width)).toBeLessThan(2);
 const search=page.getByRole('combobox',{name:'Buscar un curso o una temática'});await search.fill('gastrnomia');
 const option=page.getByRole('option').first();await expect(option).toBeVisible();
 expect(await option.locator('.autocomplete-kind-symbol').evaluate(el=>getComputedStyle(el).maskImage)).not.toBe('none');
 expect(await page.locator('.hero-links .svg-icon').first().evaluate(el=>getComputedStyle(el).maskImage)).not.toBe('none');
 const before=await option.evaluate(el=>getComputedStyle(el).backgroundColor);await option.hover();
 expect(await option.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(before);
 expect(await option.locator('strong').evaluate(el=>getComputedStyle(el).textDecorationLine)).toBe('none');
 await page.goto('/#/cursos?anio=todos');await page.getByRole('button',{name:'Área temática',exact:true}).click();
 expect(await page.locator('.filter-trigger .filter-symbol').first().evaluate(el=>getComputedStyle(el).maskImage)).not.toBe('none');
 expect(await page.locator('.choice-mark').first().evaluate(el=>getComputedStyle(el).maskImage)).not.toBe('none');
 const choice=page.locator('.choice-option').first();const bg=await choice.evaluate(el=>getComputedStyle(el).backgroundColor);await choice.hover();expect(await choice.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(bg);
 await page.goto('/#/cursos/taller-narracion-oral-virtual-programa-unite-5325');await expect(page.locator('.requirement-icon').first()).toBeVisible();
 expect(await page.locator('.requirement-icon').first().evaluate(el=>getComputedStyle(el).maskImage)).not.toBe('none');
 const outer=await page.locator('.address-card').boundingBox(),map=await page.locator('.address-map-card').boundingBox();
 expect(Math.abs(outer!.x+outer!.width-map!.x-map!.width)).toBeLessThanOrEqual(2);expect(Math.abs(outer!.y-map!.y)).toBeLessThanOrEqual(2);expect(Math.abs(outer!.y+outer!.height-map!.y-map!.height)).toBeLessThanOrEqual(2);
});
test('directory split, selection, popup and single locality filter',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/instituciones');
 await expect(page.locator('.directory-results .directory-entry')).toHaveCount(70);
 const left=await page.locator('.directory-results').boundingBox(),right=await page.locator('.directory-map').boundingBox();expect(Math.abs(left!.width-right!.width)).toBeLessThan(2);expect(Math.abs(right!.x-left!.x-left!.width-24)).toBeLessThanOrEqual(1);
 await expect(page.locator('.directory-split')).toHaveCSS('border-top-width','0px');
 await expect(page.locator('.directory-map')).toHaveCSS('border-radius','16px');
 await expect(page.locator('.directory-map-heading')).toHaveCount(0);
 expect(await page.locator('.directory-results').evaluate(el=>el.scrollHeight>el.clientHeight)).toBeTruthy();
 await expect(page.locator('.directory-filters .search-control [data-icon=search]')).toBeVisible();
 await expect(page.locator('.directory-filters .search-control [data-icon=search]')).toHaveCSS('mask-image',/^url\(/);
 await page.locator('.directory-map-button').first().click();
 const popup=page.locator('.institution-map-popup');await expect(popup).toBeVisible();await expect(popup.getByRole('link',{name:'Ver institución'})).toBeVisible();
 const close=popup.getByRole('button',{name:'Cerrar detalle del mapa'});await close.hover();expect(await close.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe('rgb(255, 255, 255)');await close.click();await expect(popup).toHaveCount(0);
 await page.getByRole('button',{name:'Localidad',exact:true}).click();await page.getByRole('radio',{name:'Banfield',exact:true}).click();
 await expect(page.getByRole('button',{name:'Localidad',exact:true})).toContainText('Banfield');
 expect(await page.locator('.directory-entry').count()).toBeLessThan(70);
 await page.getByRole('button',{name:'Localidad',exact:true}).click();await expect(page.getByRole('radio',{name:'Banfield',exact:true})).toBeChecked();await expect(page.getByRole('checkbox')).toHaveCount(0);
});

test('short and long sheets fit content and keep actions pinned; catalogue suggests only courses',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#/cursos?anio=todos');
 const search=page.getByRole('combobox',{name:'Buscar por curso o tema'});await search.fill('cocina');
 await expect(page.getByRole('option').first()).toBeVisible();for(const option of await page.getByRole('option').all())await expect(option).toContainText('Curso');
 await search.press('Escape');await page.getByRole('button',{name:'Más filtros',exact:true}).click();
 const drawer=page.getByRole('dialog');await expect(drawer).toBeVisible();await page.waitForTimeout(300);
 const short=await drawer.boundingBox();expect(short!.height).toBeLessThan(844*.85);
 await drawer.getByRole('button',{name:'Institución',exact:true}).click();await page.waitForTimeout(300);
 const content=drawer.locator('.filter-sheet-content'),footer=drawer.locator('.filter-sheet-footer');const before=await footer.boundingBox();
 await content.evaluate(el=>el.scrollTop=el.scrollHeight);expect(await content.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 const after=await footer.boundingBox();expect(after!.y).toBeCloseTo(before!.y,0);
 await drawer.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(drawer).toHaveCount(0);
});

test('mobile navigation preserves the original banner and header; banner filters actual editions',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#/');
 const header=page.locator('.header-shell'),before=await header.boundingBox();
 const toggle=page.getByRole('button',{name:'Abrir menú'});await toggle.click();
 const panel=page.locator('.mobile-nav-panel');await expect(panel).toBeVisible();await page.waitForTimeout(300);
 const after=await header.boundingBox(),menu=await panel.boundingBox();
 expect(after!.y).toBe(before!.y);expect(after!.height).toBe(before!.height);expect(menu!.y).toBeCloseTo(after!.y+after!.height,0);
 await expect(page.getByRole('button',{name:'Cerrar menú'})).toBeVisible();
 await page.getByRole('button',{name:'Cerrar menú'}).click();await expect(panel).toBeHidden();
 await page.locator('.course-announcement a').click();
 await expect(page.getByRole('heading',{name:'Cursos 2027',exact:true})).toBeVisible();await expect(page.getByText('6 cursos encontrados')).toBeVisible();
 await page.getByRole('button',{name:'Quitar filtro de edición 2027'}).click();await expect(page.getByText('532 cursos encontrados')).toBeVisible();
 await page.locator('.course-announcement a').click();await expect(page.getByText('6 cursos encontrados')).toBeVisible();
});

test('institution contact links hide email addresses and URLs but show phone numbers',async({page})=>{
 await page.goto('/#/instituciones/escuelamunicipaldeenfermeriaeinstrumentacionquirur');
 const contacts=page.locator('.institution-detail .contact-shortcuts');
 await expect(contacts.getByRole('link',{name:'Enviar e-mail',exact:true})).toHaveAttribute('href','mailto:isftn6008@hotmail.com');
 await expect(contacts.getByRole('link',{name:'E-mail alternativo',exact:true})).toHaveAttribute('href','mailto:isftn6008@gmail.com');
 await expect(contacts.getByRole('link',{name:'11 4472-5095'})).toHaveAttribute('href','tel:+541144725095');
 await expect(contacts.getByRole('link',{name:/11 15 5963-6776/})).toHaveAttribute('href','tel:+5491159636776');
 await expect(contacts.getByRole('link',{name:'Sitio web'})).toHaveAttribute('href',/lomasdezamora.gov.ar/);
 await expect(contacts.getByRole('link',{name:'WhatsApp'})).toHaveCount(0);
 await expect(contacts).not.toContainText('@');
});

test('touch drawer repeated upward drag settles without replaying entrance animation',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();await page.goto('http://127.0.0.1:4173/#/cursos');
 await page.getByRole('button',{name:'Más filtros',exact:true}).tap();
 const drawer=page.getByRole('dialog'),handle=drawer.getByRole('button',{name:'Deslizá hacia abajo para cerrar'});await expect(drawer).toBeVisible();await page.waitForTimeout(300);
 const cdp=await context.newCDPSession(page);
 const baseline=await drawer.boundingBox();
 for(let i=0;i<3;i++){
  const box=await handle.boundingBox(),x=box!.x+box!.width/2,y=box!.y+box!.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-110}]});
  const stretched=await drawer.boundingBox();expect(stretched!.y).toBeLessThan(baseline!.y);expect(stretched!.y).toBeGreaterThan(baseline!.y-40);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForTimeout(60);await expect(drawer).toBeVisible();
  expect((await drawer.boundingBox())!.y).toBeLessThanOrEqual(baseline!.y+2);
  await page.waitForTimeout(300);expect((await drawer.boundingBox())!.y).toBeCloseTo(baseline!.y,0);
 }
 await context.close();
});

test('Manrope variable renders all interface text locally and preserves Material Symbols',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/#/');
 await page.evaluate(async()=>{await document.fonts.load('400 16px Manrope');await document.fonts.load('700 24px Manrope');await document.fonts.ready});
 expect(await page.evaluate(()=>Array.from(document.fonts).some(f=>f.family==='Manrope'&&f.status==='loaded'))).toBeTruthy();
 for(const selector of ['body','h1','.hero-search input','.hero-search','.course-card h3','footer a']){
  expect(await page.locator(selector).first().evaluate(el=>getComputedStyle(el).fontFamily)).toMatch(/^Manrope/);
 }
 await expect(page.locator('.mobile-menu [data-icon=menu]')).toHaveCSS('mask-image',/^url\(/);
 await expect(page.locator('.mobile-menu [data-icon=menu]')).toBeEmpty();
 await page.getByRole('button',{name:'Abrir menú'}).click();
 expect(await page.locator('.mobile-nav-panel nav a').first().evaluate(el=>getComputedStyle(el).fontFamily)).toMatch(/^Manrope/);
 await page.getByRole('button',{name:'Cerrar menú'}).click();
 await page.goto('/#/cursos?anio=todos');
 await page.getByRole('button',{name:'Más filtros',exact:true}).click();
 expect(await page.locator('.filter-sheet h2').evaluate(el=>getComputedStyle(el).fontFamily)).toMatch(/^Manrope/);
});

test('course facts are structured and contact hover stays inside separators without underline',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/cursos/taller-narracion-oral-virtual-programa-unite-5325');
 const facts=page.locator('.course-facts');await expect(facts.getByText('Virtual',{exact:true})).toBeVisible();await expect(facts.getByText('Modalidad',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Contactar a la institución'}).click();
 for(const row of await page.locator('.contact-actions .contact-row').all()){
  const link=row.locator('.contact-action').first();if(!await link.count())continue;
  await link.hover();expect(await link.evaluate(el=>getComputedStyle(el).textDecorationLine)).toBe('none');
  const b=await row.boundingBox(),a=await link.boundingBox();expect(a!.y-b!.y).toBeGreaterThanOrEqual(0);expect(b!.y+b!.height-a!.y-a!.height).toBeGreaterThanOrEqual(0);
 }
});

test('longest requirement list uses flat rows on desktop and mobile',async({page})=>{
 await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');
 const req=page.locator('.requirements-list');
 await expect(req.locator('li')).toHaveCount(6);
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});
  for(const li of await req.locator('li').all()){
   await expect(li).toHaveCSS('border-top-width','0px');
   await expect(li).toHaveCSS('padding-left','0px');
   await expect(li).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  }
  await expect(req).toHaveCSS('row-gap','24px');
  expect(await req.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy();
 }
});

test('address card is white with compact, accessible map credits',async({page})=>{
 await page.goto('/#/cursos/habilidades-digitales-informatica-4');
 const card=page.locator('.address-card'), map=card.locator('.map-preview'), attribution=map.locator('.leaflet-control-attribution');
 await expect(card).toBeVisible();await expect(map).toBeVisible();
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});
  await expect(card).toHaveCSS('background-color','rgb(255, 255, 255)');
  await expect(attribution).toHaveCSS('font-size','10px');
  await expect(attribution.getByRole('link',{name:'Leaflet'})).toHaveAttribute('href','https://leafletjs.com');
  await expect(attribution.getByRole('link',{name:'OpenStreetMap'})).toHaveAttribute('href','https://www.openstreetmap.org/copyright');
  const a=await attribution.boundingBox(),m=await map.boundingBox();
  expect(a!.width).toBeLessThanOrEqual(m!.width+1);
  expect(a!.height).toBeLessThanOrEqual(26);
  expect(a!.y+a!.height).toBeLessThanOrEqual(m!.y+m!.height+1);
 }
});

test('contact hover has equal 8px clearance and no internal dividers',async({page})=>{
 await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');
 await page.getByRole('button',{name:'Contactar a la institución'}).click();
 const card=page.locator('.contact-actions'), rows=card.locator('.contact-row');
 await expect(rows).not.toHaveCount(0);
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});
  await expect(card).toHaveCSS('padding-left','8px');
  await expect(card).toHaveCSS('padding-right','8px');
  await expect(card).toHaveCSS('padding-top','8px');
  await expect(card).toHaveCSS('row-gap','8px');
  for(const row of await rows.all()){
   await expect(row).toHaveCSS('border-top-width','0px');
   await expect(row).toHaveCSS('padding-top','0px');
   await expect(row).toHaveCSS('padding-bottom','0px');
   const link=row.locator('.contact-action').first();
   await expect(link).toHaveCSS('min-height','48px');
   await expect.poll(()=>row.evaluate(el=>{const a=el.querySelector('.contact-action')!.getBoundingClientRect(),b=el.getBoundingClientRect(),c=el.closest('.contact-actions')!.getBoundingClientRect();return Math.abs(a.x-c.x-9)<=1&&Math.abs(c.right-a.right-9)<=1&&a.top>=b.top-1&&a.bottom<=b.bottom+1})).toBe(true);
  }
 }
});

for(const width of [1440,390]){
 test('search chips preserve the term and remove only search at '+width,async({page})=>{
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos&area=Inform%C3%A1tica&q=FRJ');
  const search=page.getByRole('combobox',{name:'Buscar por curso o tema'});
  const chip=page.getByRole('button',{name:'Quitar búsqueda FRJ',exact:true});
  await expect(search).toHaveValue('FRJ');await expect(chip).toHaveText('"FRJ"');
  await expect(chip.locator('.filter-symbol')).toBeVisible();
  await expect(page.getByRole('button',{name:'Quitar filtro Informática'})).toBeVisible();
  await chip.click();await expect(search).toHaveValue('');await expect(chip).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Quitar filtro Informática'})).toBeVisible();
  await search.fill('cocina');await search.press('Enter');
  await expect(search).toHaveValue('cocina');await expect(page.getByRole('button',{name:'Quitar búsqueda cocina',exact:true})).toHaveText('"cocina"');
  await search.fill('');await expect(page.getByRole('button',{name:'Quitar búsqueda cocina'})).toHaveCount(0);
 });
}
test('catalogue A places search and chips above filters and results',async({page})=>{
 for(const width of [1440,1024,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos&modalidad=Presencial&q=FRJ');
  const search=page.locator('.catalogue-search'),chipRow=page.locator('.catalogue-search-head .active-filters-row'),layout=page.locator('.catalogue-layout'),count=page.locator('.results-heading');
  await expect(page.getByRole('combobox',{name:'Buscar por curso o tema'})).toHaveCount(1);
  await expect(search.getByRole('button',{name:'Buscar',exact:true})).toHaveCount(0);
  await expect(search).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(search.locator('.search-control')).toHaveCSS('height','52px');
  await expect(search.locator('.search-control')).toHaveCSS('border-radius','8px');
  await expect(search.getByRole('button',{name:'Limpiar búsqueda'})).toBeVisible();
  await expect(chipRow.getByRole('button',{name:'Quitar búsqueda FRJ'})).toHaveText('"FRJ"');
  const [a,b,c,d]=await Promise.all([page.locator('.catalogue-search-row').boundingBox(),chipRow.boundingBox(),layout.boundingBox(),count.boundingBox()]);
  expect(Math.abs(a!.width-c!.width)).toBeLessThan(2);
  expect(Math.abs(a!.x-c!.x)).toBeLessThan(2);
  expect(b!.y).toBeGreaterThanOrEqual(a!.y+a!.height);expect(d!.y).toBeGreaterThanOrEqual(b!.y+b!.height);
  if(width>850){
   const sidebar=page.locator('.filter-sidebar'),more=sidebar.getByRole('button',{name:'Más filtros',exact:true});
   await expect(sidebar.getByRole('heading',{name:'Filtrar cursos'})).toBeVisible();
   await expect(sidebar.getByRole('combobox')).toHaveCount(0);
   await expect(more).toHaveAttribute('aria-expanded','false');
   await more.click();await expect(more).toHaveAttribute('aria-expanded','true');
   const extra=sidebar.locator('.more-filters-content');
   await expect(extra.getByRole('button')).toHaveCount(4);await expect(extra.getByRole('button',{name:'Año',exact:true})).toBeVisible();
   await expect(sidebar.locator('.more-filters')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   await expect(sidebar.locator('.more-filters')).toHaveCSS('border-top-width','0px');
   await expect(extra).toHaveCSS('padding-left','0px');await expect(extra).toHaveCSS('padding-right','0px');
   await expect(more).toHaveCSS('padding-left','16px');await expect(more).toHaveCSS('padding-right','16px');
   await page.mouse.move(0,0);await expect(more).toHaveCSS('background-color','rgb(255, 255, 255)');
   const [mainInput,extraInput]=await Promise.all([sidebar.getByRole('button',{name:'Área temática',exact:true}).boundingBox(),extra.getByRole('button',{name:'Institución',exact:true}).boundingBox()]);
   expect(mainInput!.x).toBeCloseTo(extraInput!.x,0);expect(mainInput!.width).toBeCloseTo(extraInput!.width,0);
   await more.click();await expect(extra).toBeHidden();
  }else{await expect(page.locator('.filter-sidebar')).toHaveCount(0);await expect(page.locator('.mobile-filter-toolbar')).toBeVisible()}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  const view=page.getByRole('group',{name:'Vista de resultados'});await expect(view.getByRole('button',{name:'Lista'})).toBeVisible();
  await search.getByRole('button',{name:'Limpiar búsqueda'}).click();
  const input=search.getByRole('combobox');await expect(input).toHaveValue('');await expect(search.getByRole('button',{name:'Limpiar búsqueda'})).toHaveCount(0);
  await expect(chipRow.getByRole('button',{name:'Quitar filtro Presencial'})).toBeVisible();
  await input.fill('cocina');await input.press('Enter');
  await expect(input).toHaveValue('cocina');await expect(chipRow.getByRole('button',{name:'Quitar búsqueda cocina'})).toHaveText('"cocina"');await expect(search.getByRole('listbox')).toHaveCount(0);
 }
});

test('desktop popover closes outside, stays nonmodal and mobile selector is a drawer',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/cursos?anio=todos');
 const area=page.getByRole('button',{name:'Área temática',exact:true});
 await area.click();await expect(page.locator('.filter-menu')).toBeVisible();await expect(page.getByRole('dialog')).toHaveCount(0);
 expect(await page.locator('#root').evaluate(el=>el.inert)).toBeFalsy();
 await page.getByRole('checkbox',{name:'Informática',exact:true}).check();
 await page.mouse.click(5,5);await expect(page.locator('.filter-menu')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Quitar filtro Informática'})).toHaveCount(0);
 await page.setViewportSize({width:390,height:900});await page.getByRole('button',{name:'Más filtros',exact:true}).click();
 const drawer=page.getByRole('dialog',{name:'Filtrar cursos'});await expect(drawer).toBeVisible();await expect(page.locator('.filter-menu')).toHaveCount(0);
 await drawer.getByRole('button',{name:'Área temática',exact:true}).click();
 await drawer.getByRole('checkbox',{name:'Informática',exact:true}).check();await drawer.getByRole('button',{name:/Ver resultados/}).click();
 await expect(page.getByRole('button',{name:'Quitar filtro Informática'})).toBeVisible();
 await expect(drawer).toHaveCount(0);
});

test('mobile active filters scroll independently of clear action',async({page})=>{
 await page.setViewportSize({width:320,height:900});await page.goto('/#/cursos?anio=todos&area=Inform%C3%A1tica&area=Gastronom%C3%ADa&localidad=Banfield&q=FRJ');
 const row=page.locator('.active-filters-row'),strip=row.locator('.active-filters'),clear=row.getByRole('button',{name:'Limpiar filtros'});
 await expect(strip.locator('.active-filter-chip')).toHaveCount(4);
 const b=await strip.boundingBox(),c=await clear.boundingBox();
 expect(Math.abs(b!.y+b!.height/2-c!.y-c!.height/2)).toBeLessThan(2);
 expect(await strip.evaluate(el=>el.scrollWidth>el.clientWidth)).toBeTruthy();
 await strip.evaluate(el=>el.scrollLeft=el.scrollWidth);
 expect(await strip.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 expect((await clear.boundingBox())!.x).toBe(c!.x);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await clear.click();await expect(row).toHaveCount(0);
 await expect(page.getByRole('combobox',{name:'Buscar por curso o tema'})).toHaveValue('');
});

test('drawer selection uses site accent and closes with a downward animation',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.setViewportSize({width:390,height:900});await page.goto('/#/cursos?anio=todos');
 await page.getByRole('button',{name:'Más filtros',exact:true}).click();
 const drawer=page.getByRole('dialog');await expect(drawer).toBeVisible();
 await drawer.getByRole('button',{name:'Área temática',exact:true}).click();
 const option=drawer.locator('.choice-option').filter({hasText:/^Informática$/});
 await option.getByRole('checkbox').check();await expect(option).toHaveCSS('background-color','rgb(232, 241, 255)');
 await expect(option.locator('.choice-mark')).toHaveCSS('background-color','rgb(23, 104, 212)');
 const closing=await drawer.evaluate(el=>{
  el.querySelector<HTMLButtonElement>('.filter-close')!.click();
  return {connected:el.isConnected,closing:el.getAttribute('data-closing'),animations:el.getAnimations().length};
 });
 expect(closing.connected).toBeTruthy();expect(closing.closing).toBe('true');expect(closing.animations).toBeGreaterThan(0);
 await expect(drawer).toHaveCount(0);
});

test('course attribute chips display real modality and hours left aligned',async({page})=>{
 await page.goto('/#/');
 const card=page.locator('.course-card').filter({has:page.getByRole('heading',{name:/Habilidades Digitales/})}).first();
 const chips=card.locator('.course-attributes');
 await expect(chips.locator('.featured-chip,.featured-ribbon')).toHaveCount(0);
 await expect(card.locator('.course-category-row .featured-ribbon')).toHaveText('Destacado');
 await expect(chips.locator('.modality-chip')).toHaveText('Presencial');
 await expect(chips.locator('.duration-chip')).toHaveText('60 horas');
 await expect(chips.locator('.formation-chip')).toHaveText('Formación Profesional');
 for(const selector of ['.formation-chip','.modality-chip','.duration-chip']){
  const chip=chips.locator(selector);
  await expect(chip).toHaveCSS('background-color','rgb(255, 255, 255)');
  await expect(chip).toHaveCSS('color','rgb(32, 43, 61)');
  await expect(chip).toHaveCSS('box-shadow',/rgb\(96, 117, 140\).*1px.*inset/);
 }
 expect((await chips.boundingBox())!.x).toBe((await card.locator('.course-link').boundingBox())!.x);
});

test('shared card hover, spacing and links across home, courses, areas and resources',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/');
 for(const selector of ['.course-card','.area-card','.institution-card']){
  const card=page.locator(selector).first(),link=card.locator('.card-surface');
  await expect(link).toBeVisible();await expect(link).toHaveCSS('background-color','rgb(255, 252, 241)');
  const action=link.locator('.course-link,.text-link');await expect(action).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(action).toHaveCSS('color','rgb(23, 104, 212)');
  for(const edge of ['top','bottom','left','right'])await expect(action).toHaveCSS('padding-'+edge,'0px');
  await expect(action).toHaveCSS('border-top-width','0px');
  await link.hover();
  await expect(link).toHaveCSS('background-color','rgb(250, 243, 218)');
  await expect(link).toHaveCSS('border-radius','16px');
  await expect(link).toHaveCSS('text-align','left');
  const heading=link.locator('h3'),cta=link.locator('.course-link,.text-link');
  await expect(heading).toHaveCSS('text-align','left');
  const titleBox=await heading.boundingBox(),ctaBox=await cta.boundingBox();
  expect(Math.abs(titleBox!.x-ctaBox!.x)).toBeLessThanOrEqual(1);
  for(const edge of ['top','right','bottom','left'])await expect(link).toHaveCSS('padding-'+edge,'24px');
  await expect(card).toHaveCSS('padding-top','0px');await expect(card).toHaveCSS('padding-bottom','0px');
  if(selector==='.institution-card')await expect(card).toHaveCSS('border-top-width','0px');
  await expect(link).toHaveCSS('text-decoration-line','none');
  await expect(cta).toHaveCSS('text-decoration-line','underline');await expect(cta).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(cta).toHaveCSS('color','rgb(23, 104, 212)');
  await expect(link).toHaveAttribute('href',/^#\//);
 }
 const faq=page.locator('.accordion details').first(),summary=faq.locator('summary');
 await summary.hover();await expect(faq).toHaveCSS('background-color','rgb(250, 243, 218)');
 await expect(summary).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(summary).toHaveCSS('padding-left','16px');await expect(faq).toHaveCSS('padding-bottom','0px');
 await summary.click();await expect(faq).toHaveAttribute('open','');
 const answer=faq.locator('.accordion-body');await expect(answer).toHaveCSS('padding-top','0px');
 await answer.hover();await expect(faq).toHaveCSS('background-color','rgb(250, 243, 218)');
 await page.mouse.move(0,0);await expect(faq).toHaveCSS('background-color','rgb(255, 252, 241)');
 await page.goto('/#/localidades');
 const resource=page.locator('.resource-link .card-surface').first();await resource.hover();
 await expect(resource).toHaveCSS('background-color','rgb(250, 243, 218)');
 await expect(resource).toHaveCSS('padding-left','24px');
 await expect(resource).toHaveCSS('text-decoration-line','none');
 await expect(resource.locator('.text-link')).toHaveCSS('text-decoration-line','underline');
 await page.goto('/#/instituciones');
 const row=page.locator('.directory-entry').filter({has:page.locator('.directory-map-button')}).first(),surface=row.locator('.directory-entry-surface');
 await surface.hover();await expect(surface).toHaveCSS('background-color','rgb(250, 243, 218)');
 await expect(surface).toHaveCSS('padding-left','24px');await expect(surface).toHaveCSS('padding-right','24px');
 await expect(row.locator('.institution-card-link')).toHaveAttribute('href',/^#\/instituciones\//);
 await row.locator('.directory-map-button').click();
 await expect(row).toHaveClass(/is-selected/);
});


test('card CTAs stay aligned at the bottom even when titles wrap',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/');
 for(const group of ['.area-grid','.course-grid','.home-institutions']){
  const cards=page.locator(group).first().locator('.card-surface');
  await expect(cards.first()).toBeVisible();
  const boxes=await cards.evaluateAll(nodes=>nodes.map(el=>{
   const r=el.getBoundingClientRect(),cta=el.querySelector('.text-link,.course-link')!.getBoundingClientRect();
   return {top:r.top,bottom:r.bottom,ctaBottom:cta.bottom};
  }));
  if(group===".area-grid")for(const b of boxes)expect(Math.abs(b.bottom-b.top-(boxes[0].bottom-boxes[0].top))).toBeLessThanOrEqual(1);
  for(const b of boxes){
   expect(Math.abs(b.bottom-b.ctaBottom-24)).toBeLessThanOrEqual(1);
   for(const other of boxes.filter(o=>Math.abs(o.top-b.top)<1))expect(Math.abs(other.ctaBottom-b.ctaBottom)).toBeLessThanOrEqual(1);
  }
 }
});

test('section links follow the heading and home institutions slide without a map',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/');
 await expect(page.locator('main .map')).toHaveCount(0);
 const rows=page.locator('.section-heading-row');await expect(rows).toHaveCount(3);
 for(const row of await rows.all()){
  const h=await row.getByRole('heading').boundingBox(),a=await row.getByRole('link').boundingBox();
  expect(a!.x).toBeGreaterThan(h!.x);expect(Math.abs(a!.y+a!.height/2-h!.y-h!.height/2)).toBeLessThan(2);
 }
 const track=page.getByRole('region',{name:'Carrusel de instituciones'});
 await expect(track.locator('.institution-card')).toHaveCount(70);
 await expect(track).toHaveCSS('scrollbar-width','none');
 await expect(track.locator('.institution-card').first()).toHaveCSS('border-top-width','0px');
 const copy=page.locator('.institution-carousel-copy'),actions=page.locator('.institution-carousel-actions');
 const copyBox=await copy.boundingBox(),actionBox=await actions.boundingBox();
 expect(actionBox!.x).toBeGreaterThan(copyBox!.x);
 expect(Math.abs(actionBox!.y+actionBox!.height/2-copyBox!.y-copyBox!.height/2)).toBeLessThan(2);
 await expect(page.getByRole('button',{name:'Instituciones siguientes'})).toHaveCSS('width','32px');
 for(const name of ['Ver instituciones','Mapa de instituciones']){
  const link=actions.getByRole('link',{name,exact:true});
  await expect(link).toHaveCSS('height','32px');
  await expect(link).toHaveCSS('border-radius','8px');
  await expect(link.locator('.material-symbols-outlined')).toBeVisible();
 }
 expect(await track.evaluate(el=>el.scrollWidth>el.clientWidth)).toBeTruthy();
 await expect(page.getByRole('button',{name:'Instituciones anteriores'})).toBeDisabled();
 await page.getByRole('button',{name:'Instituciones siguientes'}).click();
 await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 await expect(page.getByRole('button',{name:'Instituciones anteriores'})).toBeEnabled();
 await page.setViewportSize({width:390,height:844});await expect(track).toBeVisible();
 await expect(page.getByRole('button',{name:'Instituciones siguientes'})).toBeHidden();
 await expect(actions.getByRole('link',{name:'Ver instituciones'})).toHaveCSS('height','32px');
 await expect(actions.getByRole('link',{name:'Mapa de instituciones'})).toHaveCSS('height','32px');
 await expect(track).toHaveCSS('scrollbar-width','none');
 for(const section of await page.locator('.section-head-with-action,.institution-carousel-heading').all()){
  const head=await section.getByRole('heading').boundingBox(),link=await section.getByRole('link').first().boundingBox();
  expect(link!.y).toBeGreaterThan(head!.y+head!.height-1);
  expect(Math.abs(link!.x-head!.x)).toBeLessThanOrEqual(1);
 }
 expect(await track.evaluate(el=>el.scrollWidth>el.clientWidth)).toBeTruthy();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});

test('directory title precedes filters, compact photo left and map action independent',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/instituciones');
 const heading=await page.getByRole('heading',{name:'Instituciones y sedes'}).boundingBox(),filter=await page.locator('.directory-filters').boundingBox(),count=await page.locator('.directory-count').boundingBox();
 expect(heading!.y+heading!.height).toBeLessThan(filter!.y);expect(filter!.y+filter!.height).toBeLessThan(count!.y);
 const row=page.locator('.directory-entry').filter({has:page.locator('.directory-map-button')}).first(),surface=row.locator('.directory-entry-surface'),photo=row.locator('.institution-photo'),copy=row.locator('.directory-card-copy'),primary=row.locator('.institution-card-link'),map=row.locator('.directory-map-button');
 const p=await photo.boundingBox(),c=await copy.boundingBox(),a=await primary.boundingBox(),b=await map.boundingBox();
 expect(p!.x+p!.width).toBeLessThan(c!.x);expect(Math.abs(p!.y-c!.y)).toBeLessThan(2);
 expect(a!.x).toBeLessThan(b!.x);expect(Math.abs((a!.y+a!.height/2)-(b!.y+b!.height/2))).toBeLessThan(2);
 await map.click();await expect(page).toHaveURL(/#\/instituciones$/);await expect(page.locator('.institution-map-popup')).toBeVisible();
 await expect(surface).toHaveCSS('box-shadow',/rgb\(96, 117, 140\).*1px.*inset/);
 const url=await primary.getAttribute('href');const title=await row.locator('h3').boundingBox();
 await page.mouse.click(title!.x+title!.width/2,title!.y+title!.height/2);
 await expect(page).toHaveURL(/#\/instituciones$/);await expect(row).toHaveClass(/is-selected/);
 await primary.click();await expect.poll(()=>new URL(page.url()).hash).toBe(url);
});


test('course catalogue switches filtered lists and maps at desktop and mobile widths',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:844});
  await page.goto('/#/cursos?anio=todos&q='+encodeURIComponent('Crianza Artificial de Abejas Reinas'));
  const view=page.getByRole('group',{name:'Vista de resultados'});
  await expect(view.getByRole('button',{name:'Lista'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.listing-grid .course-card')).toHaveCount(1);
  await view.getByRole('button',{name:'Mapa'}).click();
  await expect(view.getByRole('button',{name:'Mapa'})).toHaveAttribute('aria-pressed','true');
  const map=page.getByRole('region',{name:'Mapa de cursos'});
  await expect(map).toBeVisible();await expect(map.locator('.course-map-pin')).toHaveCount(1);
  await expect(page.locator('.course-map-count')).toHaveText('1 curso ubicado · 1 sede');
  await expect(page.locator('.listing-grid')).toHaveCount(0);
  await map.locator('.course-map-pin').click();
  await expect(map.locator('.course-map-popup-list a')).toHaveText('Crianza Artificial de Abejas Reinas');
  await expect(map.locator('.course-map-popup-list a')).toHaveAttribute('href',/^#\/cursos\//);
  await view.getByRole('button',{name:'Lista'}).click();
  await expect(page.getByRole('combobox',{name:'Buscar por curso o tema'})).toHaveValue('Crianza Artificial de Abejas Reinas');
  await expect(page.locator('.listing-grid .course-card')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
test('virtual courses remain in list without misleading map coordinates',async({page})=>{
 await page.goto('/#/cursos?anio=todos&q='+encodeURIComponent('Taller Narración Oral - Programa UNITE - 2026'));
 await page.getByRole('button',{name:'Mapa',exact:true}).click();
 await expect(page.getByRole('heading',{name:'No hay sedes para mostrar'})).toBeVisible();
 await expect(page.locator('.course-map-note')).toContainText('1 curso virtual');
 await expect(page.getByRole('region',{name:'Mapa de cursos'})).toHaveCount(0);
 await page.getByRole('button',{name:'Ver en lista',exact:true}).click();
 await expect(page.locator('.listing-grid .course-card')).toHaveCount(1);
});

 test('catalogue search survives opening a course and returning',async({page})=>{
 await page.goto('/#/cursos?anio=todos&modalidad=Presencial');const search=page.getByRole('combobox',{name:'Buscar por curso o tema'});await search.fill('Crianza Artificial de Abejas Reinas');await page.getByRole('link',{name:'Crianza Artificial de Abejas Reinas',exact:true}).click();await expect(page.locator('.course-back-link')).toHaveCount(0);await page.goBack();await expect(search).toHaveValue('Crianza Artificial de Abejas Reinas');await expect(page.locator('.listing-grid .course-card')).toHaveCount(1);await expect(page.getByRole('button',{name:'Quitar filtro Presencial'})).toBeVisible();
 });

test('weighted map clusters expand and individual pins retain a drop icon',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/cursos?anio=todos&vista=mapa');
 const map=page.getByRole('region',{name:'Mapa de cursos'});
 await expect(map).toBeVisible();
 const cluster=map.locator('.map-cluster').first();
 await expect(cluster).toBeVisible();
 expect(Number(await cluster.innerText())).toBeGreaterThan(1);
 const before=await cluster.innerText();
 await cluster.click();
 await expect.poll(async()=>{const labels=await map.locator('.map-cluster').allTextContents();return (await map.locator('.map-drop').count())>0||!labels.includes(before)}).toBe(true);
 await page.goto('/#/cursos?anio=2027&vista=mapa');
 await expect(map.locator('.map-drop-glyph')).toHaveCount(1);
 await map.locator('.map-drop').click();
 await expect(map.locator('.course-map-popup-list a')).toHaveCount(6);
});
test('resource section hides unpublished library and tutorials with a safe legacy route',async({page})=>{
 await page.goto('/#/');
 await expect(page.getByRole('link',{name:'Biblioteca',exact:true})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Tutoriales',exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Seguí aprendiendo'})).toHaveCount(0);
 await expect(page.locator('footer').getByRole('link',{name:'Universidad Nacional de Lomas de Zamora'})).toHaveAttribute('href','#/universidad');
 await page.goto('/#/biblioteca');
 await expect(page.getByRole('heading',{name:'No hay recursos publicados'})).toBeVisible();
});
test('enrollment is before description, and contact selection adapts to viewport',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos/cultivo-de-hongos-comestibles-actividades-agropecu');
  const enrollment=page.locator('.enrollment-card'),description=page.getByRole('heading',{name:'Acerca del curso'});
  expect((await enrollment.boundingBox())!.y).toBeLessThan((await description.boundingBox())!.y);
  await enrollment.getByRole('button',{name:'Contactar a la institución'}).click();
  const trigger=enrollment.getByRole('button',{name:'Contactar a la institución'});
  const popup=page.getByRole(width>850?'region':'dialog',{name:'Contactar a la institución'});
  await expect(popup).toBeVisible();
  await expect(popup.getByRole('link',{name:'Instagram',exact:true})).toBeVisible();
  await expect(trigger.locator('[data-icon=expand_more]')).toHaveCount(0);
  await expect(trigger).toHaveCSS('justify-content','center');
  await expect(popup.getByRole('link',{name:'Instagram',exact:true})).toHaveCSS('border-top-width','0px');
  if(width<=850)await expect(popup.locator('.contact-actions')).toHaveCSS('border-top-width','0px');
  if(width>850){
   const b=(await trigger.boundingBox())!,p=(await popup.boundingBox())!;
   expect(Math.abs(p.x-b.x)).toBeLessThanOrEqual(1);
   // The contact selector follows the same minimum-height opening rule.
   const below=Math.max(0,Math.floor(900-50-b.y-b.height-6));
   const above=Math.max(0,Math.floor(b.y-6-50));
   if(below<240&&above>below){
    await expect(popup).toHaveClass(/opens-up/);
    expect(Math.abs(p.y+p.height+6-b.y)).toBeLessThanOrEqual(2);
    expect(p.y).toBeGreaterThanOrEqual(49);
   }else{
    await expect(popup).not.toHaveClass(/opens-up/);
    expect(Math.abs(p.y-b.y-b.height-6)).toBeLessThanOrEqual(2);
    expect(900-p.y-p.height).toBeGreaterThanOrEqual(49);
   }
   await expect(trigger).toHaveAttribute('aria-expanded','true');
   await expect(trigger).toHaveCSS('outline-color','rgb(23, 104, 212)');
   await expect(page.locator('.filter-sheet-layer')).toHaveCount(0);
   await page.keyboard.press('Escape');
   await expect(trigger).toBeFocused();
   await expect(trigger).toHaveAttribute('aria-expanded','false');
   await trigger.click();await expect(popup).toBeVisible();
   await description.click();
  }else await page.getByRole('button',{name:'Cerrar',exact:true}).click();
  await expect(popup).toHaveCount(0);
 }
});

test('course detail groups course facts and enrollment facts, with direct institution contact shortcuts',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');
  await expect(page.locator('.course-back-link,.detail-attributes')).toHaveCount(0);
  const facts=page.locator('.course-facts');
  await expect(facts.locator('dt')).toHaveText(['Tipo de formación','Año','Modalidad','Duración del estudio']);
  await expect(facts.locator('dd')).toHaveText(['Tecnicatura','2026','Presencial',(1600).toLocaleString('es-AR')+' horas']);
  await expect(facts.locator('.fact-icon,.material-symbols-outlined')).toHaveCount(0);
  const enrollment=page.locator('.enrollment-facts');
  await expect(enrollment.locator('dt')).toHaveText(['Costo','Fecha y horario','Ubicación']);
  await expect(enrollment.locator('.svg-icon')).toHaveCount(3);
  const boxes=await enrollment.locator(':scope > div').evaluateAll(nodes=>nodes.map(node=>{const b=node.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,bottom:b.bottom}}));
  expect(Math.abs(boxes[0].y-boxes[1].y)).toBeLessThan(1);
  expect(boxes[1].x).toBeGreaterThan(boxes[0].x);
  expect(boxes[2].y).toBeGreaterThanOrEqual(Math.max(boxes[0].bottom,boxes[1].bottom));
  const shortcuts=page.locator('.side-card .contact-shortcuts');
  await expect(shortcuts).toBeVisible();
  const address=page.locator('.side-card .address-card');
  expect((await shortcuts.boundingBox())!.y).toBeGreaterThanOrEqual((await address.boundingBox())!.y+(await address.boundingBox())!.height);
  await expect(shortcuts.getByRole('link',{name:/Llamar/})).toHaveAttribute('href','tel:+541142923356');
  await expect(shortcuts.getByRole('link',{name:'Enviar e-mail'})).toHaveAttribute('href','mailto:emajea@lomasdezamora.gov.com');
  await expect(shortcuts.getByRole('link',{name:'Instagram'})).toHaveAttribute('href','https://www.instagram.com/ambientelomas');
  await expect(shortcuts.getByRole('link',{name:'WhatsApp'})).toHaveCount(0);
  for(const link of await shortcuts.locator('a').all())await expect(link).toHaveCSS('background-color','rgb(255, 255, 255)');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});

test('home hero, stats, sede metadata and photo banner adapt to desktop and mobile',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  const hero=page.locator('.hero'),content=hero.locator('.hero-content');
  await expect(content).toHaveCSS('padding-top',width<=720?'24px':width<=1020?'32px':'48px');
  await expect(content).toHaveCSS('padding-bottom',width<=720?'24px':width<=1020?'32px':'48px');
  await expect(page.locator('.stat strong').first()).toHaveCSS('font-weight','800');
  const card=page.locator('.course-card').filter({has:page.getByRole('heading',{name:/Habilidades Digitales/})}).first();
  await expect(card.locator('.course-card-institution .institution')).toHaveText(/CFL.*408.*Lomas de Zamora/);
  await expect(card.locator('.course-card-site')).toHaveCount(0);
  await expect(card.locator('.course-card-institution')).not.toContainText('Fonrouge');
  await expect(card.locator('.course-card-institution .institution')).toHaveCSS('font-size','15px');
  await expect(card.locator('.course-card-institution .institution')).toHaveCSS('color','rgb(86, 97, 112)');
  await expect(hero).toHaveCSS('min-height','0px');
  await expect(hero.locator('.hero-kicker')).toHaveCSS('color','rgb(150, 204, 237)');
  for(const link of await hero.locator('.hero-links a').all()){
   await expect(link).toHaveCSS('color','rgb(255, 255, 255)');
   await expect(link.locator(width<=720?'.hero-link-mobile':'.hero-link-desktop')).toHaveCSS('color','rgb(255, 255, 255)');
  }
  await expect(hero.locator('h1 span')).toHaveCSS('color','rgb(150, 204, 237)');
  if(width<=720){
   const links=hero.locator('.hero-links a');
   const boxes=await Promise.all((await links.all()).map(l=>l.boundingBox()));
   expect(boxes.every(b=>b&&Math.abs(b.y-boxes[0]!.y)<2)).toBeTruthy();
   await expect(hero.locator('.hero-link-mobile')).toHaveText(['Localidades','Cursos','Mapa']);
   await expect(hero.locator('.hero-link-desktop').first()).toBeHidden();
  }
  await expect(hero.getByRole('button',{name:'Buscar',exact:true})).toHaveCount(0);
  const search=hero.getByRole('combobox');await search.fill('gas');
  await expect(hero.getByRole('button',{name:'Limpiar búsqueda'}).locator('[data-icon=close]')).toBeVisible();
  await hero.getByRole('button',{name:'Limpiar búsqueda'}).click();
  await expect(search).toHaveValue('');
  await expect(card.locator('.course-card-site')).toHaveCount(0);
  const banner=page.locator('.employment-banner'),cta=banner.getByRole('link',{name:'Conocé más'});
  await expect(cta).toHaveAttribute('href','https://empleo.lomasdezamora.gov.ar/');
  await banner.scrollIntoViewIfNeeded();
  await expect.poll(()=>banner.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBeTruthy();
  const title=await banner.getByRole('heading').boundingBox(),button=await cta.boundingBox();
  if(width>720)expect(button!.x).toBeGreaterThan(title!.x);else expect(button!.y).toBeGreaterThan(title!.y+title!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
test('institution contact chips have neutral labels and uncolored non-social icons',async({page})=>{
 await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');
 const side=page.locator('.side-card');
 await expect(side).toHaveCSS('border-radius','16px');
 await expect(side.locator('.category-label')).toHaveCSS('text-transform','uppercase');
 await expect(side.locator('.address-label')).toHaveCSS('text-transform','uppercase');
 await expect(side.locator('.contact-action').first()).toHaveCSS('box-shadow','none');
 await expect(side.locator('a[href^="tel:"]')).toHaveCSS('color','rgb(32, 43, 61)');
 await expect(side.locator('a[href^="tel:"] .svg-icon')).toHaveCSS('color','rgb(23, 104, 212)');
 await expect(side.locator('a[href^="mailto:"] .svg-icon')).toHaveCSS('color','rgb(23, 104, 212)');
 await expect(side.getByRole('link',{name:'Instagram'}).locator('img')).toHaveCSS('filter','none');
});

test('institution detail stacks contact chips and address against a full height map',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/instituciones/centrodeformacionlaboralcflndeg408-principal');
  const detail=page.locator('.institution-detail'),copy=detail.locator('.detail-main'),map=detail.locator('.institution-detail-map'),address=detail.locator(width>850?'.institution-address':'.address-card'),chips=detail.locator('.contact-shortcuts');
  await expect(chips).toHaveCSS('flex-wrap','wrap');
  await expect(chips.getByRole('link',{name:/Llamar/})).toHaveAttribute('href','tel:+541120847260');
  await expect(address.locator('.address-value')).toContainText(/Fonrouge.*326/);
  await expect(address.locator('.address-label')).toHaveCSS('text-transform','uppercase');
  const contact=await chips.boundingBox(),place=await address.boundingBox();
  expect(place!.y).toBeGreaterThanOrEqual(contact!.y+contact!.height);
  if(width>850){
   await expect(address.locator('.svg-icon')).toHaveCount(1);
   await expect(address.locator('.map')).toHaveCount(0);
   await expect(map.locator('.map')).toBeVisible();
   const left=await copy.boundingBox(),right=await map.boundingBox();
   expect(right!.x).toBeGreaterThan(left!.x+left!.width);expect(Math.abs(right!.height-left!.height)).toBeLessThanOrEqual(1)
  }else{
   await expect(map).toHaveCount(0);
   await expect(address.locator('.map')).toBeVisible();
   const text=await address.locator('.address-copy').boundingBox(),mini=await address.locator('.address-map-card').boundingBox();
   expect(mini!.x).toBeGreaterThan(text!.x+text!.width);
   await expect(address.getByRole('link',{name:'Ver en el mapa'})).toBeVisible();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
test('directory focus and scrollbar are consistent, independent map action and wheel zoom work',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#/instituciones');
 const search=page.getByRole('combobox',{name:'Buscar institución'});
 await search.focus();await expect(page.locator('.directory-filters .search-control')).toHaveCSS('border-top-color','rgb(23, 104, 212)');
 const filter=page.locator('.directory-filters .filter-trigger');await filter.click();
 await expect(filter).toHaveCSS('border-top-color','rgb(23, 104, 212)');
 const options=page.locator('.filter-menu .choice-options');
 await expect(options).toBeVisible();
 const measure=async(el:any)=>el.evaluate((node:Element)=>getComputedStyle(node,'::-webkit-scrollbar').width);
 expect(await measure(options)).toBe(await measure(page.locator('.directory-results')));
 await page.keyboard.press('Escape');
 const row=page.locator('.directory-entry').filter({has:page.locator('.directory-map-button')}).first(),cta=row.locator('.institution-card-link'),mapButton=row.locator('.directory-map-button');
 await row.locator('h3').scrollIntoViewIfNeeded();const headingBox=(await row.locator('h3').boundingBox())!;await page.mouse.move(headingBox.x+headingBox.width/2,headingBox.y+headingBox.height/2);await expect(cta).toHaveCSS('text-decoration-line','none');await expect(mapButton).toHaveCSS('text-decoration-line','underline');await expect(cta).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(cta).toHaveCSS('color','rgb(23, 104, 212)');
 await mapButton.hover();await expect(cta).toHaveCSS('text-decoration-line','none');await expect(cta).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(mapButton).toHaveCSS('padding-left','0px');
 const map=page.locator('.directory-map .map');await map.scrollIntoViewIfNeeded();
 await expect(map).toHaveAttribute('data-map-zoom',/\d+/);
 const start=Number(await map.getAttribute('data-map-zoom'));
 const rect=(await map.boundingBox())!;
 await page.mouse.move(rect.x+rect.width*.75,rect.y+rect.height*.6);
 await expect(map).toHaveAttribute("data-wheel-ready","true");
 await expect(map).toHaveCSS("cursor","grab");
 await page.mouse.wheel(0,-450);
 await expect.poll(async()=>Number(await map.getAttribute('data-map-zoom'))).toBeGreaterThan(start);
});

test('Material Symbols are registered SVGs with visible glyphs on desktop and mobile',async({page})=>{
 const checked=new Set<string>();
 async function audit(){
  const issues=await page.locator('[data-icon]').evaluateAll(async nodes=>{
   const distinct=new Map<string,Element>();
   for(const el of nodes){
    if(el.getClientRects().length&&getComputedStyle(el).visibility!=="hidden")distinct.set(el.getAttribute('data-icon')!,el);
   }
   const results=await Promise.all([...distinct].map(async([name,el])=>{
    if(el.textContent?.trim())return {name,error:'literal text instead of icon'};
    const css=getComputedStyle(el).maskImage;
    const url=el instanceof HTMLImageElement?el.src:css.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if(!url)return {name,error:'missing SVG mask'};
    try{
     const img=new Image();img.src=url;await img.decode();
     const canvas=document.createElement('canvas');canvas.width=canvas.height=24;
     const ctx=canvas.getContext('2d')!;ctx.drawImage(img,0,0,24,24);
     const pixels=ctx.getImageData(0,0,24,24).data;let opaque=0,transparent=0;
     for(let i=3;i<pixels.length;i+=4){if(pixels[i]>0)opaque++;else transparent++}
     return {name,error:opaque&&transparent?'':'blank or solid square glyph'};
    }catch{return {name,error:'SVG failed to decode'};}
   }));
   return results;
  });
  for(const result of issues){expect(result.error,result.name).toBe('');checked.add(result.name)}
 }
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  await expect(page.locator('a[href="#/instituciones?vista=mapa"] [data-icon=map]')).toBeVisible();
  await expect(page.locator('.hero-links [data-icon=map]')).toHaveCSS('mask-image',/^url\(/);
  await page.getByRole('combobox',{name:'Buscar un curso o una temática'}).fill('gastronomia');await expect(page.getByRole('option').first()).toBeVisible();await audit();
  await page.goto('/#/instituciones');
  await expect(page.locator('.directory-map-button').first()).toBeVisible();await audit();
  await page.goto('/#/cursos?anio=todos');await audit();
  await page.goto('/#/cursos/arboricultura-y-practica-de-vivero-ambiente');await audit();
 }
 for(const required of ['map','account_balance','search','menu','location_on','mail','expand_more','payments','schedule'])expect(checked.has(required),required).toBe(true);
});


for(const width of [320,390,768]){
 test('mobile catalogue two equal controls and complete synced filter drawer '+width,async({page})=>{
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const row=page.locator('.mobile-filter-row'),search=page.locator('.catalogue-search-row');
  await expect(row.getByRole('button')).toHaveCount(2);
  const locality=row.getByRole('button',{name:'Localidad',exact:true}),more=row.getByRole('button',{name:/^Más filtros/});
  const [a,b,c]=await Promise.all([locality.boundingBox(),more.boundingBox(),search.boundingBox()]);
  expect(a!.x).toBeCloseTo(c!.x,0);expect(b!.x+b!.width).toBeCloseTo(c!.x+c!.width,0);
  expect(a!.width).toBeCloseTo(b!.width,0);expect(a!.height).toBe(52);expect(b!.height).toBe(52);
  expect(a!.y).toBeCloseTo(b!.y,0);expect(a!.y).toBeGreaterThanOrEqual(c!.y+c!.height);
  expect(await row.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBeTruthy();
  await locality.click();const single=page.getByRole('dialog',{name:'Localidad'});
  await single.getByRole('radio',{name:'Banfield',exact:true}).check();
  await single.getByRole('button',{name:'Confirmar',exact:true}).click();await expect(single).toHaveCount(0);
  await expect(locality).toHaveText('Banfield');await expect(locality.locator('span').first()).toHaveCSS('font-weight','700');await expect(page.getByRole('button',{name:'Quitar filtro Banfield'})).toBeVisible();
  await more.click();const drawer=page.getByRole('dialog',{name:'Filtrar cursos'});
  for(const name of ['Área temática','Localidad','Modalidad','Institución','Tipo de formación','Año','Carga horaria'])await expect(drawer.getByRole('button',{name,exact:true})).toBeVisible();
  await expect(drawer.getByRole('switch',{name:'Cerca mío'})).toBeVisible();
  await expect(drawer.getByRole('button',{name:'Localidad',exact:true}).locator('span').first()).toHaveCSS('font-weight','700');
  await drawer.getByRole('button',{name:'Localidad',exact:true}).click();
  await expect(drawer.getByRole('radio',{name:'Banfield',exact:true})).toBeChecked();
  await drawer.getByRole('radio',{name:'Temperley',exact:true}).check();
  await drawer.getByRole('button',{name:'Institución',exact:true}).click();
  const filterSearch=drawer.getByRole('searchbox',{name:'Buscar opciones de Institución'});
  await filterSearch.fill('zzzinexistente');await expect(drawer.getByText('No encontramos opciones.')).toBeVisible();
  await drawer.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(drawer).toHaveCount(0);
  await expect(locality).toHaveText('Banfield');
  await more.click();await drawer.getByRole('button',{name:'Localidad',exact:true}).click();
  await drawer.getByRole('radio',{name:'Temperley',exact:true}).check();
  await drawer.getByRole('button',{name:/Ver resultados/}).click();await expect(drawer).toHaveCount(0);
  await expect(locality).toHaveText('Temperley');await expect(page.getByRole('button',{name:'Quitar filtro Temperley'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Quitar filtro Banfield'})).toHaveCount(0);
  const chips=page.locator('.active-filters-row'),chipBox=await chips.boundingBox();
  expect(chipBox!.y).toBeGreaterThanOrEqual(a!.y+a!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 });
}


test('course year chip shares attribute typography and address is 14 px everywhere',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  for(const route of ['#/','#/cursos?anio=2026']){
   await page.goto('/'+route);
   const card=page.locator('.course-card').filter({has:page.locator('.edition-chip')}).filter({has:page.locator('.course-card-institution')}).filter({has:page.locator('.formation-chip')}).first();
   const year=card.locator('.edition-chip'),formation=card.locator('.formation-chip');
   await expect(year).toBeVisible();
   if(route.includes('anio'))await expect(year).toHaveText('2026');
   await expect(year).toHaveCSS('font-weight','500');
   for(const property of ['font-size','font-weight','line-height','padding-top','padding-right','background-color','color','border-radius'])
    await expect(year).toHaveCSS(property,await formation.evaluate((el,name)=>getComputedStyle(el).getPropertyValue(name),property));
    await expect(card.locator('.course-card-institution .institution')).toHaveCSS('font-size','15px');
  }
 }
});


test('desktop enrollment contact popover is a wide flat list with whole-row hover',async({page})=>{
 for(const width of [1440,1024,851]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos/huerta-agroecologica-actividades-agropecu');
  await page.getByRole('button',{name:'Contactar a la institución'}).click();
  const popup=page.getByRole('region',{name:'Contactar a la institución'}),links=popup.locator('.contact-action');
  await expect(popup).toBeVisible();expect((await popup.boundingBox())!.width).toBeGreaterThanOrEqual(360);
  const email=popup.getByRole('link',{name:'Escribinos un correo electrónico',exact:true});
  await expect(email).toBeVisible();await expect(email.locator('span').last()).toHaveCSS('white-space','nowrap');
  const a=await links.all();let lastBottom=0;
  for(const link of a){
   await expect(link).toHaveCSS('border-top-width','0px');
   const b=await link.boundingBox();expect(b!.y).toBeGreaterThanOrEqual(lastBottom);lastBottom=b!.y+b!.height;
   expect(await link.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
  }
  await email.hover();await expect(email).toHaveCSS('background-color','rgb(232, 241, 255)');
  await expect(email).toHaveCSS('text-decoration-line','none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.keyboard.press('Escape');
 }
});


test('retro home gradient, violet announcement, footer navy links and grouped course cards',async({page})=>{
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  const hero=page.locator('.hero'),banner=page.locator('.course-announcement');
  await expect(hero.locator('.hero-art')).toHaveCount(0);
  await expect(hero).toHaveCSS('background-image',/radial-gradient/);
  await expect(banner).toHaveCSS('background-color','rgb(118, 93, 204)');
  await expect(banner.locator('.announcement-inner')).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(banner.locator('.announcement-detail')).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(banner).toContainText('Nuevos cursos 2027');await expect(banner).toContainText('Ver cursos');
  await expect(page.locator('footer .footer-links a').first()).toHaveCSS('color','rgb(11, 40, 80)');
  await expect(page.locator('footer .footer-links h3').first()).toHaveCSS('font-weight','800');
  const logo=page.locator('footer .municipal-mark'),box=await logo.boundingBox();
  expect(box!.width/box!.height).toBeCloseTo(286/72,1);
  for(const part of await logo.locator('img').all()){
   const b=await part.boundingBox();expect(b!.x).toBeGreaterThanOrEqual(box!.x-1);expect(b!.x+b!.width).toBeLessThanOrEqual(box!.x+box!.width+1);
   expect(b!.y).toBeGreaterThanOrEqual(box!.y-1);expect(b!.y+b!.height).toBeLessThanOrEqual(box!.y+box!.height+1);
  }
  const card=page.locator('.course-card-link').filter({has:page.locator('.course-card-institution')}).first();
  await expect(card).toHaveCSS('gap','12px');
  const groups=await Promise.all(['.course-card-heading','.course-card-institution','.course-attributes','.course-link'].map(s=>card.locator(s).boundingBox()));
  for(let i=1;i<groups.length;i++)expect(groups[i]!.y-groups[i-1]!.y-groups[i-1]!.height).toBeGreaterThanOrEqual(11);
  await expect(card.locator('.institution')).toHaveCSS('color','rgb(86, 97, 112)');
  await expect(card.locator('.course-card-site')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});


test('continuous page scrolling across map does not zoom until the wheel rests',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/#/cursos?anio=todos&vista=mapa');
 const map=page.getByRole('region',{name:'Mapa de cursos'});
 await expect(map).toHaveAttribute('data-map-zoom',/\d+/);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 const rect=(await map.boundingBox())!;
 const point={x:rect.x+rect.width*.7,y:rect.y-60};
 expect(point.y).toBeGreaterThan(0);expect(point.y).toBeLessThan(900);
 await page.mouse.move(point.x,point.y);
 const zoom=await map.getAttribute('data-map-zoom');
 await expect(map).toHaveAttribute('data-wheel-ready','false');
 await page.mouse.wheel(0,130);
 await expect.poll(()=>map.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x,p.y)),point)).toBe(true);
 // Additional events in the same scroll burst must still scroll the page.
 const before=await page.evaluate(()=>scrollY);
 await page.mouse.wheel(0,70);
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before);
 await expect(map).toHaveAttribute('data-map-zoom',zoom!);
 await expect(map).toHaveAttribute('data-wheel-ready','false');
 await expect(map).toHaveCSS('cursor','default');
 await expect(map).toHaveAttribute('data-wheel-ready','true');
 await expect(map).toHaveCSS('cursor','grab');
 const stopped=await page.evaluate(()=>scrollY);
 await page.mouse.wheel(0,-300);
 await expect.poll(async()=>Number(await map.getAttribute('data-map-zoom'))).toBeGreaterThan(Number(zoom));
 expect(await page.evaluate(()=>scrollY)).toBe(stopped);
 await page.mouse.move(5,point.y);
 await expect(map).toHaveAttribute('data-wheel-ready','false');
 await page.mouse.wheel(0,100);
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(stopped);
});

test('new supplied brand retains its complete aspect ratio on all viewports',async({page})=>{
 for(const width of [1440,1180,1021,768,720,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  for(const brand of [page.locator('header .brand'),page.locator('footer .brand')]){
   const img=brand.locator('img');
   await expect(img).toHaveCount(1);await expect(img).toBeVisible();
   await expect(img).toHaveAttribute('src',/brand\/design-2-logo\.webp$/);
   await expect(brand).toHaveAttribute('aria-label','Aprender Lomas, inicio');
   await expect.poll(()=>img.evaluate(el=>[(el as HTMLImageElement).naturalWidth,(el as HTMLImageElement).naturalHeight])).toEqual([2048,682]);
   expect(await img.evaluate(el=>{const image=el as HTMLImageElement,b=image.getBoundingClientRect();return Math.abs(b.width/b.height-image.naturalWidth/image.naturalHeight)<.02})).toBeTruthy();
   await expect(img).toHaveCSS('filter','none');
  }
  const header=page.locator('.nav-inner'),brand=header.locator('.brand');
  const controls=header.locator(width>1020?'.navigation':'.mobile-nav-controls');
  const [b,c]=await Promise.all([brand.boundingBox(),controls.boundingBox()]);
  expect(b!.x+b!.width).toBeLessThanOrEqual(c!.x+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});

test('mobile hamburger pushes the content left and reverses the same motion on close',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#/');
 const main=page.locator('.page-content'),panel=page.locator('.mobile-nav-panel'),header=page.locator('.header-shell');
 const before=await header.boundingBox(),scroll=await page.evaluate(()=>scrollY);
 const animate=()=>page.evaluate(async()=>{
  const content=document.querySelector<HTMLElement>('.page-content')!,menu=document.querySelector<HTMLElement>('.mobile-nav-panel')!,toggle=document.querySelector<HTMLButtonElement>('.mobile-menu')!;
  const frames:{page:number;menu:number}[]=[];
  const start=performance.now();toggle.click();
  await new Promise<void>(resolve=>{const sample=()=>{frames.push({page:content.getBoundingClientRect().left,menu:menu.getBoundingClientRect().left});if(performance.now()-start<330)requestAnimationFrame(sample);else resolve()};requestAnimationFrame(sample)});
  return frames;
 });
 const enter=await animate();
 expect(enter.some(f=>f.page < -10&&f.page > -380&&f.menu>10&&f.menu<380)).toBe(true);
 expect(enter.every(f=>Math.abs(f.menu-f.page-390)<2)).toBe(true);
 await expect.poll(async()=>Math.round((await main.boundingBox())!.x)).toBe(-390);
 await expect(panel).toBeVisible();await expect(main).toHaveJSProperty('inert',true);
 expect((await header.boundingBox())!.x).toBe(before!.x);
 const exit=await animate();
 expect(exit.some(f=>f.page < -10&&f.page > -380&&f.menu>10&&f.menu<380)).toBe(true);
 expect(exit.every(f=>Math.abs(f.menu-f.page-390)<2)).toBe(true);
 await expect(panel).toBeHidden();await expect.poll(async()=>Math.round((await main.boundingBox())!.x)).toBe(0);
 await expect(main).toHaveJSProperty('inert',false);
 expect(await page.evaluate(()=>scrollY)).toBe(scroll);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.getByRole('button',{name:'Abrir menú'}).click();await page.keyboard.press('Escape');
 await expect(panel).toBeHidden();await expect(page.getByRole('button',{name:'Abrir menú'})).toBeFocused();
 await page.getByRole('button',{name:'Abrir menú'}).click();await page.setViewportSize({width:1440,height:900});await expect(panel).toBeHidden();await expect(main).toHaveJSProperty('inert',false);
});

test('card labels and action geometry stay consistent across responsive widths',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const card=page.locator('.course-card-link').first(),cta=card.locator('.course-link'),label=card.locator('.category-label');
  await expect(label).toHaveCSS('border-top-width','0px');await expect(label).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await expect(label).toHaveCSS('padding-left','0px');
  const a=await cta.boundingBox(),l=await label.boundingBox(),b=await card.boundingBox();
  expect(a!.height).toBeGreaterThanOrEqual(20);expect(a!.x).toBeCloseTo(l!.x,0);expect(a!.x+a!.width).toBeLessThanOrEqual(b!.x+b!.width-12);
  await expect(cta).toHaveCSS('padding-top','0px');await expect(cta).toHaveCSS('padding-bottom','0px');await expect(cta).toHaveCSS('border-top-width','0px');
  await card.focus();await expect(cta).toHaveCSS('color','rgb(23, 104, 212)');await expect(cta).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await cta.click();await expect(page).toHaveURL(/#\/cursos\//);
 }
});

test('design 2: blue actions, cream editorial cards and concentric segment at desktop tablet mobile',async({page})=>{
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/#/cursos');
  const segment=page.locator('.result-view-switch');
  await expect(segment.locator('button[aria-pressed=true]')).toHaveCSS('background-color','rgb(23, 104, 212)');
  const radii=await segment.evaluate(el=>{
   const outer=getComputedStyle(el),inner=getComputedStyle(el.querySelector('button')!);
   return [parseFloat(outer.borderTopLeftRadius),parseFloat(inner.borderTopLeftRadius)+parseFloat(outer.paddingTop)+parseFloat(outer.borderTopWidth)];
  });
  expect(radii[0]).toBe(radii[1]);
  const card=page.locator('.course-card .card-surface').first();
  await expect(card).toHaveCSS('background-color','rgb(255, 252, 241)');
  await expect(card).toHaveCSS('border-radius','16px');
  await expect(card).toHaveCSS('padding-top','24px');await expect(card).toHaveCSS('padding-bottom','24px');
  await expect(card).toHaveCSS('padding-inline-start',width<=720?'16px':'24px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});


test('Design 2 handoff: sidebar, selectors, real thematic icons and institutional metadata',async({page})=>{
 for(const width of [1440,900,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/cursos?anio=todos');
  const sidebar=page.locator('.filter-sidebar');
  if(width>850){
   await expect(sidebar).toHaveCSS('width',width>1020?'336px':'288px');
   const selector=sidebar.getByRole('button',{name:'Área temática',exact:true});
   await expect(selector.locator('[data-icon=expand_more]')).toHaveCSS('color','rgb(32, 43, 61)');
  }else await expect(sidebar).toHaveCount(0);
  await expect(page.locator('.header')).toHaveCSS('border-bottom-left-radius','0px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.goto('/#/areas');
  const icons=page.locator('.area-card .area-card-icon [data-icon]');
  await expect(icons).toHaveCount(26);
  expect(new Set(await icons.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-icon')))).size).toBe(26);
  await page.goto('/#/instituciones');
  const card=page.locator('.directory-entry').filter({has:page.locator('.institution-card-address')}).first();
  await expect(card.locator('.institution-card-address')).not.toBeEmpty();
  await expect(card.locator('.institution-card-address [data-icon=location_on]')).toHaveCount(0);
  expect(await card.locator('.institution-card-chips .course-attribute-chip').count()).toBeLessThanOrEqual(3);
  await card.locator('.institution-card-link').click();
  const filter=page.locator('.course-section .section-head>.filter-control'),head=filter.locator('..');
  const [a,b]=await Promise.all([filter.boundingBox(),head.boundingBox()]);
  expect(a!.width/b!.width).toBeCloseTo(width>850?.5:1,1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});


test('Design 2 cards keep 24px vertical clearance and consistent corners across responsive widths',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:900});await page.goto('/#/');
  const side=width<=720?16:24;
  for(const selector of ['.stat','.course-card .card-surface','.area-card .card-surface','.institution-card .card-surface']){
   const card=page.locator(selector).first();
   await expect(card).toHaveCSS('border-radius','16px');
   await expect(card).toHaveCSS('padding-top','24px');await expect(card).toHaveCSS('padding-bottom','24px');
   await expect(card).toHaveCSS('padding-left',side+'px');await expect(card).toHaveCSS('padding-right',side+'px');
   const cta=card.locator('.course-link,.text-link,a').last();
   const [a,b]=await Promise.all([cta.boundingBox(),card.boundingBox()]);
   expect(b!.y+b!.height-(a!.y+a!.height)).toBeGreaterThanOrEqual(23);
  }
  await expect(page.locator('.hero')).toHaveCSS('border-radius','16px');
  await expect(page.locator('.hero-search')).toHaveCSS('border-radius','8px');
  await expect(page.locator('.area-card-icon').first()).toHaveCSS('border-radius','8px');
  await expect(page.locator('.institution-photo img').first()).toHaveCSS('border-radius','8px');
  await page.goto('/#/instituciones');
  const directory=page.locator('.directory-entry-surface').first();
  await expect(directory).toHaveCSS('border-radius','16px');
  await expect(directory).toHaveCSS('padding-top','24px');await expect(directory).toHaveCSS('padding-bottom','24px');
  await expect(directory).toHaveCSS('padding-left',side+'px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});


test('Design 2 shared editorial card spacing, typography and CTA across all widths',async({page})=>{
 for(const width of [1440,768,390,320]){
  await page.setViewportSize({width,height:1000});await page.goto('/#/');
  for(const selector of ['.course-grid','.area-grid','.home-institutions']){
   await expect(page.locator(selector).first()).toHaveCSS('column-gap','16px');
  }
  for(const selector of ['.course-card','.area-card','.institution-card']){
   const card=page.locator(selector+' .card-surface').first();
   await expect(card).toHaveCSS('gap','12px');
   await expect(card.locator('h3')).toHaveCSS('font-size',width<=720?'21px':'23px');
   const cta=card.locator('.course-link,.text-link');
   await expect(cta).toHaveCSS('font-size','14px');await expect(cta).toHaveCSS('font-weight','700');
   const before=await cta.boundingBox(),surface=await card.boundingBox();
   expect(surface!.y+surface!.height-before!.y-before!.height).toBeGreaterThanOrEqual(23);
  }
  const subsede=page.locator('.course-card').filter({has:page.getByRole('heading',{name:'Manicuría',exact:true})}).first();
  await expect(subsede.locator('.course-card-locality')).toHaveText('— San José');
  await expect(subsede.locator('.course-card-site')).toHaveCount(0);
  const institution=page.locator('.home-institutions .institution-card-address').first();
  await expect(institution).not.toBeEmpty();await expect(institution.locator('[data-icon=location_on]')).toHaveCount(0);
 }
 // Every rendered course uses the locality, without a separate institutional site row.
 await page.goto('/#/cursos?anio=todos');
 await expect(page.locator('.course-card-locality').first()).toBeVisible();
 await expect(page.locator('.course-card-site')).toHaveCount(0);
});

test('Design 2 inputs use one continuous active stroke, neutral search glyphs and no map zoom underline',async({page,context})=>{
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:-34.76,longitude:-58.4});
 await page.setViewportSize({width:1440,height:1000});await page.goto('/#/cursos?anio=todos');
 const search=page.locator('.catalogue-search .search-control').first();
 const expectStroke=async (el:import('@playwright/test').Locator)=>{
  await expect(el).toHaveCSS('border-top-color','rgb(23, 104, 212)');
  await expect(el).toHaveCSS('outline-style','none');
  await expect(el).toHaveCSS('box-shadow','rgb(23, 104, 212) 0px 0px 0px 1px inset');
 };
 await search.getByRole('combobox').focus();await expectStroke(search);
 await expect(search.locator('[data-icon=search]')).toHaveCSS('color','rgb(86, 97, 112)');
 const selector=page.locator('.filter-sidebar').getByRole('button',{name:'Área temática',exact:true});
 await selector.click();await expectStroke(selector);
 const input=page.getByRole('searchbox',{name:'Buscar opciones de Área temática'});
 await input.focus();await expectStroke(input);
 await expect(input.locator('..').locator('[data-icon=search]')).toHaveCSS('color','rgb(86, 97, 112)');
 await page.keyboard.press('Escape');
 const near=page.locator('.filter-sidebar .near-toggle-card');
 await expect(near).toHaveCSS('color','rgb(32, 43, 61)');
 await expect(near.locator('.near-toggle-description')).toHaveCSS('color','rgb(32, 43, 61)');
 await expect(near.locator('strong')).toHaveText('5 km');await expect(near.locator('strong')).toHaveCSS('font-weight','700');
 await near.click();await expect(near).toHaveAttribute('aria-checked','true');await expect(near).toHaveCSS('color','rgb(32, 43, 61)');
 await expect(page.getByRole('slider',{name:'Distancia'})).toBeVisible();
 await page.getByRole('slider',{name:'Distancia'}).press('ArrowRight');await expect(near.locator('strong')).toHaveText('6 km');
 await page.goto('/#/instituciones');
 await expect(page.locator('.leaflet-control-zoom a')).toHaveCount(2);
 for(const control of await page.locator('.leaflet-control-zoom a').all()){
  await control.hover();await expect(control).toHaveCSS('text-decoration-line','none');
 }
 await page.setViewportSize({width:390,height:900});await page.goto('/#/cursos?anio=todos');
 await page.getByRole('button',{name:/^Más filtros/}).click();
 const drawer=page.getByRole('dialog',{name:'Filtrar cursos'});
 await drawer.getByRole('button',{name:'Área temática',exact:true}).click();
 const mobileSearch=drawer.getByRole('searchbox',{name:'Buscar opciones de Área temática'});
 await mobileSearch.focus();await expectStroke(mobileSearch);
 await expect(mobileSearch.locator('..').locator('[data-icon=search]')).toHaveCSS('color','rgb(86, 97, 112)');
});

test('Design 2 dropdown footer, navigation hover and independent map text action',async({page})=>{
 for(const width of [1440,1180,1100,1021,768,390,320]){
  await page.setViewportSize({width,height:1000});await page.goto('/#/');
  if(width>1020){
   const nav=page.locator('.navigation');
   const link=nav.getByRole('link',{name:'Cursos',exact:true});
   await link.hover();await expect(link).toHaveCSS('padding-left',width<=1180?'10px':'12px');
   await expect(link).toHaveCSS('padding-right',width<=1180?'10px':'12px');
   await expect(link).toHaveCSS('padding-block-start','8px');
   await expect(link).toHaveCSS('background-color','rgb(232, 241, 255)');
   const geometry=await nav.evaluate(el=>{const logo=el.parentElement!.querySelector('.brand')!.getBoundingClientRect(),items=[...el.children].map(x=>x.getBoundingClientRect());return {gap:items[0].left-logo.right,right:items.at(-1)!.right}});
   expect(geometry.gap).toBeGreaterThanOrEqual(8);expect(geometry.right).toBeLessThanOrEqual(width);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.goto('/#/instituciones');
  const row=page.locator('.directory-entry').filter({has:page.locator('.directory-map-button')}).first();
  const cta=row.locator('.institution-card-link'),map=row.locator('.directory-map-button');
  for(const action of [cta,map]){
   await expect(action).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   await expect(action).toHaveCSS('border-top-width','0px');await expect(action).toHaveCSS('padding-left','0px');
   await expect(action).toHaveCSS('font-size','14px');await expect(action).toHaveCSS('font-weight','700');
  }
  await expect(map.locator('[data-icon]')).toHaveCount(0);
  await map.hover();await expect(map).toHaveCSS('text-decoration-line','underline');
  await expect(cta).toHaveCSS('text-decoration-line','none');
  await map.click();await expect(row).toHaveClass(/is-selected/);
 }
 await page.setViewportSize({width:1440,height:1000});await page.goto('/#/cursos');
 await page.locator('.filter-sidebar').getByRole('button',{name:'Área temática',exact:true}).click();
 const menu=page.locator('.filter-menu');
 await expect(menu).toHaveCSS('border-radius','16px');
 await expect(menu.getByRole('searchbox')).toHaveCSS('border-radius','8px');
 expect(await menu.evaluate(el=>{const outer=getComputedStyle(el),inner=getComputedStyle(el.querySelector('.filter-option-search')!);return parseFloat(outer.borderTopLeftRadius)===parseFloat(inner.borderTopLeftRadius)+parseFloat(outer.paddingTop)+parseFloat(outer.borderTopWidth)})).toBe(true);
 const footer=page.locator('.filter-menu-actions');
 await expect(footer.getByRole('button',{name:'Confirmar (0)'})).toHaveCSS('border-radius','8px');
 for(const side of ['left','right','bottom'])await expect(footer).toHaveCSS('padding-'+side,'6px');
 await expect(footer).toHaveCSS('padding-top','12px');
 await expect(footer.getByRole('button',{name:'Confirmar (0)'})).toBeVisible();
 await expect(footer.getByRole('button',{name:'Limpiar'})).toBeVisible();
});

test('Design 2 featured ribbons sit on the category line without clipping at all widths',async({page})=>{
 for(const width of [1440,1021,900,768,390,320]){
  await page.setViewportSize({width,height:1000});await page.goto('/#/');
  const ribbons=page.locator('.featured-ribbon');await expect(ribbons).not.toHaveCount(0);
  for(const ribbon of await ribbons.all()){
   const row=ribbon.locator('..'),category=row.locator('.category-label'),surface=row.locator('xpath=ancestor::a');
   const [r,c,s]=await Promise.all([ribbon.boundingBox(),category.boundingBox(),surface.boundingBox()]);
   expect(r!.x+r!.width).toBeCloseTo(s!.x+s!.width,0);
   expect(c!.x+c!.width).toBeLessThanOrEqual(r!.x-7);
   expect(c!.y-r!.y).toBeCloseTo(3,0);
   await expect(ribbon).toHaveCSS('font-size','13px');await expect(category).toHaveCSS('font-size','13px');
  }
  for(const selector of ['.hero','.course-section','.course-announcement']){
   const surface=page.locator(selector).first();
   if(selector==='.course-announcement'){
    await expect(surface).toHaveCSS('background-image','none');
    await expect(surface).toHaveCSS('background-color','rgb(118, 93, 204)');
   }else{
    await expect(surface).toHaveCSS('background-image',selector==='.hero'?/^linear-gradient.*linear-gradient.*radial-gradient/:/^linear-gradient.*linear-gradient.*linear-gradient/);
    await expect(surface).toHaveCSS('background-size','24px 24px, 24px 24px, 100% 100%');
    await expect(surface).toHaveCSS('background-repeat','repeat, repeat, no-repeat');
   }
   const noise=await surface.evaluate(el=>{const style=getComputedStyle(el,'::before');return {filter:style.filter,opacity:Number(style.opacity),pointerEvents:style.pointerEvents}});
   if(selector==='.hero'){
    expect(noise.filter).toContain('#paper-noise');expect(noise.opacity).toBeCloseTo(.19,3);expect(noise.pointerEvents).toBe('none');
    expect(await surface.evaluate(el=>getComputedStyle(el,'::before').maskImage)).toContain('gradient');
   }else expect(noise.filter).toBe('none');
  }
  await expect(page.locator('filter#paper-noise feTurbulence')).toHaveAttribute('type','fractalNoise');
  await expect(page.locator('.site-footer')).toHaveCSS('background-image','none');
  await expect(page.locator('.footer-municipal')).toHaveCSS('background-image','none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.goto('/#/cursos?anio=todos');
  await expect(page.locator('.page-intro')).toHaveCSS('background-image',/^linear-gradient.*linear-gradient.*linear-gradient/);
  await expect(page.locator('.page-intro')).toHaveCSS('background-size','24px 24px, 24px 24px, 100% 100%');
  expect(await page.locator('.page-intro').evaluate(el=>getComputedStyle(el,'::before').filter)).toBe('none');
 }
});

test('Design 2 directory card selects map by default, detail is an independent link and pending geo has no layout shift',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:()=>{}})});
 for(const width of [1440,768,390]){
  await page.setViewportSize({width,height:900});await page.goto('/#/instituciones');
  const toggle=page.locator('.directory-near-control').getByRole('switch',{name:'Cerca mío'}),count=page.locator('.directory-count');
  const before=await count.boundingBox();
  await toggle.click();await expect(toggle).toHaveAttribute('aria-checked','true');
  await expect(page.locator('.directory-near-control .near-status')).toHaveCount(0);
  const after=await count.boundingBox();expect(after!.y).toBeCloseTo(before!.y,0);
  await toggle.click();await expect(toggle).toHaveAttribute('aria-checked','false');
  const row=page.locator('.directory-entry').filter({has:page.locator('.directory-map-button')}).first();
  const title=row.locator('h3'),map=row.locator('.directory-map-button'),detail=row.locator('.institution-card-link');
  await title.scrollIntoViewIfNeeded();const box=await title.boundingBox();
  await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);
  await expect(map).toHaveCSS('text-decoration-line','underline');await expect(detail).toHaveCSS('text-decoration-line','none');
  await page.mouse.click(box!.x+box!.width/2,box!.y+box!.height/2);
  await expect(row).toHaveClass(/is-selected/);await expect(page).toHaveURL(/#\/instituciones$/);
  await detail.hover();await expect(detail).toHaveCSS('text-decoration-line','underline');await expect(map).toHaveCSS('text-decoration-line','none');
  const url=await detail.getAttribute('href');await detail.click();await expect.poll(()=>new URL(page.url()).hash).toBe(url);
 }
});
