import React,{useEffect,useRef,useState} from 'react';
import {Box,Grid2X2,RotateCcw,Plus,Minus,MousePointer2,Hand} from 'lucide-react';
import {createNeck} from './scene';
import {nameOf,pitch,INTERVALS,pc} from './music';
export default function Fretboard({state,onPick,onChange,playing}){
 const host=useRef(),api=useRef(),latest=useRef(onPick);latest.current=onPick;
 const [top,setTop]=useState(false),[hover,setHover]=useState(null),[error,setError]=useState('');
 useEffect(()=>{try{api.current=createNeck(host.current,n=>latest.current(n),setHover,()=>{});api.current.update(state);}catch(e){setError('Não foi possível iniciar o 3D. Abra no Chrome ou Safari com aceleração gráfica. Você ainda pode adicionar e ouvir notas pelos controles abaixo.');console.error(e);}return()=>api.current?.dispose();},[]);
 useEffect(()=>{api.current?.update(state);},[state.notes,state.frets,state.root,state.intervals,state.flats]);
 useEffect(()=>{api.current?.play(playing);},[playing]);
 const view=value=>{setTop(value);api.current?.reset(value);};
 return <section className="stage" aria-label="Guitarra interativa">
  <div className="stage-toolbar"><div className="view-tabs"><button className={!top?'chosen':''} onClick={()=>view(false)} aria-pressed={!top}><Box size={18}/><span>Perspectiva</span></button><button className={top?'chosen':''} onClick={()=>view(true)} aria-pressed={top}><Grid2X2 size={18}/><span>Vista de cima</span></button></div><div className="stage-options"><label className="sr-only" htmlFor="frets">Número de casas</label><select id="frets" value={state.frets} onChange={e=>onChange({frets:+e.target.value})}>{[12,15,24].map(n=><option key={n} value={n}>{n} casas</option>)}</select><button aria-label="Restaurar vista" onClick={()=>api.current?.reset(top)}><RotateCcw size={17}/></button></div></div>
  <div ref={host} className="neck-canvas">{error?<p role="alert" className="webgl-error">{error}</p>:null}</div>
  <div className="zoom-controls"><button aria-label="Aproximar" onClick={()=>api.current?.zoom(.25)}><Plus size={17}/></button><button aria-label="Afastar" onClick={()=>api.current?.zoom(-.25)}><Minus size={17}/></button></div>
  <div className="stage-caption">{hover?<span className="hover-note">{nameOf(pitch(hover),state.flats)}{Math.floor(pitch(hover)/12)-1} · {6-hover.s}ª corda · {hover.f===0?'solta':`casa ${hover.f}`} · intervalo {INTERVALS[pc(pitch(hover)-state.root)]}</span>:<><span><MousePointer2 size={15}/> Clique para marcar</span><span><Hand size={15}/> Arraste para girar</span><span className="desktop-hint">Role para aproximar</span></>}</div>
 </section>;
}
