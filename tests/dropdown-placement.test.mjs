import test from 'node:test';
import assert from 'node:assert/strict';
import {dropdownPlacement} from '../src/components/useDropdownGeometry.ts';

test('dropdowns prioritize below when the measured minimum fits',()=>{
 for(const minimum of [116,176,232]){
  assert.deepEqual(dropdownPlacement(minimum,500,360,minimum),{above:false,height:minimum});
  assert.deepEqual(dropdownPlacement(minimum-1,500,360,minimum),{above:true,height:360});
 }
 assert.deepEqual(dropdownPlacement(450,500,360,232),{above:false,height:360});
});
test('dropdowns use the larger available side when neither has the minimum',()=>{
 assert.deepEqual(dropdownPlacement(100,180,360,232),{above:true,height:180});
 assert.deepEqual(dropdownPlacement(180,100,360,232),{above:false,height:180});
 assert.deepEqual(dropdownPlacement(110,110,360,232),{above:false,height:110});
});
