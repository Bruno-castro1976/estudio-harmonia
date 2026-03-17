// --- CONFIGURAÇÃO DE ÁUDIO ---
const padSynth = new Tone.PolySynth(Tone.Synth).toDestination();
const guitarSynth = new Tone.PolySynth(Tone.Synth).toDestination();
let currentSynth = padSynth;

// Controlo de Volume
document.getElementById('master-volume').oninput = (e) => {
    Tone.Destination.volume.value = e.target.value;
};

// --- BASE DE DADOS DE NOTAS E ACORDES ---
const keys = ["C", "G", "D", "A", "E", "B", "F#", "Db", "Ab", "Eb", "Bb", "F"];
const chordData = {
    "C": ["C4", "E4", "G4"], "G": ["G3", "B3", "D4"], "D": ["D3", "F#3", "A3"],
    "A": ["A3", "C#4", "E4"], "E": ["E3", "G#3", "B3"], "B": ["B2", "D#3", "F#3"],
    "F#": ["F#2", "A#2", "C#3"], "Db": ["Db3", "F3", "Ab3"], "Ab": ["Ab2", "C3", "Eb3"],
    "Eb": ["Eb3", "G3", "Bb3"], "Bb": ["Bb2", "D3", "F3"], "F": ["F3", "A3", "C4"]
};

// --- MOTOR DE GRAVAÇÃO (TRACK) ---
let isRecording = false;
let recordingBuffer = []; // A nossa "Base de Dados" temporária
let startTime;

// Gerar Círculo Dinamicamente
const sectorsContainer = document.getElementById('sectors-container');
keys.forEach((key, i) => {
    const angle = i * 30;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", `rotate(${angle}, 200, 200)`);
    g.innerHTML = `
        <path class="chord-sector" d="M200,20 A180,180 0 0,1 290,60 L245,120 A55,55 0 0,0 200,95 Z" fill="hsl(${i * 30}, 60%, 40%)"/>
        <text x="190" y="70" fill="white" font-size="20" font-weight="bold" transform="rotate(${-angle}, 195, 70)">${key}</text>
    `;
    g.onclick = () => playChord(key, angle);
    sectorsContainer.appendChild(g);
});

function playChord(name, angle) {
    Tone.start();
    const notes = chordData[name];
    currentSynth.triggerAttackRelease(notes, "2n");
    document.getElementById('rotating-overlay').style.transform = `rotate(${angle}deg)`;
    
    if (isRecording) {
        const time = Tone.now() - startTime;
        recordingBuffer.push({ notes, time, name, duration: "2n" });
        updateTimelineView(name);
    }
}

// Teclado
const notesArr = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const piano = document.getElementById('piano-keyboard');
[3, 4].forEach(oct => {
    notesArr.forEach(n => {
        const key = document.createElement('div');
        key.className = `key ${n.includes('#') ? 'black' : 'white'}`;
        key.onmousedown = () => {
            const note = n + oct;
            Tone.start();
            currentSynth.triggerAttackRelease(note, "4n");
            if(isRecording) {
                recordingBuffer.push({ notes: [note], time: Tone.now() - startTime, name: n, duration: "4n" });
                updateTimelineView(n);
            }
        };
        piano.appendChild(key);
    });
});

// --- TRANSPORT (REC, STOP, PLAY) ---
document.getElementById('rec-btn').onclick = () => {
    isRecording = true;
    recordingBuffer = [];
    startTime = Tone.now();
    document.getElementById('recorded-sequence').innerHTML = '';
    document.getElementById('rec-btn').style.color = "red";
};

document.getElementById('stop-btn').onclick = () => {
    isRecording = false;
    document.getElementById('rec-btn').style.color = "white";
    Tone.Transport.stop();
};

document.getElementById('play-btn').onclick = () => {
    Tone.start();
    const now = Tone.now();
    recordingBuffer.forEach(event => {
        currentSynth.triggerAttackRelease(event.notes, event.duration, now + event.time);
    });
};

function updateTimelineView(name) {
    const item = document.createElement('span');
    item.className = 'timeline-item';
    item.innerText = name;
    document.getElementById('recorded-sequence').appendChild(item);
}

// --- EXPORTAR MIDI ---
document.getElementById('export-midi').onclick = () => {
    if (recordingBuffer.length === 0) return alert("Nada gravado!");
    const track = new MidiWriter.Track();
    recordingBuffer.forEach(ev => {
        track.addEvent(new MidiWriter.NoteEvent({ pitch: ev.notes, duration: '4' }));
    });
    const write = new MidiWriter.Writer(track);
    const link = document.createElement('a');
    link.href = write.dataUri();
    link.download = 'estudio_record.mid';
    link.click();
};

// Seleção de Instrumento
document.getElementById('pad-btn').onclick = () => { currentSynth = padSynth; toggleActive('pad-btn'); };
document.getElementById('guitar-btn').onclick = () => { currentSynth = guitarSynth; toggleActive('guitar-btn'); };
function toggleActive(id) {
    document.getElementById('pad-btn').classList.toggle('active', id === 'pad-btn');
    document.getElementById('guitar-btn').classList.toggle('active', id === 'guitar-btn');
}
