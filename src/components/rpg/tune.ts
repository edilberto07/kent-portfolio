// An original little waltz for the village, played by the browser itself (no sound file).
// Notes are "name:beats", one line per bar, three beats in a bar.
const MELODY = `
B4:1 D5:1 G5:1
F#5:1.5 E5:.5 B4:1
C5:1 E5:1 D5:1
A4:3
B4:1 D5:1 B5:1
A5:1.5 F#5:.5 D5:1
E5:1 G5:.5 F#5:.5 E5:1
D5:3
G5:1.5 F#5:.5 E5:1
C5:1 E5:1 G5:1
D5:1.5 B4:.5 G4:1
A4:3
E5:1 D5:.5 C5:.5 E5:1
F#5:1 E5:.5 D5:.5 A4:1
G4:1 B4:1 D5:1
G4:3`;

// Bass note, then the two notes that answer it.
const CHORDS = `
G2 B3 D4|E2 B3 G4|C3 G3 E4|D3 A3 F#4|G2 B3 D4|B2 F#3 D4|C3 G3 E4|D3 A3 F#4
|E2 B3 G4|C3 G3 E4|G2 B3 D4|D3 A3 F#4|C3 G3 E4|D3 A3 F#4|G2 B3 D4|G2 B3 D4`;

const BEAT = 60 / 112;
const STEPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const pitch = (name: string) => {
  const note = STEPS.indexOf(name.slice(0, -1)) + 12 * (Number(name.slice(-1)) + 1);
  return 440 * 2 ** ((note - 69) / 12);
};

const melody = MELODY.trim().split(/\s+/).map((item) => {
  const [name, beats] = item.split(":");
  return { pitch: pitch(name), beats: Number(beats) };
});
const chords = CHORDS.trim().split("|").map((bar) => bar.trim().split(" ").map(pitch));
const LENGTH = chords.length * 3 * BEAT;

export function playTune() {
  const audio = new AudioContext();
  const soft = audio.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 2400;
  const volume = audio.createGain();
  volume.gain.value = 0.5;
  soft.connect(volume).connect(audio.destination);

  const note = (type: OscillatorType, hertz: number, at: number, long: number, loud: number) => {
    const voice = audio.createOscillator();
    const shape = audio.createGain();
    voice.type = type;
    voice.frequency.value = hertz;
    shape.gain.setValueAtTime(0, at);
    shape.gain.linearRampToValueAtTime(loud, at + 0.015);
    shape.gain.exponentialRampToValueAtTime(loud * 0.4, at + long * 0.7);
    shape.gain.linearRampToValueAtTime(0, at + long * 0.96);
    voice.connect(shape).connect(soft);
    voice.start(at);
    voice.stop(at + long);
  };

  let next = audio.currentTime + 0.15;
  let round = 0;
  const addRound = () => {
    if (audio.currentTime < next - 2) return;
    let at = next;
    for (const { pitch: hertz, beats } of melody) {
      // Every second time the melody is softer, so the loop does not get tiring.
      if (round % 2) note("triangle", hertz, at, beats * BEAT, 0.2);
      else note("square", hertz, at, beats * BEAT, 0.07);
      at += beats * BEAT;
    }
    chords.forEach(([bass, low, high], bar) => {
      const start = next + bar * 3 * BEAT;
      note("triangle", bass, start, 2 * BEAT, 0.24);
      for (const beat of [1, 2]) {
        note("triangle", low, start + beat * BEAT, 0.8 * BEAT, 0.07);
        note("triangle", high, start + beat * BEAT, 0.8 * BEAT, 0.07);
      }
    });
    next += LENGTH;
    round++;
  };
  addRound();
  const timer = window.setInterval(addRound, 500);

  const onHide = () => void (document.hidden ? audio.suspend() : audio.resume());
  document.addEventListener("visibilitychange", onHide);

  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onHide);
    void audio.close();
  };
}
