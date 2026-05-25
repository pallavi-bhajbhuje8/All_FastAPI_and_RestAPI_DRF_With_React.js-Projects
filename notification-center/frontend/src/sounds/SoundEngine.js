/**
 * SoundEngine — Procedural audio synthesis for notifications
 * No external files needed. Pure Web Audio API.
 */

class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.volume = 0.6
    this.enabled = true
    this.initialized = false
    this.soundTheme = 'crystal' // default theme
  }

  // ── Initialize Audio Context (must be after user gesture) ─────────────────
  init() {
    if (this.initialized) return
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.volume
      this.masterGain.connect(this.ctx.destination)
      this.initialized = true
    } catch (e) {
      console.warn('Web Audio API not supported:', e)
    }
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v))
    if (this.masterGain) this.masterGain.gain.value = this.volume
  }

  setEnabled(v) { this.enabled = v }
  setTheme(t)   { this.soundTheme = t }

  // ── Resume context if suspended ───────────────────────────────────────────
  async resume() {
    if (this.ctx?.state === 'suspended') await this.ctx.resume()
  }

  // ── Core oscillator helper ────────────────────────────────────────────────
  createOsc(type, freq, startTime, duration, gainValue = 0.3) {
    if (!this.ctx) return null
    const osc  = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, startTime)
    gain.gain.setValueAtTime(gainValue, startTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.05)
    return { osc, gain }
  }

  // ── Reverb helper ─────────────────────────────────────────────────────────
  createReverb(duration = 1.5, decay = 2) {
    if (!this.ctx) return null
    const convolver  = this.ctx.createConvolver()
    const rate       = this.ctx.sampleRate
    const length     = rate * duration
    const impulse    = this.ctx.createBuffer(2, length, rate)
    for (let c = 0; c < 2; c++) {
      const ch = impulse.getChannelData(c)
      for (let i = 0; i < length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay)
      }
    }
    convolver.buffer = impulse
    convolver.connect(this.masterGain)
    return convolver
  }

  // ── Play with safety guard ────────────────────────────────────────────────
  async play(soundFn) {
    if (!this.enabled) return
    if (!this.initialized) this.init()
    await this.resume()
    if (!this.ctx) return
    try { soundFn() } catch (e) { console.warn('Sound error:', e) }
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  🎵 SOUND THEMES — 10 Unique Themes × Multiple Sounds
  // ══════════════════════════════════════════════════════════════════════════

  // ── 1. CRYSTAL Theme ──────────────────────────────────────────────────────
  crystal_success() {
    const t = this.ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      this.createOsc('sine', freq, t + i * 0.08, 0.5, 0.15)
      this.createOsc('sine', freq * 2, t + i * 0.08, 0.3, 0.04)
    })
  }

  crystal_error() {
    const t = this.ctx.currentTime
    this.createOsc('sawtooth', 220, t,        0.15, 0.12)
    this.createOsc('sawtooth', 207, t + 0.18, 0.15, 0.12)
    this.createOsc('sawtooth', 196, t + 0.36, 0.25, 0.12)
  }

  crystal_info() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 880,  t,       0.25, 0.1)
    this.createOsc('sine', 1108, t + 0.1, 0.2,  0.08)
  }

  crystal_warning() {
    const t = this.ctx.currentTime
    this.createOsc('triangle', 440, t,       0.2, 0.15)
    this.createOsc('triangle', 554, t + 0.15,0.2, 0.12)
    this.createOsc('triangle', 440, t + 0.3, 0.15,0.1)
  }

  crystal_critical() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 5; i++) {
      this.createOsc('square', 880, t + i * 0.1, 0.08, 0.08)
    }
    this.createOsc('sawtooth', 440, t, 0.6, 0.1)
  }

  // ── 2. CHIME Theme ────────────────────────────────────────────────────────
  chime_success() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(1.2, 3)
    const freqs  = [1174.66, 1318.51, 1567.98] // D6 E6 G6
    freqs.forEach((f, i) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.2, t + i * 0.12)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.8)
      osc.connect(gain)
      if (reverb) gain.connect(reverb)
      gain.connect(this.masterGain)
      osc.start(t + i * 0.12)
      osc.stop(t + i * 0.12 + 0.9)
    })
  }

  chime_error() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(0.8, 2)
    const osc    = this.ctx.createOscillator()
    const gain   = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(523, t)
    osc.frequency.linearRampToValueAtTime(200, t + 0.4)
    gain.gain.setValueAtTime(0.25, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    osc.connect(gain)
    if (reverb) gain.connect(reverb)
    gain.connect(this.masterGain)
    osc.start(t); osc.stop(t + 0.6)
  }

  chime_info() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 1047, t,       0.35, 0.12)
    this.createOsc('sine', 1319, t + 0.14,0.28, 0.1)
  }

  chime_warning() {
    const t = this.ctx.currentTime
    ;[698, 698, 880].forEach((f, i) => {
      this.createOsc('sine', f, t + i * 0.15, 0.25, 0.14)
    })
  }

  chime_critical() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i++) {
      this.createOsc('sine', 1046, t + i * 0.18, 0.12, 0.2)
      this.createOsc('sine', 880,  t + i * 0.18, 0.12, 0.18)
    }
  }

  // ── 3. SYNTH Theme ────────────────────────────────────────────────────────
  synth_success() {
    const t = this.ctx.currentTime
    const freqs = [392, 523, 659, 784]
    freqs.forEach((f, i) => {
      this.createOsc('square', f,     t + i * 0.06, 0.3, 0.06)
      this.createOsc('square', f * 2, t + i * 0.06, 0.2, 0.02)
    })
    this.createOsc('sawtooth', 784, t + 0.3, 0.3, 0.08)
  }

  synth_error() {
    const t = this.ctx.currentTime
    this.createOsc('sawtooth', 160, t,        0.3, 0.15)
    this.createOsc('sawtooth', 155, t + 0.01, 0.3, 0.15) // slight detune for grit
    this.createOsc('square',   80,  t,        0.4, 0.1)
  }

  synth_info() {
    const t = this.ctx.currentTime
    this.createOsc('square', 660, t,      0.18, 0.08)
    this.createOsc('square', 880, t + 0.1,0.15, 0.07)
  }

  synth_warning() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i++) {
      this.createOsc('square', 440, t + i * 0.12, 0.1, 0.1)
    }
  }

  synth_critical() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 6; i++) {
      this.createOsc('square', i % 2 === 0 ? 880 : 660, t + i * 0.08, 0.07, 0.1)
    }
  }

  // ── 4. NATURE Theme ───────────────────────────────────────────────────────
  nature_success() {
    const t = this.ctx.currentTime
    // Bird chirp sequence
    ;[1200, 1500, 1800, 1500, 2000].forEach((f, i) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, t + i * 0.07)
      osc.frequency.linearRampToValueAtTime(f * 1.1, t + i * 0.07 + 0.06)
      gain.gain.setValueAtTime(0.1, t + i * 0.07)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.08)
      osc.connect(gain); gain.connect(this.masterGain)
      osc.start(t + i * 0.07); osc.stop(t + i * 0.07 + 0.1)
    })
  }

  nature_error() {
    const t = this.ctx.currentTime
    // Thunder rumble
    const buf   = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.6, this.ctx.sampleRate)
    const data  = buf.getChannelData(0)
    const gain  = this.ctx.createGain()
    const filter= this.ctx.createBiquadFilter()
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = this.ctx.createBufferSource()
    source.buffer = buf
    filter.type = 'lowpass'; filter.frequency.value = 200
    gain.gain.setValueAtTime(0.4, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    source.connect(filter); filter.connect(gain); gain.connect(this.masterGain)
    source.start(t); source.stop(t + 0.65)
  }

  nature_info() {
    const t = this.ctx.currentTime
    // Water drop
    const osc  = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1500, t)
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.3)
    gain.gain.setValueAtTime(0.15, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    osc.connect(gain); gain.connect(this.masterGain)
    osc.start(t); osc.stop(t + 0.4)
  }

  nature_warning() {
    const t = this.ctx.currentTime
    // Wind gust
    const buf   = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.5, this.ctx.sampleRate)
    const data  = buf.getChannelData(0)
    const gain  = this.ctx.createGain()
    const filter= this.ctx.createBiquadFilter()
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = this.ctx.createBufferSource()
    source.buffer = buf
    filter.type = 'bandpass'; filter.frequency.value = 800; filter.Q.value = 0.5
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.2, t + 0.1)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
    source.connect(filter); filter.connect(gain); gain.connect(this.masterGain)
    source.start(t); source.stop(t + 0.55)
  }

  nature_critical() {
    this.nature_error()
    setTimeout(() => this.play(() => this.nature_warning()), 400)
  }

  // ── 5. RETRO Theme ────────────────────────────────────────────────────────
  retro_success() {
    const t = this.ctx.currentTime
    // Classic 8-bit jingle
    const melody = [
      [523, 0.08], [659, 0.08], [784, 0.08],
      [659, 0.08], [784, 0.08], [1047, 0.16],
    ]
    let offset = 0
    melody.forEach(([f, dur]) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = f
      gain.gain.setValueAtTime(0.08, t + offset)
      gain.gain.setValueAtTime(0.0001, t + offset + dur - 0.01)
      osc.connect(gain); gain.connect(this.masterGain)
      osc.start(t + offset); osc.stop(t + offset + dur)
      offset += dur
    })
  }

  retro_error() {
    const t = this.ctx.currentTime
    const notes = [[220, 0.1], [196, 0.1], [175, 0.1], [156, 0.2]]
    let off = 0
    notes.forEach(([f, d]) => {
      this.createOsc('square', f, t + off, d, 0.1)
      off += d
    })
  }

  retro_info() {
    const t = this.ctx.currentTime
    this.createOsc('square', 440, t,      0.06, 0.08)
    this.createOsc('square', 880, t + 0.08,0.1, 0.06)
  }

  retro_warning() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i++) {
      this.createOsc('square', 330, t + i * 0.1, 0.08, 0.1)
    }
  }

  retro_critical() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 4; i++) {
      this.createOsc('square', i % 2 === 0 ? 440 : 330, t + i * 0.07, 0.06, 0.1)
    }
  }

  // ── 6. JAZZ Theme ─────────────────────────────────────────────────────────
  jazz_success() {
    const t = this.ctx.currentTime
    // Major 7th chord strum
    const chord = [261.63, 329.63, 392, 493.88, 523.25]
    chord.forEach((f, i) => {
      this.createOsc('sine', f,     t + i * 0.04, 0.6, 0.1)
      this.createOsc('sine', f * 2, t + i * 0.04, 0.4, 0.02)
    })
  }

  jazz_error() {
    const t = this.ctx.currentTime
    // Diminished chord
    ;[233, 277.18, 329.63, 369.99].forEach((f, i) => {
      this.createOsc('sine', f, t + i * 0.05, 0.5, 0.1)
    })
  }

  jazz_info() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 698.46, t,       0.35, 0.1)
    this.createOsc('sine', 880,    t + 0.1, 0.3,  0.08)
    this.createOsc('sine', 1046.5, t + 0.2, 0.25, 0.08)
  }

  jazz_warning() {
    const t = this.ctx.currentTime
    // Blues riff
    ;[220, 246.94, 261.63, 246.94].forEach((f, i) => {
      this.createOsc('triangle', f, t + i * 0.1, 0.15, 0.1)
    })
  }

  jazz_critical() {
    const t = this.ctx.currentTime
    // Dissonant cluster
    ;[440, 466.16, 493.88].forEach((f) => {
      this.createOsc('sawtooth', f, t, 0.5, 0.06)
    })
  }

  // ── 7. SCI-FI Theme ───────────────────────────────────────────────────────
  scifi_success() {
    const t = this.ctx.currentTime
    const osc  = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(200, t)
    osc.frequency.exponentialRampToValueAtTime(1600, t + 0.3)
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.5)
    gain.gain.setValueAtTime(0.15, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    osc.connect(gain); gain.connect(this.masterGain)
    osc.start(t); osc.stop(t + 0.65)
  }

  scifi_error() {
    const t = this.ctx.currentTime
    const osc  = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(800, t)
    osc.frequency.linearRampToValueAtTime(100, t + 0.5)
    gain.gain.setValueAtTime(0.18, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
    osc.connect(gain); gain.connect(this.masterGain)
    osc.start(t); osc.stop(t + 0.6)
    this.createOsc('square', 50, t, 0.4, 0.15)
  }

  scifi_info() {
    const t = this.ctx.currentTime
    // Transporter beam
    const osc  = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(600, t)
    osc.frequency.linearRampToValueAtTime(1200, t + 0.2)
    gain.gain.setValueAtTime(0.12, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    osc.connect(gain); gain.connect(this.masterGain)
    osc.start(t); osc.stop(t + 0.3)
  }

  scifi_warning() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i++) {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(440, t + i * 0.15)
      osc.frequency.linearRampToValueAtTime(220, t + i * 0.15 + 0.12)
      gain.gain.setValueAtTime(0.1, t + i * 0.15)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.15 + 0.14)
      osc.connect(gain); gain.connect(this.masterGain)
      osc.start(t + i * 0.15); osc.stop(t + i * 0.15 + 0.16)
    }
  }

  scifi_critical() {
    const t = this.ctx.currentTime
    // Red alert
    for (let i = 0; i < 8; i++) {
      this.createOsc(
        'square',
        i % 2 === 0 ? 660 : 550,
        t + i * 0.07,
        0.06,
        0.12
      )
    }
  }

  // ── 8. MINIMAL Theme ──────────────────────────────────────────────────────
  minimal_success() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 659.25, t,       0.3, 0.08)
    this.createOsc('sine', 783.99, t + 0.12,0.25, 0.07)
  }

  minimal_error() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 311.13, t, 0.35, 0.12)
  }

  minimal_info() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 880, t, 0.2, 0.08)
  }

  minimal_warning() {
    const t = this.ctx.currentTime
    this.createOsc('sine', 554.37, t,       0.15, 0.1)
    this.createOsc('sine', 554.37, t + 0.18,0.12, 0.08)
  }

  minimal_critical() {
    const t = this.ctx.currentTime
    for (let i = 0; i < 3; i++) {
      this.createOsc('sine', 880, t + i * 0.12, 0.08, 0.1)
    }
  }

  // ── 9. PIANO Theme ────────────────────────────────────────────────────────
  piano_success() {
    const t = this.ctx.currentTime
    // Harmonically rich piano-like tone
    const playNote = (freq, startT) => {
      const harmonics = [1, 2, 3, 4, 5]
      const gains     = [0.15, 0.08, 0.04, 0.02, 0.01]
      harmonics.forEach((h, i) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq * h
        gain.gain.setValueAtTime(gains[i], startT)
        gain.gain.exponentialRampToValueAtTime(0.0001, startT + 1.2)
        osc.connect(gain); gain.connect(this.masterGain)
        osc.start(startT); osc.stop(startT + 1.3)
      })
    }
    // C major arpeggio
    ;[261.63, 329.63, 392, 523.25].forEach((f, i) => playNote(f, t + i * 0.1))
  }

  piano_error() {
    const t = this.ctx.currentTime
    const playNote = (freq, startT) => {
      ;[1, 2, 3].forEach((h, i) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq * h
        gain.gain.setValueAtTime([0.14, 0.06, 0.03][i], startT)
        gain.gain.exponentialRampToValueAtTime(0.0001, startT + 0.8)
        osc.connect(gain); gain.connect(this.masterGain)
        osc.start(startT); osc.stop(startT + 0.9)
      })
    }
    ;[233.08, 277.18, 311.13].forEach((f, i) => playNote(f, t + i * 0.08))
  }

  piano_info() {
    const t = this.ctx.currentTime
    ;[1, 2, 3].forEach((h) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 523.25 * h
      gain.gain.setValueAtTime([0.12, 0.05, 0.02][h - 1], t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
      osc.connect(gain); gain.connect(this.masterGain)
      osc.start(t); osc.stop(t + 0.8)
    })
  }

  piano_warning() {
    const t = this.ctx.currentTime
    ;[329.63, 311.13].forEach((f, i) => {
      ;[1, 2].forEach((h) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = f * h
        gain.gain.setValueAtTime(h === 1 ? 0.12 : 0.04, t + i * 0.12)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.6)
        osc.connect(gain); gain.connect(this.masterGain)
        osc.start(t + i * 0.12); osc.stop(t + i * 0.12 + 0.7)
      })
    })
  }

  piano_critical() {
    const t = this.ctx.currentTime
    ;[261.63, 277.18, 329.63].forEach((f, i) => {
      ;[1, 2, 3].forEach((h) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = f * h
        gain.gain.setValueAtTime([0.1, 0.04, 0.02][h - 1], t + i * 0.05)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 0.9)
        osc.connect(gain); gain.connect(this.masterGain)
        osc.start(t + i * 0.05); osc.stop(t + i * 0.05 + 1.0)
      })
    })
  }

  // ── 10. BELL Theme ────────────────────────────────────────────────────────
  bell_success() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(2, 3)
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      ;[1, 2, 2.756, 3.792].forEach((h, j) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = f * h
        const v = [0.12, 0.05, 0.03, 0.02][j]
        gain.gain.setValueAtTime(v, t + i * 0.18)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 1.5)
        osc.connect(gain)
        if (reverb) gain.connect(reverb)
        gain.connect(this.masterGain)
        osc.start(t + i * 0.18)
        osc.stop(t + i * 0.18 + 1.6)
      })
    })
  }

  bell_error() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(1, 2)
    ;[1, 2, 2.756].forEach((h) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 220 * h
      gain.gain.setValueAtTime([0.14, 0.06, 0.03][Math.round(h - 1)], t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
      osc.connect(gain)
      if (reverb) gain.connect(reverb)
      gain.connect(this.masterGain)
      osc.start(t); osc.stop(t + 1.3)
    })
  }

  bell_info() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(1.5, 3)
    ;[1, 2, 2.756].forEach((h) => {
      const osc  = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = 880 * h
      gain.gain.setValueAtTime([0.1, 0.04, 0.02][Math.round(h) - 1] || 0.02, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.0)
      osc.connect(gain)
      if (reverb) gain.connect(reverb)
      gain.connect(this.masterGain)
      osc.start(t); osc.stop(t + 1.1)
    })
  }

  bell_warning() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(0.8, 2)
    for (let i = 0; i < 2; i++) {
      ;[1, 2, 2.756].forEach((h) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = 440 * h
        gain.gain.setValueAtTime([0.1, 0.04, 0.02][Math.round(h) - 1] || 0.02, t + i * 0.3)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.3 + 0.8)
        osc.connect(gain)
        if (reverb) gain.connect(reverb)
        gain.connect(this.masterGain)
        osc.start(t + i * 0.3); osc.stop(t + i * 0.3 + 0.9)
      })
    }
  }

  bell_critical() {
    const t = this.ctx.currentTime
    const reverb = this.createReverb(2, 2)
    for (let i = 0; i < 3; i++) {
      ;[1, 2, 2.756, 3.792].forEach((h, j) => {
        const osc  = this.ctx.createOscillator()
        const gain = this.ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = 660 * h
        const v = [0.12, 0.05, 0.03, 0.01][j]
        gain.gain.setValueAtTime(v, t + i * 0.22)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 1.0)
        osc.connect(gain)
        if (reverb) gain.connect(reverb)
        gain.connect(this.masterGain)
        osc.start(t + i * 0.22); osc.stop(t + i * 0.22 + 1.1)
      })
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  //  PUBLIC API
  // ══════════════════════════════════════════════════════════════════════════

  playForNotification(type, priority, theme = null) {
    const t = theme || this.soundTheme
    const soundKey = `${t}_${priority === 'critical' ? 'critical' : type}`
    const fn = this[soundKey]?.bind(this)
    if (fn) {
      this.play(fn)
    } else {
      // Fallback to minimal
      const fallback = this[`minimal_${type}`]?.bind(this)
      if (fallback) this.play(fallback)
    }
  }

  // Preview a sound (for settings)
  preview(theme, type = 'success') {
    this.init()
    const fn = this[`${theme}_${type}`]?.bind(this)
    if (fn) this.play(fn)
  }
}

// Singleton
export const soundEngine = new SoundEngine()
export default soundEngine