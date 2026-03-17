// CONFIGURAÇÃO DE ÁUDIO (Tone.js)
const padSynth = new Tone.PolySynth(Tone.Synth).toDestination();
padSynth.set({ envelope: { attack: 0.8, release: 1.5 }, oscillator: { type: "triangle" } });

const guitarSynth = new Tone.PolySynth(Tone.Synth).toDestination();
guitarSynth.set({ envelope: { attack: 0.01, decay: 0.4, sustain: 0.1, release: 1 } });

let currentSynth = padSynth;
let isRecording = false;
let recordedEvents = [];

// DICIONÁRIO COMPLETO DO CÍRCULO (12 Notas e Graus)
const keyData = {
    "C":  { notes: ["C4", "E4", "G4"], angle: 0 },
    "G":  { notes: ["G3", "B3", "D4"], angle: 30 },
    "D":  { notes: ["D3", "F#3", "A3"], angle: 60 },
    "A":  { notes: ["A3", "C#4", "E4"], angle: 90 },
    "E":  { notes: ["E3", "G#3", "B3"], angle: 120 },
    "B":  { notes: ["B2", "D#3", "F#3"], angle: 150 },
    "F#": { notes: ["F#2", "A#2", "C#3"], angle: 180 },
    "Db": { notes: ["Db3", "F3", "Ab3"], angle: 210 },
    "Ab": { notes: ["Ab2", "C3", "Eb3"], angle: 240 },
    "Eb": { notes: ["Eb3", "G3", "Bb3"], angle: 270 },
    "Bb": { notes: ["Bb2", "D3", "F3"], angle: 300 },
    "F":  { notes: ["F3", "A3", "C4"], angle: 330 }
};

// CRIAR O TECLADO DINÂMICO
const piano = document.getElementById('piano-keyboard');
const notesArr = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

[3, 4].forEach(octave => {
    notesArr.forEach(note => {
        const key = document.createElement('div');
        key.className = `key ${note.includes('#') ? 'black' : 'white'}`;
        key.dataset.note = `${note}${octave}`;
        key.addEventListener('mousedown', () => playNote(key.dataset.note));
        key.addEventListener('touchstart', (e) => { e.preventDefault(); playNote(key.dataset.note); });
        piano.appendChild(key);
    });
});

function playNote(note) {
    Tone.start();
    currentSynth.triggerAttackRelease(note, "4n");
    if (isRecording) recordedEvents.push({ pitch: note, duration: '4' });
    const el = document.querySelector(`[data-note="${note}"]`);
    if(el) {
        el.classList.add('playing');
        setTimeout(() => el.classList.remove('playing'), 200);
    }
}

window.playChordWithStyle = function(name) {
    Tone.start();
    const data = keyData[name];
    if(data) {
        currentSynth.triggerAttackRelease(data.notes, "2n");
        const overlay = document.getElementById('rotating-overlay');
        if(overlay) overlay.style.transform = `rotate(${data.angle}deg)`;
        if (isRecording) {
            data.notes.forEach(n => recordedEvents.push({ pitch: n, duration: '2' }));
        }
    }
}

document.getElementById('pad-btn').onclick = () => {
    currentSynth = padSynth;
    document.getElementById('pad-btn').classList.add('active');
    document.getElementById('guitar-btn').classList.remove('active');
};

document.getElementById('guitar-btn').onclick = () => {
    currentSynth = guitarSynth;
    document.getElementById('guitar-btn').classList.add('active');
    document.getElementById('pad-btn').classList.remove('active');
};

document.getElementById('rec-btn').onclick = () => {
    isRecording = !isRecording;
    const btn = document.getElementById('rec-btn');
    btn.innerText = isRecording ? "■ PARAR" : "● REC";
    btn.style.backgroundColor = isRecording ? "red" : "";
    if(isRecording) recordedEvents = [];
};

document.getElementById('export-midi').onclick = () => {
    if(recordedEvents.length === 0) return alert("Grava algo primeiro!");
    const track = new MidiWriter.Track();
    recordedEvents.forEach(e => track.addEvent(new MidiWriter.NoteEvent(e)));
    const write = new MidiWriter.Writer(track);
    const link = document.createElement('a');
    link.href = write.dataUri();
    link.download = 'minha_musica.mid';
    link.click();
};
