// Configuração de Sons
const padSynth = new Tone.PolySynth(Tone.Synth).toDestination();
padSynth.set({ envelope: { attack: 0.8, release: 2 } });

const guitarSynth = new Tone.PolySynth(Tone.Synth).toDestination();
guitarSynth.set({ envelope: { attack: 0.01, decay: 0.4, sustain: 0.1, release: 1 } });

let currentSynth = padSynth;
let isRecording = false;
let recordedEvents = [];
let startTime;

// Gerar Teclado
const piano = document.getElementById('piano-keyboard');
const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
[3, 4].forEach(octave => {
    notes.forEach(note => {
        const key = document.createElement('div');
        key.className = `key ${note.includes('#') ? 'black' : 'white'}`;
        key.dataset.note = `${note}${octave}`;
        key.onmousedown = () => playNote(key.dataset.note);
        piano.appendChild(key);
    });
});

function playNote(note) {
    Tone.start();
    currentSynth.triggerAttackRelease(note, "4n");
    if (isRecording) recordedEvents.push({ pitch: note, duration: '4' });
    
    const el = document.querySelector(`[data-note="${note}"]`);
    el.classList.add('playing');
    setTimeout(() => el.classList.remove('playing'), 200);
}

const chordLibrary = {
    "C": ["C4", "E4", "G4"],
    "G": ["G3", "B3", "D4"]
};

function playChordWithStyle(name) {
    Tone.start();
    const notes = chordLibrary[name];
    if(notes) {
        currentSynth.triggerAttackRelease(notes, "2n");
        document.getElementById('rotating-overlay').style.transform = `rotate(${name === 'G' ? 30 : 0}deg)`;
    }
}

// Botões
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
    document.getElementById('rec-btn').innerText = isRecording ? "■ STOP" : "● REC";
    if(isRecording) recordedEvents = [];
};

document.getElementById('export-midi').onclick = () => {
    const track = new MidiWriter.Track();
    recordedEvents.forEach(e => track.addEvent(new MidiWriter.NoteEvent(e)));
    const write = new MidiWriter.Writer(track);
    const link = document.createElement('a');
    link.href = write.dataUri();
    link.download = 'musica.mid';
    link.click();
};