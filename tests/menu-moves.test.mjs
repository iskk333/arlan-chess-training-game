import vm from 'node:vm';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../dist/',import.meta.url),puzzles=JSON.parse(await fs.readFile(new URL('puzzles.json',root))),notation=JSON.parse(await fs.readFile(new URL('notation.json',root)));
const elements=new Map(),session=new Map(),timers=[];
const el=()=>({dataset:{},children:[],value:'',textContent:'',hidden:false,disabled:false,setAttribute(){},replaceChildren(){this.children=[];},append(x){this.children.push(x);},showModal(){},close(){},addEventListener(){},focus(){}});
const context={console,assert,timers,setTimeout:(f,ms)=>{timers.push({f,ms});return timers.length;},clearTimeout(){},document:{getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id);},querySelector:()=>el(),querySelectorAll:()=>[],createElement:el},localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)},fetch:async url=>({ok:true,json:async()=>url==='next-chapters.json'?[]:url==='notation.json'?notation:puzzles}),SpeechCoach:class{stop(){}speak(){}}};
vm.createContext(context);
const code=(await fs.readFile(new URL('app.js',root),'utf8')).replace(/^import .*\n/,'');
await vm.runInContext('(async()=>{'+code+`
assert.equal(inMenu,true);assert.equal($('gameMain').hidden,true);assert.equal($('menuMissions').children.length,5);
assert.ok($('menuMissions').children[0].children[0].className.includes('completed'));progress.done=[];showMap();
$('menuMissions').children[0].children[0].children[1].children[0].children[0].children[1].children[0].children[0].onclick();assert.equal(inMenu,false);
click('c3');click('d5');assert.equal(solved,false);assert.equal(selected,null);
$('moveInput').value='nxd5';$('moveForm').onsubmit({preventDefault(){}});assert.equal(solved,false);
$('moveInput').value='Nxd5';$('moveForm').onsubmit({preventDefault(){}});assert.equal(solved,true);assert.equal($('completionNav').hidden,false);assert.equal($('previous').disabled,true);
$('next').onclick();assert.equal(index,1);$('completionMenu').onclick();assert.equal(inMenu,true);assert.ok($('menuMissions').children[0].children[0].className.includes('unfinished'));assert.ok($('menuMissions').children[0].children[0].children[1].children[0].children[0].children[1].children[0].children[0].className.includes('completed'));
progress.done=data.filter(p=>p.chapter===0).map(p=>p.id);showMap();assert.ok($('menuMissions').children[0].children[0].children[1].children[0].children[0].className.includes('completed'));assert.ok($('menuMissions').children[0].children[0].className.includes('unfinished'));
for(let n=0;n<3;n++){start(0);$('mouseHelp').onclick();assert.equal(mouseUses,n+1);assert.equal(mouseAllowed,true);assert.ok($('moveStatus').textContent.startsWith(String(2-n)));assert.equal(timers.at(-1).ms,3000);timers.at(-1).f();assert.equal($('moveStatus').textContent,'');click('c3');click('d5');assert.equal(solved,true);}
start(0);assert.equal($('mouseHelp').disabled,true);$('mouseHelp').onclick();assert.equal(mouseAllowed,false);assert.equal(mouseUses,3);showMap();start(1);assert.equal(mouseUses,3);
assert.equal(sessionStorage.getItem('arlan-mouse-uses'),'3');
start(20);finish();assert.equal($('next').disabled,true);assert.equal($('previous').disabled,false);$('previous').onclick();assert.equal(index,19);
})()`,context);
console.log('Menu, written notation, completion navigation and three-use session allowance pass.');
