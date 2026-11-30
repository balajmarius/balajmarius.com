// ABOUTME: The F-91W's measured chime pitch is 8192 Hz. Use it for a short key beep.
const beepFrequency = 8192;
const beepDuration = 0.0625;
const beepVolume = 0.12;

let audioContext: AudioContext | undefined;

export async function playCasioBeep() {
  if (typeof AudioContext === "undefined") {
    return;
  }

  try {
    const context = (audioContext ??= new AudioContext());
    if (context.state !== "running") {
      await context.resume();
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    const end = start + beepDuration;

    oscillator.type = "square";
    oscillator.frequency.value = beepFrequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(beepVolume, start + 0.002);
    gain.gain.setValueAtTime(beepVolume, end - 0.006);
    gain.gain.linearRampToValueAtTime(0, end);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.addEventListener(
      "ended",
      () => {
        oscillator.disconnect();
        gain.disconnect();
      },
      { once: true }
    );

    oscillator.start(start);
    oscillator.stop(end);
  } catch {
    // ABOUTME: The button still responds visually when audio is unavailable.
  }
}
