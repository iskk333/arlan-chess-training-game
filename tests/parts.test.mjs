import vm from 'node:vm';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../dist/',import.meta.url),sources={};
for(const file of ['puzzles.json','notation.json','next-chapters.json'])sources[file]=JSON.parse(await fs.readFile(new URL(file,root)));
const elements=new Map(),spoken=[],saved=new Map();
const el=()=>({dataset:{},children:[],value:'',textContent:'',hidden:false,disabled:false,setAttribute(){},replaceChildren(){this.children=[];},append(x){this.children.push(x);},showModal(){},close(){},addEventListener(){},focus(){}});
const context={console,assert,setTimeout:f=>f(),clearTimeout(){},document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);},querySelector:()=>el(),querySelectorAll:()=>[],createElement:el},localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},sessionStorage:{getItem:()=>null,setItem(){}},fetch:async url=>({ok:true,json:async()=>structuredClone(sources[url])}),SpeechCoach:class{stop(){}speak(t){spoken.push(t);}}};
vm.createContext(context);
const code=(await fs.readFile(new URL('app.js',root),'utf8')).replace(/^import .*\n/,'');
await vm.runInContext('(async()=>{'+code+`
assert.equal(progress.done.length,21);assert.equal(progress.part1Confirmed,true);assert.equal(JSON.parse(localStorage.getItem(key)).done.length,21);
assert.equal(data.length,105);assert.equal(new Set(data.map(p=>p.id)).size,105);assert.equal(chapters.length,25);
for(let part=0;part<5;part++){const missions=data.filter(p=>Math.floor(p.chapter/5)===part);assert.equal(missions.length,21);assert.equal(new Set(missions.map(p=>p.chapter)).size,5);}
progress.done=data.slice(0,21).map(p=>p.id);showMap();assert.equal($('menuMissions').children.length,5);assert.ok($('menuMissions').children[0].children[0].className.includes('completed'));for(let part=1;part<5;part++){const group=$('menuMissions').children[part].children[0];assert.ok(group.className.includes('unfinished'));assert.equal(group.children[1].children.length,5);}
assert.equal(partLocked(1),false);assert.equal(partLocked(2),true);assert.equal(partLocked(4),true);
const before=index;start(42);assert.equal(index,before);assert.equal(inMenu,true);
for(let part=2;part<5;part++){const group=$('menuMissions').children[part].children[0];assert.ok(group.className.includes('locked'));for(const chapter of group.children[1].children)for(const row of chapter.children[0].children[1].children)assert.equal(row.children[0].disabled,true);}
progress.done.push(data[41].id);assert.equal(partLocked(2),false);assert.equal(partLocked(4),false);showMap();assert.ok(!$('menuMissions').children[2].children[0].className.includes('locked'));progress.done.pop();
setVoice(true,false);
for(let i=21;i<data.length;i++){start(i);assert.ok($('goal').textContent);assert.equal($('prompt').textContent,current().prompt);$('hint').onclick();$('hint').onclick();$('hint').onclick();const wrong=state().legal.find(m=>m.uci!==state().answer&&!m.mate);if(wrong)attempt(wrong);$('moveInput').value=state().san;$('moveForm').onsubmit({preventDefault(){}});assert.equal(solved,true,current().title);assert.ok(JSON.parse(localStorage.getItem(key)).done.includes(current().id));}
assert.equal(progress.done.length,105);showMap();assert.ok($('menuMissions').children.every(row=>row.children[0].className.includes('completed')));
})()`,context);
await vm.runInContext('(async()=>{'+code+`
assert.equal(progress.done.length,105);assert.ok($('menuMissions').children.every(row=>row.children[0].className.includes('completed')));
$('reset').onclick();$('reset').onclick();assert.equal(progress.done.length,0);
})()`,context);
await vm.runInContext('(async()=>{'+code+`assert.equal(progress.done.length,0);})()`,context);
// An existing browser gets Part 1 credited without losing newer completions.
saved.set('arlan-chess-quest-v1',JSON.stringify({done:[22,23],tricky:[],current:21}));
await vm.runInContext('(async()=>{'+code+`assert.equal(progress.done.length,23);assert.ok(progress.done.includes(22));assert.ok(progress.done.includes(23));})()`,context);
if(process.argv.includes('--audio')){const manifest=JSON.parse(await fs.readFile(new URL('audio/manifest.json',root)));assert.deepEqual([...new Set(spoken.filter(t=>!manifest[t]))],[]);for(const path of new Set(Object.values(manifest)))assert.ok((await fs.stat(new URL(path,root))).size>100);}
console.log('Five parts, 25 chapters, 105 unique mission IDs; all 84 new solutions and completion states pass.');
