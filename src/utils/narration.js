import { say, ask, cheer, emphasize, think, celebrate, instruct } from './audio';
import { WONDER, STORY_PANELS } from '../data/storyContent';
import { STATIONS } from '../data/stationContent';
import { speakify } from './speakify';

export const wonderNarration = () => [
  think(WONDER[0]),
  ask(WONDER[1]),
  cheer(WONDER[2]),
];

export const getStoryNarration = (i) => {
  const panel = STORY_PANELS[i];
  if (!panel) return [];
  const styles = [
    say,        // panel 1
    say,        // panel 2
    emphasize,  // panel 3
    say,        // panel 4
    say,        // panel 5
    emphasize,  // panel 6
  ];
  const styleFn = styles[i] || say;
  return [styleFn(panel.text)];
};

export const stationLearnNarration = (idxOrNum) => {
  let station = STATIONS[idxOrNum];
  if (!station && typeof idxOrNum === 'number') {
    station = STATIONS[idxOrNum - 1];
  }
  if (!station) return [];
  return [instruct(station.learnText)];
};

export const stationInstructionNarration = (idxOrNum) => {
  return stationLearnNarration(idxOrNum);
};

export const correctNarration = () => [
  celebrate('Amazing! You found the rule! You are a true shape architect!'),
];

export const incorrectNarration = () => [
  cheer("Not quite! Let's look at the shape again."),
];

export const reflectNarration = () => [
  think('What an adventure! Can you tell me one rule about polygons that surprised you?'),
];

export const questionNarration = (q) => {
  if (!q) return [];
  const text = q.spokenText || q.questionText || '';
  return text ? [ask(text)] : [];
};

export const explanationNarration = (q) => {
  if (!q) return [];
  const text = q.explanation ? speakify(q.explanation) : '';
  return text ? [say(text)] : [];
};
