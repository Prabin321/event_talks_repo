/**
 * Web Audio API Synthesizer for Atmospheric Sounds
 * Provides synthetic sound effects with no external dependencies or assets required.
 */

let audioCtx: AudioContext | null = null;
let currentBreezeNode: AudioNode | null = null;
let currentBreezeGain: GainNode | null = null;
let currentOsc: OscillatorNode | null = null;
let currentOscGain: GainNode | null = null;
let soundInterval: NodeJS.Timeout | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Stops all currently active synthesized sound effects immediately with a quick fadeout to avoid clicks.
 */
export function stopAllSounds() {
  if (soundInterval) {
    clearInterval(soundInterval);
    soundInterval = null;
  }

  const fadeTime = 0.15; // 150ms fadeout

  if (currentBreezeGain && audioCtx) {
    try {
      currentBreezeGain.gain.setValueAtTime(currentBreezeGain.gain.value, audioCtx.currentTime);
      currentBreezeGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + fadeTime);
    } catch (e) {
      // Ignored if audio context state is already closed or invalid
    }
  }

  if (currentOscGain && audioCtx) {
    try {
      currentOscGain.gain.setValueAtTime(currentOscGain.gain.value, audioCtx.currentTime);
      currentOscGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + fadeTime);
    } catch (e) {
      // Ignored
    }
  }

  // Final hard cleanup after fade
  setTimeout(() => {
    if (currentBreezeNode) {
      try { (currentBreezeNode as any).stop?.(); } catch(e) {}
      currentBreezeNode = null;
    }
    currentBreezeGain = null;

    if (currentOsc) {
      try { currentOsc.stop(); } catch(e) {}
      currentOsc = null;
    }
    currentOscGain = null;
  }, fadeTime * 1000 + 20);
}

/**
 * Plays a gentle falling winter breeze with sparse sparkling crystalline tinkles.
 */
export function playSnowflakeSound() {
  stopAllSounds();
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // 1. Create a white noise source for the winter breeze
  const bufferSize = ctx.sampleRate * 2; // 2 seconds of buffer
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;
  whiteNoise.loop = true;

  // 2. Filter the white noise heavily (Lowpass + Bandpass for wind whistle)
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(350, now); // low cozy rumble

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(600, now);
  bandpass.Q.setValueAtTime(2.0, now);

  // 3. Modulate wind frequency for natural gusting
  const windLfo = ctx.createOscillator();
  windLfo.frequency.setValueAtTime(0.25, now); // very slow cycle (4 seconds)
  const windLfoGain = ctx.createGain();
  windLfoGain.gain.setValueAtTime(150, now); // sweep range of 150Hz

  windLfo.connect(windLfoGain);
  windLfoGain.connect(bandpass.frequency);
  windLfo.start();

  // 4. Breeze gain node with subtle fade-in
  const breezeGain = ctx.createGain();
  breezeGain.gain.setValueAtTime(0, now);
  breezeGain.gain.linearRampToValueAtTime(0.04, now + 1.0); // very soft breeze volume

  // Connect white noise pipeline
  whiteNoise.connect(lowpass);
  lowpass.connect(bandpass);
  bandpass.connect(breezeGain);
  breezeGain.connect(ctx.destination);
  
  whiteNoise.start();

  currentBreezeNode = whiteNoise;
  currentBreezeGain = breezeGain;

  // 5. High-pitched crystalline sparkler tinkle play function
  const triggerCrystalTinkle = () => {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    const tNow = audioCtx.currentTime;
    
    const osc = audioCtx.createOscillator();
    const oscG = audioCtx.createGain();
    
    // Pure sparkling high frequency
    osc.type = 'sine';
    const baseFreq = 1800 + Math.random() * 1200; // 1.8kHz to 3kHz
    osc.frequency.setValueAtTime(baseFreq, tNow);
    
    // Sparkle quick decay envelope
    oscG.gain.setValueAtTime(0, tNow);
    oscG.gain.linearRampToValueAtTime(0.012, tNow + 0.02); // quick attack
    oscG.gain.exponentialRampToValueAtTime(0.0001, tNow + 1.2); // long glassy decay
    
    osc.connect(oscG);
    oscG.connect(audioCtx.destination);
    
    osc.start(tNow);
    osc.stop(tNow + 1.3);
  };

  // Trigger crystals periodically
  triggerCrystalTinkle();
  soundInterval = setInterval(triggerCrystalTinkle, 400);
}

/**
 * Plays a light rising bubble/helium float sound for balloons.
 */
export function playBalloonSound() {
  stopAllSounds();
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // 1. Create a pleasant warm ambient hum base using Triangle/Sine
  const humOsc = ctx.createOscillator();
  humOsc.type = 'sine';
  humOsc.frequency.setValueAtTime(120, now); // warm floaty base drone

  // Light pitch modulation for float vibe
  const floatLfo = ctx.createOscillator();
  floatLfo.frequency.setValueAtTime(0.8, now); // wobbly cycle
  const floatLfoGain = ctx.createGain();
  floatLfoGain.gain.setValueAtTime(6, now);

  floatLfo.connect(floatLfoGain);
  floatLfoGain.connect(humOsc.frequency);
  floatLfo.start();

  // Gain node for drone base
  const humGain = ctx.createGain();
  humGain.gain.setValueAtTime(0, now);
  humGain.gain.linearRampToValueAtTime(0.035, now + 0.8);

  humOsc.connect(humGain);
  humGain.connect(ctx.destination);
  humOsc.start();

  currentBreezeNode = humOsc;
  currentBreezeGain = humGain;

  // 2. Play a light cheerful rising pitch "bloop" sweep periodically (to represent balloon launch)
  const triggerLaunchBloop = () => {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    const tNow = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const oscG = audioCtx.createGain();

    osc.type = 'triangle'; // warm rounded sound
    
    const startFreq = 220 + Math.random() * 80; // 220Hz - 300Hz
    const endFreq = startFreq * (1.6 + Math.random() * 0.4); // sweep up by over a perfect fifth
    
    osc.frequency.setValueAtTime(startFreq, tNow);
    osc.frequency.exponentialRampToValueAtTime(endFreq, tNow + 1.4); // gradual rise

    // Rounded envelope
    oscG.gain.setValueAtTime(0, tNow);
    oscG.gain.linearRampToValueAtTime(0.025, tNow + 0.15); // soft attack
    oscG.gain.exponentialRampToValueAtTime(0.0001, tNow + 1.5); // long rise decay

    osc.connect(oscG);
    oscG.connect(audioCtx.destination);

    osc.start(tNow);
    osc.stop(tNow + 1.6);
  };

  triggerLaunchBloop();
  soundInterval = setInterval(triggerLaunchBloop, 550);
}
