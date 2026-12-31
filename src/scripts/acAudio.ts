class AirConditionerAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private airflowGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private muted = false;
  private initialized = false;

  public unlock(): boolean {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return true;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return false;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : 1;
      masterGain.connect(ctx.destination);
      this.masterGain = masterGain;

      // Procedural 3-second soft pink-ish air noise buffer
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'lowpass';
      bandpass.frequency.value = 680;
      bandpass.Q.value = 0.7;

      const airflowGain = ctx.createGain();
      airflowGain.gain.value = 0; // Silent while blowing idly; fades in only on hover

      source.connect(bandpass);
      bandpass.connect(airflowGain);
      airflowGain.connect(masterGain);
      source.start();

      this.noiseSource = source;
      this.filterNode = bandpass;
      this.airflowGain = airflowGain;
      this.initialized = true;
      return true;
    } catch {
      return false;
    }
  }

  public setBlowingIntensity(isHovered: boolean): void {
    if (!this.initialized || !this.ctx || !this.airflowGain || !this.filterNode) {
      return;
    }
    const now = this.ctx.currentTime;
    const targetGain = isHovered ? 0.032 : 0;
    const targetFreq = isHovered ? 1120 : 620;
    this.airflowGain.gain.setTargetAtTime(targetGain, now, 0.14);
    this.filterNode.frequency.setTargetAtTime(targetFreq, now, 0.14);
  }

  public playLouverShift(): void {
    if (this.muted || !this.initialized || !this.ctx || !this.masterGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.12);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        mute ? 0 : 1,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public dispose(): void {
    try {
      this.noiseSource?.stop();
      this.noiseSource?.disconnect();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.initialized = false;
    this.ctx = null;
  }
}

export const acAudioEngine = new AirConditionerAudioEngine();
