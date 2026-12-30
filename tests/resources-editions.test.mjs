import {test} from 'node:test';
import assert from 'node:assert/strict';
import {groupCourseEditions,displayCourseName,otherCourseSites} from '../src/data/courseEditions.ts';
import {availableLearningResources,publishedResourceLinks} from '../src/data/resources.ts';
import {readFileSync} from 'node:fs';
test('grouping retains every individual course edition and separates unrelated types',()=>{
 const courses=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url))).courses;
 const groups=groupCourseEditions(courses);
 assert.equal([...groups.values()].flat().length,courses.length);
 assert.ok([...groups.values()].some(g=>g.length>1));
 assert.equal(displayCourseName('Cultivo de Hongos - 2026'),'Cultivo de Hongos');
 const a={name:'Curso - 2026',category:'Área',type:'Formación'},b={...a,name:'Curso - 2027'};
 assert.equal(groupCourseEditions([a,b]).size,1);
 assert.equal(groupCourseEditions([a,{...b,type:'Taller'}]).size,2);
});
test('empty resources are hidden and vendor attribution is not educational material',()=>{
 const resources={biblioteca:{links:[{name:'HTML Codex',url:'https://htmlcodex.com'}]},tutoriales:{links:[]}};
 assert.deepEqual(availableLearningResources(resources),[]);
 assert.equal(publishedResourceLinks(resources.biblioteca).length,0);
 resources.tutoriales.links.push({name:'Video',url:'https://example.com/video'});
 assert.deepEqual(availableLearningResources(resources),['tutoriales']);
});

import {mapForHash} from '../src/data/navigation.ts';
test('map viewport restores only for the exact catalogue criteria',()=>{
 const old={hash:'#/cursos?anio=todos&vista=mapa',lat:1,lng:2,zoom:12};
 const next={...old,hash:'#/cursos?anio=2027&vista=mapa'};
 assert.equal(mapForHash(next.hash,old),undefined);
 assert.equal(mapForHash(next.hash,old,next),next);
 assert.equal(mapForHash(old.hash,old),old);
});

test('other sites counts unique confirmed sites, not editions of the same site',()=>{
 const a={url:'a',site:'site-1'},same={url:'same',site:'site-1'},b={url:'b',site:'site-2'},b2={url:'b2',site:'site-2'},c={url:'c',site:'site-3'},unknown={url:'unknown'};
 const group=[a,same,b,b2,c,unknown];
 assert.deepEqual(otherCourseSites(a,group,x=>x.site),{courses:[b,b2,c],count:2});
 assert.deepEqual(otherCourseSites(unknown,group,x=>x.site),{courses:[],count:0});
});
