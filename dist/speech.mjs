// Kokoro af_heart, rendered ahead of time. No speech model or system voice runs in the browser.
export class SpeechCoach {
  constructor(onError=()=>{},onReady=()=>{}) {
    this.onError=onError;this.buffers=new Map();this.generation=0;this.active=null;this.queue=[];
    this.ready=this.load().then(()=>{onReady();return true;}).catch(()=>{onError('Natural voice could not load. Refresh to retry, or play quietly.');return false;});
  }
  async load(){
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)throw Error('Audio unavailable');this.context=new C();
    const r=await fetch('audio/manifest.json',{cache:'no-cache'});if(!r.ok)throw Error('Audio manifest unavailable');
    const entries=Object.entries(await r.json());let next=0;
    // Bound downloads and decoding, while preparing every possible question and reply.
    await Promise.all(Array.from({length:4},async()=>{while(next<entries.length){const [text,url]=entries[next++];const response=await fetch(url);if(!response.ok)throw Error('Missing recording');this.buffers.set(text,await this.context.decodeAudioData(await response.arrayBuffer()));}}));
  }
  unlock(){return this.context?.resume();}
  stop(){this.generation++;this.queue=[];if(this.active){this.active.onended=null;try{this.active.stop();}catch{}this.active=null;}}
  speak(text,append=false){
    if(!append)this.stop();
    const token=this.generation;
    // Resume directly in the user's click handler, before any asynchronous work.
    this.unlock()?.catch(()=>this.onError('Tap Read this to me to enable audio.'));
    this.ready.then(ok=>{if(!ok||token!==this.generation)return;const buffer=this.buffers.get(text);if(!buffer){this.onError('A voice recording is missing for this message. You can keep playing.');return;}this.queue.push(buffer);this.playNext();});
  }
  playNext(){if(this.active||!this.queue.length)return;const source=this.context.createBufferSource();source.buffer=this.queue.shift();source.connect(this.context.destination);this.active=source;source.onended=()=>{if(this.active!==source)return;this.active=null;this.playNext();};source.start();}
}
