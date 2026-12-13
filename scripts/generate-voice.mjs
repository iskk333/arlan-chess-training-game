import {KokoroTTS} from 'kokoro-js';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=new URL('../dist/',import.meta.url);const puzzles=JSON.parse(await fs.readFile(new URL('puzzles.json',root)));
const texts=new Set([
'Hi Arlan! Let’s look closely and find a great chess move.',
'First tap one of your pieces. Then tap where you want it to go.',
'That move is not legal. Try a highlighted square. Your king must stay safe.',
'Choose your new piece: queen, rook, bishop, or knight.',
'That is check, but it does not finish this mission’s plan. Look for the move that reaches the goal.',
'Three missions practiced! This is a great time for a little break.'
]);
for(const end of ['a check that traps the king.','a knight check that attacks the queen too.','a rook move that blocks the check.','the loose queen.'])texts.add('That move is legal. For this mission, look for '+end);
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function piece(fen,square){const rows=fen.split(' ')[0].split('/');let file=0;for(const c of rows[8-Number(square[1])]){if(/\d/.test(c))file+=+c;else{if(file==='abcdefgh'.indexOf(square[0]))return names[c.toLowerCase()];file++;}}}
function spoken(m,fen){return piece(fen,m.uci.slice(0,2))+' from '+m.uci.slice(0,2)+' to '+m.uci.slice(2,4)+(m.uci.length===5?', promoting to '+names[m.uci[4]]:'')+(m.mate?', checkmate':m.check?', check':'');}
for(const p of puzzles){
 const goals={mate:p.states.length>1?'Plan a checkmate in 2!':'Find checkmate in 1!',win:'Win the loose queen!',block:'Block the check!',fork:'Check, then win the queen!'};
 const prompt=p.goal==='mate'?'Checkmate means the king is in check and has no safe escape.':p.goal==='block'?'Your king is under attack. Use your rook to get in the way.':p.goal==='fork'?'A fork attacks two pieces at the same time. Look for a knight check.':'Look for a valuable piece you can capture safely.';
 texts.add(p.title+'. '+(p.states[0].fen.split(' ')[1]==='w'?'White':'Black')+' to move. '+goals[p.goal]+' '+prompt);
 texts.add('You found it, Arlan! '+p.why);for(const h of p.hints)texts.add(h);
 p.states.forEach((s,i)=>{const m=s.legal.find(x=>x.uci===s.answer),a=s.answer;if(i%2===0){texts.add(`Try ${piece(s.fen,a.slice(0,2))} from ${a.slice(0,2)} to ${a.slice(2,4)}${a.length===5?', and promote to '+names[a[4]]:''}.`);if(i<p.states.length-1)texts.add('Good thinking! You moved your '+spoken(m,s.fen)+'. Watch the opponent’s reply.');}else texts.add('The opponent moved their '+spoken(m,s.fen)+'. Now find your finishing move.');});
}
const lessons=JSON.parse(await fs.readFile(new URL('notation.json',root)));
for(const p of lessons){texts.add(p.rule);texts.add('You found it, Arlan! '+p.why);for(const step of p.steps)texts.add(step.text);}
for(const text of ['That’s right! Now try a new example on your own.','Not quite. Read the rule again, then try another answer.','Now choose the move name. The rule above can help you.'])texts.add(text);
const nextChapters=JSON.parse(await fs.readFile(new URL('next-chapters.json',root)));
for(const p of nextChapters){texts.add(p.title+'. '+(p.states[0].fen.split(' ')[1]==='w'?'White':'Black')+' to move. '+p.goalText+' '+p.prompt);texts.add('You found it, Arlan! '+p.why);texts.add(p.wrong);for(const h of p.hints)texts.add(h);const a=p.states[0].answer;texts.add(`Try ${piece(p.states[0].fen,a.slice(0,2))} from ${a.slice(0,2)} to ${a.slice(2,4)}${a.length===5?', and promote to '+names[a[4]]:''}.`);}
await fs.mkdir(new URL('audio/',root),{recursive:true});
console.log(`Preparing ${texts.size} Kokoro recordings`);
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'});
const manifest={};let i=0;
for(const text of texts){const id=createHash('sha256').update(text).digest('hex').slice(0,20);const path='audio/'+id+'.mp3';manifest[text]=path;try{await fs.access(new URL(path,root));}catch{const audio=await tts.generate(text,{voice:'af_heart',speed:.94});const wav=new URL('audio/'+id+'.wav',root).pathname;await audio.save(wav);execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',wav,'-codec:a','libmp3lame','-b:a','64k',new URL(path,root).pathname]);await fs.unlink(wav);}console.log(`${++i}/${texts.size}`);}
await fs.writeFile(new URL('audio/manifest.json',root),JSON.stringify(manifest,null,2));console.log('Kokoro audio ready');
