let audioContext;
let masterGain;
let compressor;
let scheduler;
let currentMode = "home";
let noteIndex = 0;
let noiseBuffer;

const tracks = {
  home: {
    beat: 0.56,
    phrases: [
      [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 392, 440, 523.25, 587.33, 659.25, 523.25, 440, 392, 440, 523.25],
      [659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440, 392, 0],
      [392, 523.25, 659.25, 523.25, 440, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440, 392, 523.25, 0],
      [587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 440, 523.25, 659.25, 523.25, 392, 440, 523.25, 0],
    ],
    chords: [
      [130.81, 164.81, 196],
      [110, 130.81, 164.81],
      [87.31, 110, 130.81],
      [98, 123.47, 146.83],
    ],
  },
  game: {
    beat: 0.45,
    phrases: [
      [659.25, 783.99, 880, 783.99, 698.46, 880, 987.77, 880, 783.99, 698.46, 659.25, 523.25, 587.33, 659.25, 783.99, 0],
      [880, 987.77, 1046.5, 987.77, 880, 783.99, 698.46, 783.99, 880, 783.99, 698.46, 659.25, 587.33, 659.25, 698.46, 0],
      [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 659.25, 698.46, 880, 987.77, 880, 783.99, 698.46, 659.25, 0],
      [698.46, 880, 987.77, 880, 783.99, 698.46, 659.25, 523.25, 587.33, 698.46, 783.99, 880, 783.99, 659.25, 523.25, 0],
    ],
    chords: [
      [146.83, 185, 220],
      [130.81, 164.81, 196],
      [110, 146.83, 174.61],
      [123.47, 155.56, 185],
    ],
  },
  boss: {
    beat: 0.38,
    phrases: [
      [73.42, 0, 110, 0, 82.41, 0, 110, 0, 73.42, 0, 98, 0, 82.41, 0, 65.41, 0],
      [65.41, 0, 98, 0, 73.42, 0, 110, 0, 82.41, 0, 123.47, 0, 110, 0, 73.42, 0],
      [69.3, 0, 103.83, 0, 82.41, 0, 110, 0, 65.41, 0, 98, 0, 73.42, 0, 55, 0],
      [58.27, 0, 87.31, 0, 69.3, 0, 103.83, 0, 73.42, 0, 110, 0, 65.41, 0, 58.27, 0],
    ],
    chords: [
      [55, 65.41, 82.41],
      [49, 58.27, 73.42],
      [51.91, 61.74, 77.78],
      [46.25, 55, 69.3],
    ],
  },
};

function getAudioContext() {
  if (!audioContext) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.value = -15;
      compressor.knee.value = 12;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.22;
      masterGain.gain.value = 0;
      masterGain.connect(compressor);
      compressor.connect(audioContext.destination);
    } catch {
      audioContext = undefined;
      masterGain = undefined;
      compressor = undefined;
      return null;
    }
  }
  return audioContext;
}

function playTone(frequency, startAt, duration, volume, wave = "sine") {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = wave;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  envelope.gain.setValueAtTime(0.0001, startAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startAt + 0.025);
  envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.03);
}

function getNoiseBuffer() {
  if (noiseBuffer) return noiseBuffer;
  const frameCount = Math.floor(audioContext.sampleRate * 0.25);
  noiseBuffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let index = 0; index < frameCount; index += 1) {
    const fade = 1 - index / frameCount;
    samples[index] = (Math.random() * 2 - 1) * fade * fade;
  }
  return noiseBuffer;
}

function playKick(startAt, volume) {
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(155, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(48, startAt + 0.14);
  envelope.gain.setValueAtTime(volume, startAt);
  envelope.gain.exponentialRampToValueAtTime(0.001, startAt + 0.18);
  oscillator.connect(envelope);
  envelope.connect(masterGain);
  oscillator.start(startAt);
  oscillator.stop(startAt + 0.19);
}

function playNoiseHit(startAt, duration, volume, cutoff) {
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();
  source.buffer = getNoiseBuffer();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(cutoff, startAt);
  envelope.gain.setValueAtTime(volume, startAt);
  envelope.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(masterGain);
  source.start(startAt);
  source.stop(startAt + duration + 0.02);
}

function scheduleNote() {
  if (!audioContext || audioContext.state !== "running") return;
  const track = tracks[currentMode];
  const startAt = audioContext.currentTime + 0.035;
  const phraseNumber = Math.floor(noteIndex / 32);
  const stepInPhrase = noteIndex % 32;
  const isBeat = stepInPhrase % 2 === 0;
  const beatInPhrase = Math.floor(stepInPhrase / 2);
  const phrase = track.phrases[phraseNumber % track.phrases.length];

  if (isBeat) {
    const melodyNote = phrase[beatInPhrase];
    if (melodyNote > 0) {
      playTone(melodyNote, startAt, track.beat * 0.72, currentMode === "boss" ? 0.085 : 0.11, currentMode === "boss" ? "sawtooth" : "triangle");
    }

    const beatInBar = beatInPhrase % 4;
    if (beatInBar === 0) {
      const chord = track.chords[
        (phraseNumber + Math.floor(beatInPhrase / 4)) % track.chords.length
      ];
      chord.forEach((frequency, index) => {
        playTone(
          frequency,
          startAt,
          track.beat * 3.7,
          index === 0 ? 0.032 : 0.016,
          "sine",
        );
      });
      playTone(chord[0] / 2, startAt, track.beat * 3.4, 0.04, "triangle");
      if (currentMode === "boss") {
        playTone(chord[0] * 1.414, startAt, track.beat * 1.3, 0.012, "sawtooth");
      }
    }

    if (beatInBar === 0 || beatInBar === 2) {
      const kickVolume = currentMode === "boss"
        ? beatInBar === 0 ? 0.34 : 0.24
        : beatInBar === 0
          ? currentMode === "game" ? 0.3 : 0.23
          : currentMode === "game" ? 0.19 : 0.13;
      playKick(startAt, kickVolume);
    } else if (beatInBar === 1 || beatInBar === 3) {
      playNoiseHit(startAt, currentMode === "boss" ? 0.18 : 0.12, currentMode === "boss" ? 0.072 : currentMode === "game" ? 0.075 : 0.052, currentMode === "boss" ? 820 : 1500);
      playTone(currentMode === "boss" ? 92.5 : 185, startAt, 0.09, 0.04, "triangle");
    }
  } else {
    playNoiseHit(startAt, 0.025, currentMode === "boss" ? 0.018 : currentMode === "game" ? 0.023 : 0.013, currentMode === "boss" ? 3000 : 6200);
    if (currentMode === "game" && stepInPhrase % 8 === 7) {
      playKick(startAt, 0.11);
    }
  }

  noteIndex += 1;
}

export function startBackgroundMusic(mode = "home") {
  if (typeof window === "undefined") return;
  const context = getAudioContext();
  if (!context) return;

  const nextMode = tracks[mode] ? mode : "home";
  if (currentMode !== nextMode) {
    window.clearInterval(scheduler);
    scheduler = undefined;
    noteIndex = 0;
    currentMode = nextMode;
  }

  if (context.state === "suspended") {
    context.resume().catch(() => {});
  }
  masterGain.gain.cancelScheduledValues(context.currentTime);
  masterGain.gain.setTargetAtTime(0.82, context.currentTime, 0.3);

  if (scheduler === undefined) {
    scheduleNote();
    scheduler = window.setInterval(
      scheduleNote,
      tracks[currentMode].beat * 500,
    );
  }
}

export function stopBackgroundMusic() {
  if (typeof window !== "undefined") {
    window.clearInterval(scheduler);
  }
  scheduler = undefined;

  if (audioContext && masterGain) {
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.18);
  }
}
