export const SHARP = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
export const FLAT = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
export const SOLFEGE = ['Dó','Dó♯ / Ré♭','Ré','Ré♯ / Mi♭','Mi','Fá','Fá♯ / Sol♭','Sol','Sol♯ / Lá♭','Lá','Lá♯ / Si♭','Si'];
export const TUNING = [40,45,50,55,59,64];
export const INTERVALS = ['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
export const SCALES = {
 pentMinor:{name:'Pentatônica menor',steps:[0,3,5,7,10],help:'Cinco notas para explorar blues, rock e improvisação.'},
 pentMajor:{name:'Pentatônica maior',steps:[0,2,4,7,9],help:'Cinco notas com um som aberto e luminoso.'},
 major:{name:'Maior (jônio)',steps:[0,2,4,5,7,9,11],help:'Sete notas: a referência para a harmonia maior.'},
 minor:{name:'Menor natural (eólio)',steps:[0,2,3,5,7,8,10],help:'A sonoridade da escala menor natural.'},
 blues:{name:'Blues menor',steps:[0,3,5,6,7,10],help:'A pentatônica menor com a blue note: quinta diminuta.'},
 dorian:{name:'Dórico',steps:[0,2,3,5,7,9,10],help:'Uma escala menor com sexta maior.'},
 phrygian:{name:'Frígio',steps:[0,1,3,5,7,8,10],help:'A segunda menor dá a este modo sua cor característica.'},
 lydian:{name:'Lídio',steps:[0,2,4,6,7,9,11],help:'Uma escala maior com quarta aumentada.'},
 mixolydian:{name:'Mixolídio',steps:[0,2,4,5,7,9,10],help:'Uma escala maior com sétima menor.'},
 locrian:{name:'Lócrio',steps:[0,1,3,5,6,8,10],help:'Segunda menor e quinta diminuta.'},
 harmonic:{name:'Menor harmônica',steps:[0,2,3,5,7,8,11],help:'A menor natural com sétima maior.'},
 melodic:{name:'Menor melódica (asc.)',steps:[0,2,3,5,7,9,11],help:'Forma ascendente: menor com sexta e sétima maiores.'},
 chromatic:{name:'Cromática',steps:[0,1,2,3,4,5,6,7,8,9,10,11],help:'Os doze sons do sistema temperado.'}
};
export const CHORDS = {
 major:{name:'Maior',symbol:'',steps:[0,4,7],e:[0,2,2,1,0,0],a:[-1,0,2,2,2,0]},
 minor:{name:'Menor',symbol:'m',steps:[0,3,7],e:[0,2,2,0,0,0],a:[-1,0,2,2,1,0]},
 seven:{name:'Sétima dominante',symbol:'7',steps:[0,4,7,10],e:[0,2,0,1,0,0],a:[-1,0,2,0,2,0]},
 maj7:{name:'Sétima maior',symbol:'maj7',steps:[0,4,7,11],e:[0,-1,1,1,0,-1],a:[-1,0,2,1,2,0]},
 min7:{name:'Menor com sétima',symbol:'m7',steps:[0,3,7,10],e:[0,2,0,0,0,0],a:[-1,0,2,0,1,0]},
 sus2:{name:'Suspenso 2',symbol:'sus2',steps:[0,2,7],a:[-1,0,2,2,0,0],d:[-1,-1,0,2,3,0]},
 sus4:{name:'Suspenso 4',symbol:'sus4',steps:[0,5,7],e:[0,2,2,2,0,0],a:[-1,0,2,2,3,0]},
 power:{name:'Power chord',symbol:'5',steps:[0,7],e:[0,2,2,-1,-1,-1],a:[-1,0,2,2,-1,-1]}
};
export const keyOf = n => `${n.s}:${n.f}`;
export const pitch = n => TUNING[n.s] + n.f;
export const frequency = midi => 440 * 2 ** ((midi-69)/12);
export const pc = midi => ((midi%12)+12)%12;
export const nameOf = (midi, flats=false) => (flats?FLAT:SHARP)[pc(midi)];
export function scaleNotes(root, type, min=0, max=12) {
 const tones = new Set(SCALES[type].steps.map(v=>(v+root)%12));
 return TUNING.flatMap((open,s)=>Array.from({length:max-min+1},(_,j)=>({s,f:j+min})).filter(n=>tones.has(pc(open+n.f))));
}
export function chordNotes(root,type,max=12) {
 const spec=CHORDS[type];
 const candidates=['e','a','d'].filter(shape=>spec[shape]).map(shape=>{
  const shift=(root-({e:4,a:9,d:2}[shape])+12)%12;
  return spec[shape].flatMap((f,s)=>f<0?[]:[{s,f:f+shift}]);
 }).filter(notes=>notes.every(n=>n.f<=max));
 return candidates.sort((a,b)=>Math.max(...a.map(n=>n.f))-Math.max(...b.map(n=>n.f)))[0] || [];
}
export function identify(notes) {
 const tones=[...new Set(notes.map(n=>pc(pitch(n))))];
 if(!tones.length)return 'Nenhuma nota selecionada';
 if(tones.length===1)return 'Uma nota, diferentes possibilidades';
 const matches=[];
 for(let root=0;root<12;root++) for(const spec of Object.values(CHORDS)) {
  if(spec.steps.length===tones.length && spec.steps.every(v=>tones.includes((root+v)%12))) matches.push(SHARP[root]+spec.symbol);
 }
 return matches.length?`Acorde reconhecido: ${matches.join(' / ')}`:'Combinação livre';
}
export const initialState = {version:1,mode:'scales',root:9,scale:'pentMinor',chord:'minor',frets:12,range:'box',box:5,notes:scaleNotes(9,'pentMinor',5,8),bpm:90,volume:0.55,flats:false,intervals:false};
export function validState(v) {
 if(!v || v.version!==1 || !['scales','chords','free'].includes(v.mode) || !Number.isInteger(v.root) || v.root<0 || v.root>11 || !SCALES[v.scale] || !CHORDS[v.chord] || ![12,15,24].includes(v.frets) || !['box','all'].includes(v.range) || !Number.isInteger(v.box) || v.box<0 || v.box>v.frets-3 || !Array.isArray(v.notes) || v.notes.length>150 || !v.notes.every(n=>Number.isInteger(n.s)&&n.s>=0&&n.s<6&&Number.isInteger(n.f)&&n.f>=0&&n.f<=v.frets) || !Number.isFinite(v.bpm) || v.bpm<40 || v.bpm>180 || !Number.isFinite(v.volume)||v.volume<0||v.volume>1) return false;
 return new Set(v.notes.map(keyOf)).size===v.notes.length;
}
