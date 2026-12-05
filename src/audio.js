import {frequency} from './music';
let context,master;
const active=new Set();
export async function unlock(volume=.55){
 if(!context){context=new AudioContext();master=context.createGain();const compressor=context.createDynamicsCompressor();master.connect(compressor);compressor.connect(context.destination);}
 await context.resume(); master.gain.setTargetAtTime(volume*.65,context.currentTime,.02);
 return context;
}
export function setVolume(volume){if(context)master.gain.setTargetAtTime(volume*.65,context.currentTime,.02);}
export function pluck(midi,delay=0,duration=1.6){
 if(!context)return;
 const rate=context.sampleRate,f=frequency(midi),size=Math.max(2,Math.round(rate/f));
 const buffer=context.createBuffer(1,Math.floor(rate*duration),rate),data=buffer.getChannelData(0);
 const ring=new Float32Array(size);
 for(let i=0;i<size;i++)ring[i]=(Math.random()*2-1)*.65;
 for(let i=0;i<data.length;i++){const j=i%size;data[i]=ring[j]*Math.min(1,i/100)*Math.min(1,(data.length-i)/300);ring[j]=.497*(ring[j]+ring[(j+1)%size]);}
 const source=context.createBufferSource();source.buffer=buffer;source.connect(master);active.add(source);source.onended=()=>{active.delete(source);source.disconnect();};source.start(context.currentTime+delay);
}
export function stopAudio(){for(const source of active){try{source.stop();}catch{}}active.clear();}
