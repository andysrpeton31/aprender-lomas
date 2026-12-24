import test from "node:test";
import assert from "node:assert/strict";
import {searchScore} from "../src/data/search.ts";
import {matchesFilters,emptyFilters,durationRanges} from "../src/data/filters.ts";
test("occupation equivalences and typo",()=>{assert.ok(searchScore("peluqeria","Peluquero")<3);assert.ok(searchScore("maniculia","Manicuría")<3);assert.equal(searchScore("herreria santa marta","Herrería Banfield"),Infinity)});
test("hour boundaries and unknown duration",()=>{let c={name:"Test",category:"x"},f={...emptyFilters(),duration:[durationRanges[1].label]};assert.equal(matchesFilters(c,f,{},undefined),false);assert.equal(matchesFilters(c,f,{},{sections:[{title:"Duración",body:"60 horas"}]}),true);assert.equal(matchesFilters(c,f,{},{sections:[{title:"Duración",body:"20 horas"}]}),false)});
