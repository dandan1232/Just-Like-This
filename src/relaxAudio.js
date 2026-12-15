// Render each loop once. Playback continues on the audio thread even if the UI is busy.
const RATE = 24000;
const TAU = Math.PI * 2;
const random = (min, max) => min + Math.random() * (max - min);

function ambience(context, name) {
  const seconds = { rain: 13, fire: 17, waves: 23, cafe: 19 }[name];
  const buffer = context.createBuffer(1, RATE * seconds, RATE);
  const data = buffer.getChannelData(0);

  let soft = 0;
  let deep = 0;
  for (let i = 0; i < data.length; i++) {
    const noise = random(-1, 1);
    soft += 0.12 * (noise - soft);
    deep += 0.014 * (noise - deep);
    if (name === "waves") {
      const phase = TAU * i / data.length;
      const tide = 0.5 - 0.5 * Math.cos(phase * 3 + 0.6 * Math.sin(phase));
      data[i] = (0.32 + tide) * (deep + 0.34 * soft + 0.05 * tide * noise);
    } else if (name === "rain") {
      data[i] = 0.21 * soft + 0.074 * noise;
    } else {
      data[i] = name === "fire" ? 0.85 * deep + 0.06 * soft : 0.35 * deep + 0.12 * soft;
    }
  }

  // Short resonances for drops, ceramic cups and the irregular crackle of wood.
  function strike(time, hz, level, decay, roughness) {
    const offset = Math.floor(time * RATE);
    for (let i = 0; i < RATE * decay * 6; i++) {
      const t = i / RATE;
      const tone = Math.sin(TAU * hz * t);
      data[(offset + i) % data.length] += level * Math.exp(-t / decay)
        * (tone * (1 - roughness) + random(-1, 1) * roughness);
    }
  }

  if (name === "rain") {
    for (let i = 0; i < seconds * 19; i++) {
      strike(random(0, seconds), random(700, 2300), random(0.02, 0.15), random(0.008, 0.028), 0.55);
    }
  }
  if (name === "fire") {
    for (let i = 0; i < seconds * 7; i++) {
      const t = random(0, seconds);
      strike(t, random(140, 470), random(0.04, 0.36), random(0.002, 0.018), 0.72);
      strike(t + random(0.01, 0.08), random(800, 1200), random(0.03, 0.14), 0.005, 0.92);
    }
  }
  if (name === "cafe") {
    // Overlapping, softly filtered syllables suggest distant conversation without recorded speech.
    for (let j = 0; j < seconds * 14; j++) {
      const offset = Math.floor(random(0, data.length));
      const length = Math.floor(random(0.15, 0.45) * RATE);
      const pitch = random(230, 810) * TAU / RATE;
      let breath = 0;
      for (let i = 0; i < length; i++) {
        breath += 0.018 * (random(-1, 1) - breath);
        const envelope = Math.sin(Math.PI * i / length);
        data[(offset + i) % data.length] += 0.62 * breath * envelope * Math.sin(pitch * i);
      }
    }
    for (let i = 0; i < 10; i++) {
      const time = random(0, seconds);
      const pitch = random(1250, 2120);
      strike(time, pitch, 0.08, 0.04, 0.14);
      strike(time + 0.07, pitch * 1.45, 0.03, 0.055, 0.08);
    }
  }
  for (let i = 0; i < 100; i++) {
    data[i] *= i / 100;
    data[data.length - 1 - i] *= i / 100;
  }
  return buffer;
}

export function createPlayer(onError) {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const channels = new Map();
  if (context.state !== "running") {
    context.resume().catch(() => {
      if (context.state !== "closed") onError();
    });
  }

  return {
    mix(name, volume) {
      let gain = channels.get(name);
      if (!gain) {
        const source = context.createBufferSource();
        source.buffer = ambience(context, name);
        source.loop = true;
        gain = context.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(context.destination);
        source.start();
        channels.set(name, gain);
      }
      gain.gain.setTargetAtTime(volume / 200, context.currentTime, 0.025);
    },

    pop() {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.frequency.setValueAtTime(random(740, 1100), now);
      oscillator.frequency.exponentialRampToValueAtTime(110, now + 0.045);
      gain.gain.setValueAtTime(0.19, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(now + 0.08);
    },

    close() {
      context.close();
    },
  };
}
