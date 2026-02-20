export class ToneSynth {
  constructor({ waveform = "sine", masterLevel = 0.16 } = {}) {
    this.waveform = waveform;
    this.masterLevel = masterLevel;
    this.audioContext = null;
    this.masterGain = null;
    this.activeVoices = new Set();
  }

  async ensureReady() {
    if (!this.audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContextClass();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = this.masterLevel;
      this.masterGain.connect(this.audioContext.destination);
    }
    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
  }

  setWaveform(waveform) {
    this.waveform = waveform;
  }

  now() {
    return this.audioContext?.currentTime ?? 0;
  }

  playAtFrequency(frequency, atTime, durationSec) {
    if (!this.audioContext || !this.masterGain) {
      return;
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.type = this.waveform;
    oscillator.frequency.setValueAtTime(frequency, atTime);

    const peak = this.masterLevel * 0.8;
    const attack = 0.008;
    const release = 0.05;
    const endTime = atTime + durationSec;
    const releaseStart = Math.max(atTime + attack, endTime - release);

    gainNode.gain.cancelScheduledValues(atTime);
    gainNode.gain.setValueAtTime(0.0001, atTime);
    gainNode.gain.linearRampToValueAtTime(peak, atTime + attack);
    gainNode.gain.setValueAtTime(peak, releaseStart);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGain);

    const voice = { oscillator, gainNode, endTime };
    this.activeVoices.add(voice);
    oscillator.onended = () => this.activeVoices.delete(voice);

    oscillator.start(atTime);
    oscillator.stop(endTime + 0.01);
  }

  panic() {
    const stopTime = this.now();
    this.activeVoices.forEach((voice) => {
      try {
        voice.gainNode.gain.cancelScheduledValues(stopTime);
        voice.gainNode.gain.setValueAtTime(0.0001, stopTime);
        voice.oscillator.stop(stopTime + 0.01);
      } catch (error) {
        // Ignored: voice could have already ended.
      }
    });
    this.activeVoices.clear();
  }
}
