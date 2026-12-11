export type AudioOwner =
  | 'sia'
  | 'briefing'
  | 'reminder'
  | 'habit'
  | 'task'
  | 'preview';

type StopAudioCallback = () => Promise<void> | void;

class AudioSessionCoordinatorImpl {
  private currentOwner: AudioOwner | null = null;
  private currentStop: StopAudioCallback | null = null;
  private siaBusy = false;

  setSiaBusy(busy: boolean): void {
    this.siaBusy = busy;
  }

  isSiaBusy(): boolean {
    return this.siaBusy;
  }

  getOwner(): AudioOwner | null {
    return this.currentOwner;
  }

  acquire(owner: AudioOwner, onStop?: StopAudioCallback): boolean {
    // Optional reminder nudges yield whenever Sia is busy or another foreground audio is playing
    if (owner === 'reminder' && (this.siaBusy || this.currentOwner !== null)) {
      return false;
    }

    if (this.currentOwner !== null && this.currentOwner !== owner) {
      const prevStop = this.currentStop;
      this.currentOwner = null;
      this.currentStop = null;
      try {
        Promise.resolve(prevStop?.()).catch(() => {});
      } catch {
        // Ignore cleanup errors from previous owner
      }
    }

    this.currentOwner = owner;
    this.currentStop = onStop ?? null;
    return true;
  }

  release(owner?: AudioOwner): void {
    if (!owner || this.currentOwner === owner) {
      this.currentOwner = null;
      this.currentStop = null;
    }
  }

  async stopAll(): Promise<void> {
    const prevStop = this.currentStop;
    this.currentOwner = null;
    this.currentStop = null;
    if (prevStop) {
      try {
        await prevStop();
      } catch {
        // Safe cleanup
      }
    }
  }
}

export const AudioSessionCoordinator = new AudioSessionCoordinatorImpl();
