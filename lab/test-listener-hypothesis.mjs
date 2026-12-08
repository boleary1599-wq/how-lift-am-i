import assert from 'node:assert/strict';
import {listenerHypothesis as h} from './listener-hypothesis.mjs';
const t={title:'New Tune',artist:'Artist A'},c={title:'Old Tune',artist:'Artist B'};
const s=content=>({url:'https://example.org/discussion',content});
const good='The verse melody of Artist A New Tune reminds me of Artist B Old Tune.';
assert.equal(h(s(good),t,c).classification,'unverified-listener-hypothesis');
assert.equal(h(s(good),t,c).audioMeasured,false);
for(const bad of ['Artist A New Tune sounds like Artist B Old Tune in atmosphere.','Artist A New Tune verse melody does not resemble Artist B Old Tune.','Artist A New Tune verse melody resembles Artist B Other Tune.','Artist A New Tune sampled Artist B Old Tune.','Artist A New Tune has a verse melody. Artist B Old Tune sounds like another song.','Artist A New Tune verse melody resembles Artist B Old Tunes.'])assert.equal(h(s(bad),t,c),null,bad);
assert.equal(h({...s(good),url:'javascript:alert(1)'},t,c),null);
console.log('R3 nine listener hypothesis controls passed');

assert.ok(h(s('Artist A New Tune is a new release. Its verse melody reminds me of Artist B Old Tune.'),t,c));
assert.equal(h(s('Artist A New Tune is a new release. Artist C Other Song verse melody resembles Artist B Old Tune.'),t,c),null);
assert.equal(h(s('Artist A New Tune is a new release. Its verse melody does not resemble Artist B Old Tune.'),t,c),null);
console.log('R5 three contextual controls passed');
