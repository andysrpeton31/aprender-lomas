import test from 'node:test';
import assert from 'node:assert/strict';
import {dropdownPlacement} from '../src/components/useDropdownGeometry.ts';

test('dropdowns prioritize below at or above the 240px threshold',()=>{
 assert.deepEqual(dropdownPlacement(240,500,360),{above:false,height:240});
 assert.deepEqual(dropdownPlacement(450,500,360),{above:false,height:360});
 assert.deepEqual(dropdownPlacement(239,500,360),{above:true,height:360});
});
test('dropdowns use the larger available side when neither has the minimum',()=>{
 assert.deepEqual(dropdownPlacement(100,180,360),{above:true,height:180});
 assert.deepEqual(dropdownPlacement(180,100,360),{above:false,height:180});
 assert.deepEqual(dropdownPlacement(110,110,360),{above:false,height:110});
});
