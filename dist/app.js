import { SpeechCoach } from './speech.mjs?v=105';
const $=id=>document.getElementById(id);
const chapters=[['⌕','Chess detective','Notice what matters'],['♜','Checkmate magic','Find the finishing move'],['♞','Double trouble','Two targets at once'],['✦','Think ahead','Bonus · two-move plans'],['✎','Write your moves','Learn English notation'],["\u2315", "Diagonal checks", "New practice"],["\u2315", "Knight checks", "New practice"],["\u2315", "File checks", "New practice"],["\u2315", "Queen checks", "New practice"],["\u2315", "Pawn checks", "New practice"],["\u265c", "Save a rook", "New practice"],["\u265c", "Save a queen", "New practice"],["\u265c", "Save a knight", "New practice"],["\u265c", "Save a bishop", "New practice"],["\u265c", "Find a safe retreat", "New practice"],["\u2696", "Knight takes rook", "New practice"],["\u2696", "Bishop for rook", "New practice"],["\u2696", "Pawn takes knight", "New practice"],["\u2696", "Rook takes queen", "New practice"],["\u2696", "Bishop takes queen", "New practice"],["\u2659", "Passed pawns", "New practice"],["\u2659", "Capture and promote", "New practice"],["\u2659", "Active kings", "New practice"],["\u2659", "Promotion races", "New practice"],["\u2659", "Knight promotions", "New practice"]];
const names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
let inMenu=true,mouseAllowed=false,mouseUses=0,helpTimer;
try{mouseUses=Math.min(3,Math.max(0,Number(sessionStorage.getItem('arlan-mouse-uses'))||0));}catch{}
const key='arlan-chess-quest-v1';let data,progress={done:[],tricky:[],current:0},index=0,ply=0,selected=null,fen='',hint=0,solved=false,flipped=false,busy=false,last=[],voice=false,sessionCount=0,generation=0,resetArmed=false,notationStep=0,notationAnswered=false;
try{const p=JSON.parse(localStorage.getItem(key));if(p&&Array.isArray(p.done)&&Array.isArray(p.tricky))progress=p;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{$('storageNote').textContent='Progress cannot be saved in this browser.';}}
const speech=new SpeechCoach(t=>{$('narrationStatus').textContent=t;$('voiceStatus').textContent=t;$('welcomePreference').textContent=t;},()=>{$('beginVoice').disabled=false;$('beginVoice').textContent='♫ Play with Kokoro';$('welcomePreference').textContent='Natural voice is ready. Every question and reply is prepared.';});
function say(t,append=false){const breakText='Three missions practiced! This is a great time for a little break.';if(t.endsWith(' '+breakText)){speech.speak(t.slice(0,-breakText.length-1),append);speech.speak(breakText,true);}else speech.speak(t,append);}
function question(){if(current().goal==='notation')return current().steps[notationStep].text;return current().title+'. '+(current().states[0].fen.split(' ')[1]==='w'?'White':'Black')+' to move. '+$('goal').textContent+' '+$('prompt').textContent;}
function setVoice(on,read=true){voice=on;$('voice').setAttribute('aria-pressed',String(on));$('voice').textContent=on?'♫ Voice on':'♫ Voice off';$('autoVoice').checked=on;try{localStorage.setItem('arlan-auto-voice',String(on));}catch{}if(on&&read&&data&&!inMenu)say($('feedback').textContent||question());else if(!on)speech.stop();}
function message(t,success=false,append=false){$('feedback').textContent=t;$('feedback').className=success?'success':'';if(voice)say(t,append);}
function spokenMove(m,fromFen){const piece=pieces(fromFen)[m.uci.slice(0,2)];return names[piece.type]+' from '+m.uci.slice(0,2)+' to '+m.uci.slice(2,4)+(m.uci.length===5?', promoting to '+names[m.uci[4]]:'')+(m.mate?', checkmate':m.check?', check':'');}
function pieces(f){const result={};f.split(' ')[0].split('/').forEach((row,r)=>{let c=0;for(const ch of row){if(/\d/.test(ch))c+=+ch;else{result['abcdefgh'[c]+(8-r)]={type:ch.toLowerCase(),color:ch===ch.toUpperCase()?'w':'b'};c++;}}});return result;}
function current(){return data[index];}function state(){return current().states[ply];}
function board(){const pos=pieces(fen),turn=fen.split(' ')[1];$('board').replaceChildren();const ranks=flipped?[1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1],files=flipped?'hgfedcba':'abcdefgh';let dest=selected&&!solved&&!busy?state().legal.filter(x=>x.uci.startsWith(selected)).map(x=>x.uci.slice(2,4)):[];
 for(const [ri,r] of ranks.entries())for(const [fi,f] of [...files].entries()){const sq=f+r,p=pos[sq],b=document.createElement('button');b.className='square'+((('abcdefgh'.indexOf(f)+r)%2===0)?' dark':'')+(selected===sq?' selected':'')+(dest.includes(sq)?' target':'')+(last.includes(sq)?' last':'');b.setAttribute('aria-label',`${sq}${p?', '+(p.color==='w'?'White ':'Black ')+names[p.type]:', empty'}`);b.setAttribute('aria-pressed',String(selected===sq));b.dataset.square=sq;
 if(p){const img=document.createElement('img');img.src=`pieces/${p.color}${p.type}.png`;img.alt='';img.draggable=false;b.append(img);}if(fi===0){let x=document.createElement('span');x.className='coord rank';x.textContent=r;b.append(x);}if(ri===7){let x=document.createElement('span');x.className='coord file';x.textContent=f;b.append(x);}b.onclick=()=>click(sq);$('board').append(b);}
 $('turn').textContent=solved?'★ Mission complete':busy?'Opponent’s reply…':(turn==='w'?'○ White':'● Black')+' to move';
 if(current().goal==='notation'){$('turn').textContent=solved?'★ Lesson complete':'Watch the highlighted move';$('step').textContent=['Learn together','Try with help','Try on your own'][notationStep];return;}
 $('step').textContent=current().states.length>1?`Your move ${Math.min(Math.floor(ply/2)+1,2)} of 2`:'One move to find';
}
function refreshNav(){let total=progress.done.filter(id=>data.some(p=>p.id===id)).length;$('stars').textContent=`★ ${total} / ${data.length}`;$('chapters').replaceChildren();chapters.forEach(([icon,name,sub],c)=>{if(Math.floor(c/5)!==Math.floor(current().chapter/5))return;let b=document.createElement('button');b.className='chapter'+(current().chapter===c?' active':'');b.setAttribute('aria-current',current().chapter===c?'step':'false');const all=data.filter(p=>p.chapter===c);b.innerHTML=`<span class="icon">${icon}</span><span><b>${name}</b><small>${all.filter(p=>progress.done.includes(p.id)).length} / ${all.length} stars</small></span>`;b.onclick=()=>{let next=data.findIndex(p=>p.chapter===c&&!progress.done.includes(p.id));start(next<0?data.findIndex(p=>p.chapter===c):next);};$('chapters').append(b);});}
function partLocked(part){const last=data.filter(p=>Math.floor(p.chapter/5)===1).at(-1);return part>=2&&(!last||!progress.done.includes(last.id));}
function start(i){i=Math.max(0,Math.min(i,data.length-1));if(partLocked(Math.floor(data[i].chapter/5))){showMap();return;}inMenu=false;$('mainMenu').hidden=true;$('gameMain').hidden=false;mouseAllowed=false;$('moveInput').value='';$('moveStatus').textContent='';$('completionNav').hidden=true;speech.stop();generation++;notationStep=0;notationAnswered=false;index=Math.max(0,Math.min(i,data.length-1));ply=0;hint=0;selected=null;solved=false;busy=false;last=[];fen=current().states[0].fen;progress.current=index;save();$('feedback').textContent='';$('feedback').className='';$('promotion').hidden=true;$('next').hidden=true;$('hint').hidden=false;$('hint').textContent='☀ Give me a hint';$('title').textContent=current().title;$('chapterLabel').textContent=chapters[current().chapter][1];$('counter').textContent=`Mission ${index+1} of ${data.length}`;$('source').textContent=current().source;
 $('moveForm').hidden=current().goal==='notation';updateMoveEntry();$('notationPanel').hidden=current().goal!=='notation';document.querySelector('.thinking').hidden=current().goal==='notation';$('boardHelp').textContent=current().goal==='notation'?'Watch the move, then choose its name.':'Write your move first, or use mouse help.';if(current().goal==='notation'){refreshNav();renderNotation();return;}
 const goals={mate:current().states.length>1?'Plan a checkmate in 2!':'Find checkmate in 1!',win:'Win the loose queen!',block:'Block the check!',fork:'Check, then win the queen!'};$('goal').textContent=current().goalText||goals[current().goal];$('prompt').textContent=current().prompt||(current().goal==='mate'?'Checkmate means the king is in check and has no safe escape.':current().goal==='block'?'Your king is under attack. Use your rook to get in the way.':current().goal==='fork'?'A fork attacks two pieces at the same time. Look for a knight check.':'Look for a valuable piece you can capture safely.');refreshNav();board();if(voice)say(question());}
function click(sq){if(!mouseAllowed){$('moveInput').focus?.();return;}if(current().goal==='notation'||solved||busy)return;const pos=pieces(fen),p=pos[sq],turn=fen.split(' ')[1];$('promotion').hidden=true;if(p?.color===turn){selected=selected===sq?null:sq;board();return;}if(!selected){message('First tap one of your pieces. Then tap where you want it to go.');return;}let options=state().legal.filter(m=>m.uci.startsWith(selected+sq));if(!options.length){message('That move is not legal. Try a highlighted square. Your king must stay safe.');return;}if(options.length>1){if(voice)say('Choose your new piece: queen, rook, bishop, or knight.');$('promotion').hidden=false;$('promotionButtons').replaceChildren();for(const m of options){let b=document.createElement('button');b.setAttribute('aria-label','Promote to '+names[m.uci[4]]);b.innerHTML=`<img alt="${names[m.uci[4]]}" src="pieces/${turn}${m.uci[4]}.png">`;b.onclick=()=>{$('promotion').hidden=true;attempt(m);};$('promotionButtons').append(b);}return;}attempt(options[0]);}
function attempt(m){const answer=state().answer;const accepted=m.uci===answer||(current().goal==='mate'&&m.mate);if(!accepted){if(!progress.tricky.includes(current().id))progress.tricky.push(current().id);save();message(current().wrong|| (m.check?'That is check, but it does not finish this mission’s plan. Look for the move that reaches the goal.':'That move is legal. For this mission, look for '+(current().goal==='mate'?'a check that traps the king.':current().goal==='fork'?'a knight check that attacks the queen too.':current().goal==='block'?'a rook move that blocks the check.':'the loose queen.')));selected=null;board();return;}
 mouseAllowed=false;$('moveInput').value='';const moveWords=spokenMove(m,fen);fen=m.fen;selected=null;last=[m.uci.slice(0,2),m.uci.slice(2,4)];if(m.mate||ply===current().states.length-1){finish();return;}busy=true;updateMoveEntry();board();message('Good thinking! You moved your '+moveWords+'. Watch the opponent’s reply.');let token=generation;setTimeout(()=>{if(token!==generation)return;ply++;let reply=state().legal.find(x=>x.uci===state().answer);const replyWords=spokenMove(reply,fen);fen=reply.fen;last=[reply.uci.slice(0,2),reply.uci.slice(2,4)];ply++;busy=false;hint=0;updateMoveEntry();board();message(`The opponent moved their ${replyWords}. Now find your finishing move.`,false,true);},1000);}
function finish(){solved=true;updateMoveEntry();$('completionNav').hidden=false;$('previous').disabled=index===0;busy=false;sessionCount++;if(!progress.done.includes(current().id))progress.done.push(current().id);progress.tricky=progress.tricky.filter(id=>id!==current().id);save();refreshNav();board();message('You found it, Arlan! '+current().why,true);if(sessionCount%3===0){const breakText='Three missions practiced! This is a great time for a little break.';$('feedback').textContent+=' '+breakText;if(voice)say(breakText,true);}$('hint').hidden=true;$('next').hidden=false;$('next').textContent='Next mission';$('next').disabled=index===data.length-1;}
$('hint').onclick=()=>{if(busy||solved)return;if(current().goal==='notation'){$('notationRule').hidden=false;message(current().rule);return;}hint++;if(!progress.tricky.includes(current().id))progress.tricky.push(current().id);save();let answer=state().answer;if(ply>0||hint>=3){selected=answer.slice(0,2);board();message(`Try ${names[pieces(fen)[selected].type]} from ${selected} to ${answer.slice(2,4)}${answer.length===5?', and promote to '+names[answer[4]]:''}.`);}else message(current().hints[hint-1]);$('hint').textContent=hint<2?'☀ Another hint':'☀ Show me the move';};
$('next').onclick=()=>{if(index<data.length-1)start(index+1);};$('previous').onclick=()=>{if(index>0)start(index-1);};$('completionMenu').onclick=showMap;$('retry').onclick=()=>start(index);$('flip').onclick=()=>{flipped=!flipped;board();};
$('voice').onclick=()=>setVoice(!voice);
$('listen').onclick=()=>say($('feedback').textContent||question());
$('voiceSettings').onclick=()=>{$('autoVoice').checked=voice;$('voiceDialog').showModal();};
$('autoVoice').onchange=()=>setVoice($('autoVoice').checked);
$('previewVoice').onclick=()=>say('Hi Arlan! Let’s look closely and find a great chess move.');
$('beginVoice').onclick=()=>{$('welcome').close();setVoice(true);};
$('beginQuiet').onclick=()=>{$('welcome').close();setVoice(false);};


function renderNotation(){
 const p=current(),step=p.steps[notationStep];notationAnswered=false;fen=step.after;last=[step.move.slice(0,2),step.move.slice(2,4)];selected=null;
 $('feedback').textContent='';$('feedback').className='';$('goal').textContent=['First, let’s learn','Let’s try together','Your turn!'][notationStep];$('prompt').textContent=step.text;
 $('notationRule').textContent=p.rule;$('notationRule').hidden=notationStep===2;
 $('notationExample').textContent=notationStep===0?step.answer:'';$('notationExample').hidden=notationStep!==0;
 $('notationChoices').replaceChildren();$('notationContinue').hidden=notationStep!==0;$('notationContinue').textContent=notationStep===0?'Try with help':'Try on my own';$('hint').hidden=notationStep===0;
 if(notationStep>0)for(const choice of step.choices){const b=document.createElement('button');b.className='notation-choice';b.textContent=choice;b.onclick=()=>answerNotation(choice);$('notationChoices').append(b);}
 board();if(voice){say(p.steps[notationStep].text);if(notationStep<2)say(p.rule,true);}
}
function answerNotation(choice){
 if(notationAnswered||solved)return;const p=current(),step=p.steps[notationStep];
 if(choice!==step.answer){if(!progress.tricky.includes(p.id))progress.tricky.push(p.id);save();$('notationRule').hidden=false;message('Not quite. Read the rule again, then try another answer.');if(voice)say(p.rule,true);return;}
 notationAnswered=true;for(const b of $('notationChoices').children)b.disabled=true;
 if(notationStep===2){finish();return;}message('That’s right! Now try a new example on your own.',true);$('notationContinue').hidden=false;
}
$('notationContinue').onclick=()=>{if(notationStep===0||notationAnswered){speech.stop();generation++;notationStep++;renderNotation();}};
$('replayNotation').onclick=()=>{const token=++generation,step=current().steps[notationStep];fen=step.before;last=[];board();if(voice)say(step.text);setTimeout(()=>{if(token!==generation)return;fen=step.after;last=[step.move.slice(0,2),step.move.slice(2,4)];board();},700);};

function updateMoveEntry(){
 $('moveInput').disabled=solved||busy||mouseAllowed;$('submitMove').disabled=solved||busy||mouseAllowed;
 $('mouseHelp').disabled=solved||busy||mouseAllowed||mouseUses>=3;
 $('boardHelp').textContent=mouseAllowed?'Mouse help: tap a piece, then a square.':'Write your move first, or use mouse help.';
}
$('moveForm').onsubmit=e=>{
 e.preventDefault();if(inMenu||solved||busy||mouseAllowed||current().goal==='notation')return;
 const written=$('moveInput').value.trim().replace(/0/g,'O');
 const move=state().legal.find(m=>m.san===written);
 if(!move){$('moveStatus').textContent='That move name is not legal here. Check the capital piece letter, capture x, and + or #. Try again.';return;}
 $('moveStatus').textContent='';attempt(move);updateMoveEntry();
};
$('mouseHelp').onclick=()=>{
 if(inMenu||solved||busy||mouseAllowed||mouseUses>=3||current().goal==='notation')return;
 mouseUses++;mouseAllowed=true;try{sessionStorage.setItem('arlan-mouse-uses',String(mouseUses));}catch{}
 selected=null;updateMoveEntry();board();
 $('moveStatus').textContent=`${3-mouseUses} mouse-help ${3-mouseUses===1?'use':'uses'} left this session.`;
 clearTimeout(helpTimer);helpTimer=setTimeout(()=>{$('moveStatus').textContent='';},3000);
};
function showMap(){
 inMenu=true;generation++;speech.stop();$('mainMenu').hidden=false;$('gameMain').hidden=true;
 const list=$('menuMissions');list.replaceChildren();
 const partNames=['Chess foundations','Spot the threat','Save your pieces','Smart trades','Pawn endings'];
 for(let part=0;part<5;part++){
 const partMissions=data.filter(p=>Math.floor(p.chapter/5)===part);
 const locked=partLocked(part);
 const partDone=partMissions.filter(p=>progress.done.includes(p.id)).length;
 const partRow=document.createElement('li'),partGroup=document.createElement('details'),partSummary=document.createElement('summary'),chapterList=document.createElement('ul');
 partGroup.className='menu-part'+(locked?' locked unfinished':partDone===partMissions.length?' completed':' unfinished');
 partSummary.textContent=`Part ${part+1} · ${partNames[part]} — ${partDone} / ${partMissions.length} completed${partDone===partMissions.length?' ★':''}`;
 if(locked){partSummary.textContent=`Part ${part+1} · ${partNames[part]} — Locked: finish the last mission of Part 2`;partSummary.setAttribute('aria-disabled','true');partSummary.onclick=e=>e.preventDefault();}
 chapterList.className='part-chapters';
 chapters.forEach(([icon,name],chapter)=>{
 if(Math.floor(chapter/5)!==part)return;
 const missions=data.map((p,i)=>({p,i})).filter(({p})=>p.chapter===chapter);
 const count=missions.filter(({p})=>progress.done.includes(p.id)).length;
 const li=document.createElement('li'),group=document.createElement('details'),summary=document.createElement('summary'),items=document.createElement('ul');
 group.className='menu-chapter'+(locked?' unfinished':count===missions.length?' completed':' unfinished');
 summary.textContent=`${icon} ${name} — ${count} / ${missions.length} completed${count===missions.length?' ★':''}`;
 items.className='chapter-missions';
 missions.forEach(({p,i})=>{const row=document.createElement('li'),button=document.createElement('button'),done=!locked&&progress.done.includes(p.id);
 button.className='menu-mission'+(done?' completed':' unfinished');button.textContent=`${done?'★ ':''}${i+1}. ${p.title}${done?' — Complete':''}`;
 button.disabled=locked;button.onclick=()=>start(i);row.append(button);items.append(row);});
 group.append(summary);group.append(items);li.append(group);chapterList.append(li);
 });
 partGroup.append(partSummary);partGroup.append(chapterList);partRow.append(partGroup);list.append(partRow);
 }
}
$('mapBtn').onclick=showMap;$('parent').onclick=()=>{$('stats').textContent=`${progress.done.length} of ${data.length} missions completed. ${progress.tricky.length} missions marked for more practice.`;$('parents').showModal();};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());$('review').onclick=()=>{const i=data.findIndex(p=>progress.tricky.includes(p.id));if(i>=0)start(i);else{showMap();}};$('reset').onclick=()=>{if(!resetArmed){resetArmed=true;$('resetNote').textContent='Tap Reset saved progress again to remove all stars on this browser.';return;}progress={done:[],tricky:[],current:0,part1Confirmed:true};save();resetArmed=false;$('resetNote').textContent='Progress reset. A fresh adventure is ready.';$('stats').textContent=`0 of ${data.length} missions completed.`;start(0);showMap();};$('parents').addEventListener('close',()=>{resetArmed=false;$('resetNote').textContent='';});
try{const r=await fetch('puzzles.json');if(!r.ok)throw Error('Could not load missions');data=await r.json();const nr=await fetch('notation.json');if(!nr.ok)throw Error('Could not load notation lessons');data.push(...await nr.json());const extra=await fetch('next-chapters.json');if(!extra.ok)throw Error('Could not load new parts');data.push(...await extra.json());if(!progress.part1Confirmed){progress.done=[...new Set([...progress.done,...data.filter(p=>p.chapter<5).map(p=>p.id)])];progress.part1Confirmed=true;save();}start(Number.isInteger(progress.current)?progress.current:0);showMap();$('welcome').showModal();}catch(e){$('title').textContent='The adventure could not load';$('prompt').textContent='Please refresh the page to try again.';console.error(e);}
