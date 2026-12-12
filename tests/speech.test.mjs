import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SpeechCoach} from '../dist/speech.mjs';
const sources=[];
class Context{async resume(){} async decodeAudioData(bytes){return bytes;} createBufferSource(){const s={connect(){},start(){this.started=true;},stop(){this.stopped=true;}};sources.push(s);return s;}}
globalThis.window={AudioContext:Context};
globalThis.fetch=async url=>url==='audio/manifest.json'?{ok:true,json:async()=>({Question:'q.mp3',Correct:'c.mp3',Reply:'r.mp3'})}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};
test('preloads recordings and plays without device speech synthesis',async()=>{const errors=[];const s=new SpeechCoach(e=>errors.push(e));assert.equal(await s.ready,true);assert.equal(s.buffers.size,3);s.speak('Question');await Promise.resolve();assert.equal(s.active.started,true);assert.deepEqual(errors,[]);s.stop();});
test('queues a reply without cutting off success feedback, and stops immediately',async()=>{const s=new SpeechCoach();await s.ready;s.speak('Correct');await Promise.resolve();const first=s.active;s.speak('Reply',true);await Promise.resolve();assert.equal(s.active,first);assert.equal(s.queue.length,1);first.onended();assert.notEqual(s.active,first);const next=s.active;s.stop();assert.equal(next.stopped,true);assert.equal(s.active,null);assert.equal(s.queue.length,0);});
test('switching off before pending playback prevents late audio',async()=>{const s=new SpeechCoach();await s.ready;s.speak('Question');s.stop();await Promise.resolve();assert.equal(s.active,null);});
test('missing recording reports an error without robotic fallback',async()=>{const errors=[];const s=new SpeechCoach(e=>errors.push(e));await s.ready;s.speak('Missing');await Promise.resolve();assert.equal(errors.length,1);assert.equal(s.active,null);});
