# Braço vivo

Reference: conceito.png, generated with built-in Image Gen. Brief: complete Portuguese guitar 3D workspace, ivory/olive studio aesthetic, primary 3D stage, scales/chords/free tabs, selected notes and sound controls.

Tokens: ivory #f5f3ed, ink #272b28, olive #49644b, gold #ad7d30, stage #dedfd5, border #cbc9bc. Georgia editorial 64px heading, system sans 15px body, 13px secondary labels, 14px controls. Radius 10px. Gutters 32px. Header 72px. Open paired panels below one canvas.

Visible copy: Braço vivo; Salvar estudo; Explore o som.; Notas, escalas e acordes nas suas mãos.; Perspectiva; Vista de cima; 12 casas; Clique para marcar; Arraste para girar; Role para aproximar; Escalas; Acordes; Livre; Tônica; Escala; Sua seleção; Ouvir sequência; Ouvir acorde; Limpar; Andamento.

Necessary extensions: note names/interval toggle, fret range, reset view, volume, editable string/fret control for keyboard access, saved studies/load/delete and JSON export/import. Keep them subordinate in matching visual system. On mobile, controls and panels stack; 3D stage permits zoom with readable keyboard alternatives below.

Architecture: music.js (pitch classes, scales, chords, voicings, validation); audio.js (plucked-string synthesis and scheduling); Fretboard.jsx + scene.js (real Three.js geometry, picking, orbit, texture, animation); Controls.jsx (theory selection); Selection.jsx (playback and note editing); App.jsx (composition and persisted state).

Intentional render difference: build accurate procedural geometry instead of using concept raster as the instrument; correct the concept's illustrative note placements using standard tuning and equal temperament. Default useful A minor pentatonic box at frets 5–8; expand to whole neck on demand.
