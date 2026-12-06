import assert from 'node:assert/strict';
import {prioritizeMelody as p} from './melody-priority.mjs';
const valid={validated:true,voicedSeconds:3,noteCount:8};
assert.equal(p({vocal:valid,instrumental:valid}).primary,'vocal');
assert.equal(p({vocal:{...valid,validated:false},instrumental:valid}).primary,'instrumental');
assert.equal(p({vocal:{...valid,noteCount:2}}).status,'UNMEASURED');
assert.equal(p({}).status,'UNMEASURED');
assert.equal(p({vocal:{...valid,voicedSeconds:0},instrumental:valid}).vocalStatus,'UNAVAILABLE_OR_INSUFFICIENT');
console.log('5 vocal priority controls passed');
