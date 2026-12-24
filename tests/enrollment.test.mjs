import {test} from 'node:test';
import assert from 'node:assert/strict';
import {enrollmentOptions} from '../src/data/enrollment.ts';
test('enrollment never labels general institutional homepage as direct signup',()=>{
 const d={enrollmentLinks:[{name:'Inscribirse',url:'https://www.unlz.edu.ar/'},{name:'Formulario',url:'https://lomasdezamora.gov.ar/iframe/InscripcionDeportes.aspx'}]};
 assert.equal(enrollmentOptions(d).direct.length,1);
 assert.equal(enrollmentOptions(d).information.length,1);
 assert.equal(enrollmentOptions(d,true).direct.length,0);
 assert.equal(enrollmentOptions(d,true).information.length,0);
});
