import React,{useState,useRef,useEffect} from 'react';
import {Guitar,Save,Download,FolderOpen,X} from 'lucide-react';
import Fretboard from './Fretboard';
import Controls from './Controls';
import Selection from './Selection';
import {initialState,validState,scaleNotes,chordNotes,keyOf,pitch} from './music';
import {unlock,pluck,stopAudio,setVolume} from './audio';
const KEY='braco-vivo-state-v1',LIB='braco-vivo-library-v1';
function readState(){try{const s=JSON.parse(localStorage.getItem(KEY));return validState(s)?s:initialState;}catch{return initialState;}}
function readStudies(){try{const s=JSON.parse(localStorage.getItem(LIB));return Array.isArray(s)?s.filter(x=>typeof x.name==='string'&&validState(x.state)).slice(0,30):[];}catch{return [];}}
export default function App(){
 const [state,setState]=useState(readState),[playing,setPlaying]=useState([]),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[library,setLibrary]=useState(false),[studies,setStudies]=useState(readStudies),[title,setTitle]=useState('Meu estudo');
 const timers=useRef([]),noticeTimer=useRef(),audioRun=useRef(0),input=useRef(),dialog=useRef();
 const notify=text=>{clearTimeout(noticeTimer.current);setNotice(text);noticeTimer.current=setTimeout(()=>setNotice(''),4000);};
 const stop=()=>{audioRun.current++;timers.current.forEach(clearTimeout);timers.current=[];stopAudio();setPlaying([]);setBusy(false);};
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{notify('O navegador não permitiu salvar automaticamente. Exporte seu estudo.');}setVolume(state.volume);},[state]);
 useEffect(()=>()=>{timers.current.forEach(clearTimeout);clearTimeout(noticeTimer.current);stopAudio();},[]);
 useEffect(()=>{if(library)dialog.current?.showModal();else dialog.current?.close();},[library]);
 function change(patch,rebuild=true){
  if(rebuild)stop();
  setState(prev=>{const next={...prev,...patch};next.box=Math.min(next.box,next.frets-3);
   if(rebuild){if(next.mode==='scales')next.notes=scaleNotes(next.root,next.scale,next.range==='all'?0:next.box,next.range==='all'?next.frets:next.box+3);else if(next.mode==='chords')next.notes=chordNotes(next.root,next.chord,next.frets);else next.notes=prev.notes.filter(n=>n.f<=next.frets);}
   return next;});
 }
 async function hear(n){const run=audioRun.current;try{await unlock(state.volume);if(run!==audioRun.current)return;pluck(pitch(n));setPlaying([n]);timers.current.push(setTimeout(()=>setPlaying([]),650));}catch{notify('Não foi possível ativar o som neste navegador.');}}
 function pick(n,addOnly=false){stop();const exists=state.notes.some(v=>keyOf(v)===keyOf(n));setState(prev=>({...prev,mode:'free',notes:exists?(addOnly?prev.notes:prev.notes.filter(v=>keyOf(v)!==keyOf(n))):[...prev.notes,n]}));if(!exists||addOnly)hear(n);}
 async function play(type){
  stop();const run=audioRun.current;
  try{await unlock(state.volume);if(run!==audioRun.current)return;setBusy(true);
   const notes=type==='sequence'&&state.mode!=='free'?[...state.notes].sort((a,b)=>pitch(a)-pitch(b)):state.notes;
   const beat=60/state.bpm;
   notes.forEach((n,i)=>{const delay=type==='sequence'?i*beat:i*.027;pluck(pitch(n),delay,type==='chord'?2.5:1.4);if(type==='sequence')timers.current.push(setTimeout(()=>setPlaying([n]),delay*1000));});
   if(type==='chord')setPlaying(notes);
   timers.current.push(setTimeout(()=>{setPlaying([]);setBusy(false);},(type==='sequence'?notes.length*beat:2.6)*1000));
  }catch{notify('Não foi possível ativar o áudio. Tente novamente.');setBusy(false);}
 }
 function save(){const name=title.trim().slice(0,80)||'Meu estudo';const next=[{id:crypto.randomUUID(),name,state:structuredClone(state)},...studies].slice(0,30);try{localStorage.setItem(LIB,JSON.stringify(next));setStudies(next);notify('Estudo salvo neste navegador.');}catch{notify('Não foi possível salvar. Use Exportar arquivo.');}}
 function exportStudy(){const blob=new Blob([JSON.stringify({name:title.trim()||'Meu estudo',state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='braco-vivo-estudo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function importStudy(event){const file=event.target.files?.[0];event.target.value='';if(!file)return;try{if(file.size>100000)throw Error();const data=JSON.parse(await file.text());if(!validState(data.state))throw Error();stop();setState(data.state);setTitle(typeof data.name==='string'?data.name.slice(0,80):'Estudo importado');setLibrary(false);notify('Estudo importado.');}catch{notify('Arquivo inválido. Escolha um estudo exportado pelo Braço vivo.');}}
 return <><header className="header"><a className="brand" href="#"><span className="brand-icon"><Guitar size={23}/></span>Braço vivo</a><button className="save-link" onClick={()=>setLibrary(true)}>Salvar estudo <Save size={18}/></button></header><main><div className="intro"><h1>Explore o som.</h1><p>Notas, escalas e acordes nas suas mãos.</p></div><Fretboard state={state} onPick={pick} onChange={change} playing={playing}/><div className="workspace"><Controls state={state} onChange={change}/><Selection state={state} onChange={change} onPick={pick} onHear={hear} onPlay={play} onStop={stop} onClear={()=>{stop();setState(p=>({...p,mode:'free',notes:[]}));}} playing={playing} busy={busy}/></div><footer><span><i className="legend-root"/> Tônica <i className="legend-note"/> Outras notas</span><span>Afinação padrão · E A D G B e · Som sintetizado</span></footer></main>
 <div className="toast" role="status" aria-live="polite">{notice}</div>
 <dialog ref={dialog} onCancel={()=>setLibrary(false)} onClick={e=>{if(e.target===dialog.current)setLibrary(false);}}><div className="dialog-head"><h2>Seus estudos</h2><button aria-label="Fechar estudos" onClick={()=>setLibrary(false)}><X size={19}/></button></div><p>Guarde a seleção atual ou leve seu estudo para outro navegador.</p><label>Nome do estudo<input value={title} maxLength={80} onChange={e=>setTitle(e.target.value)}/></label><button className="primary save-study" onClick={save}><Save size={17}/> Salvar seleção atual</button><div className="study-actions"><button onClick={exportStudy}><Download size={16}/> Exportar arquivo</button><button onClick={()=>input.current.click()}><FolderOpen size={16}/> Importar arquivo</button><input ref={input} type="file" accept="application/json,.json" hidden onChange={importStudy}/></div><div className="studies">{studies.length?studies.map(s=><div className="study" key={s.id}><button onClick={()=>{stop();setState(s.state);setTitle(s.name);setLibrary(false);notify('Estudo carregado.');}}>{s.name}<small>{s.state.notes.length} posições · {s.state.bpm} BPM</small></button><button aria-label={`Excluir estudo ${s.name}`} onClick={()=>{const next=studies.filter(x=>x.id!==s.id);try{localStorage.setItem(LIB,JSON.stringify(next));setStudies(next);}catch{notify('Não foi possível excluir.');}}}><X size={15}/></button></div>):<p className="muted">Seus estudos salvos aparecerão aqui.</p>}</div></dialog>
 </>;
}
