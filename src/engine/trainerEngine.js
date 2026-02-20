export class ScaleTrainerEngine {
  constructor({ synth, onStateChange, onClock, onStep, onComplete } = {}) {
    this.synth = synth;
    this.onStateChange = onStateChange ?? (() => {});
    this.onClock = onClock ?? (() => {});
    this.onStep = onStep ?? (() => {});
    this.onComplete = onComplete ?? (() => {});

    this.state = "stopped";
    this.plan = null;
    this.tonicHz = 220;
    this.transportStartAudioTime = 0;
    this.playheadSec = 0;
    this.nextEventIndex = 0;
    this.schedulerTimerId = null;
    this.visualTimeouts = new Set();
    this.lookAheadSec = 0.12;
    this.schedulerTickMs = 25;
  }

  emitState() {
    this.onStateChange({
      state: this.state,
      playheadSec: this.playheadSec
    });
  }

  findNextEventIndex(playheadSec) {
    const events = this.plan?.events ?? [];
    for (let index = 0; index < events.length; index += 1) {
      if (events[index].timeSec >= playheadSec - 0.0005) {
        return index;
      }
    }
    return events.length;
  }

  async start({ plan, tonicHz }) {
    if (!plan || !Array.isArray(plan.events)) {
      throw new Error("Playback plan is required.");
    }
    this.stop({ silent: true });
    this.plan = plan;
    this.tonicHz = tonicHz;
    this.playheadSec = 0;
    this.nextEventIndex = 0;
    await this.synth.ensureReady();
    this.transportStartAudioTime = this.synth.now() + 0.05;
    this.state = "running";
    this.emitState();
    this.startScheduler();
  }

  pause() {
    if (this.state !== "running") {
      return;
    }
    this.playheadSec = Math.max(0, this.synth.now() - this.transportStartAudioTime);
    this.state = "paused";
    this.clearScheduler();
    this.clearVisualTimeouts();
    this.synth.panic();
    this.nextEventIndex = this.findNextEventIndex(this.playheadSec);
    this.emitState();
  }

  resume() {
    if (this.state !== "paused") {
      return;
    }
    this.transportStartAudioTime = this.synth.now() - this.playheadSec;
    this.state = "running";
    this.emitState();
    this.startScheduler();
  }

  stop({ silent = false } = {}) {
    this.clearScheduler();
    this.clearVisualTimeouts();
    this.synth?.panic();
    this.state = "stopped";
    this.playheadSec = 0;
    this.nextEventIndex = 0;
    if (!silent) {
      this.emitState();
    }
  }

  clearScheduler() {
    if (this.schedulerTimerId) {
      clearInterval(this.schedulerTimerId);
      this.schedulerTimerId = null;
    }
  }

  clearVisualTimeouts() {
    this.visualTimeouts.forEach((timeoutId) => clearTimeout(timeoutId));
    this.visualTimeouts.clear();
  }

  startScheduler() {
    this.scheduleTick();
    this.schedulerTimerId = setInterval(() => this.scheduleTick(), this.schedulerTickMs);
  }

  scheduleTick() {
    if (this.state !== "running" || !this.plan) {
      return;
    }

    const now = this.synth.now();
    this.playheadSec = Math.max(0, now - this.transportStartAudioTime);
    this.onClock({
      playheadSec: this.playheadSec,
      totalDurationSec: this.plan.totalDurationSec,
      stages: this.plan.stages
    });

    while (this.nextEventIndex < this.plan.events.length) {
      const event = this.plan.events[this.nextEventIndex];
      if (event.timeSec > this.playheadSec + this.lookAheadSec) {
        break;
      }
      this.scheduleEvent(event);
      this.nextEventIndex += 1;
    }

    if (
      this.nextEventIndex >= this.plan.events.length &&
      this.playheadSec >= this.plan.totalDurationSec
    ) {
      this.stop({ silent: true });
      this.onComplete();
      this.emitState();
    }
  }

  scheduleEvent(event) {
    if (!this.plan) {
      return;
    }

    if (event.type !== "note") {
      return;
    }

    const eventAudioTime = this.transportStartAudioTime + event.timeSec;
    const noteDurationSec = Math.max(0.12, Math.min(0.42, (60 / event.tempoBpm) * 0.88));
    const frequency = this.tonicHz * Math.pow(2, event.semitoneOffset / 12);
    this.synth.playAtFrequency(frequency, eventAudioTime, noteDurationSec);

    const delayMs = Math.max(0, (eventAudioTime - this.synth.now()) * 1000);
    const timeoutId = setTimeout(() => {
      this.visualTimeouts.delete(timeoutId);
      if (this.state !== "running") {
        return;
      }
      this.onStep({
        ...event,
        frequency,
        progressRatio:
          this.plan.events.length > 0 ? (event.beatIndex + 1) / this.plan.events.length : 0
      });
    }, delayMs);

    this.visualTimeouts.add(timeoutId);
  }
}
