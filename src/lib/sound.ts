import { createAudioPlayer, AudioPlayer } from 'expo-audio';

const SOURCES = {
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  combo: require('../../assets/sounds/combo.wav'),
  levelup: require('../../assets/sounds/levelup.wav'),
  tap: require('../../assets/sounds/tap.wav'),
};
export type SoundName = keyof typeof SOURCES;

const players: Partial<Record<SoundName, AudioPlayer>> = {};

/** Plays a short bundled effect. Never throws: sound is decoration, not function. Local files only. */
export function playSound(name: SoundName, enabled: boolean) {
  if (!enabled) return;
  try {
    let pl = players[name];
    if (!pl) { pl = createAudioPlayer(SOURCES[name]); pl.volume = 0.7; players[name] = pl; }
    pl.seekTo(0).catch(() => {});
    pl.play();
  } catch { /* audio unavailable: ignore */ }
}
