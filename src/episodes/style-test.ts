// STYLE TEST — demonstrates every mechanic. Not news: cards and narration are labelled as tests.
import type {Episode} from '../lib/types';
import {wordsFromLines} from '../lib/words';

const BERLIN: [number, number] = [13.38, 52.52];
const KYIV: [number, number] = [30.52, 50.45];
const JERUSALEM: [number, number] = [35.205, 31.776];

export const styleTest: Episode = {
  title: 'DeSanta News — style test',
  date: '11 DEC 2026',
  duration: 15.5,
  reviewCut: true,
  openerEnd: 2.3,
  openerPins: [BERLIN, KYIV, JERUSALEM],
  outroStart: 12.4,
  words: wordsFromLines([
    [0.0, 2.2, 'This is a *DeSanta* News style test.'],
    [2.45, 4.0, '*Germany* and *Ukraine* fill with their flags,'],
    [4.05, 5.7, 'a pin marks *Berlin* and a line reaches *Kyiv,*'],
    [5.75, 7.3, 'while the opposing side turns *red.*'],
    [7.75, 9.6, 'Then the camera flies to *Jerusalem,*'],
    [9.7, 12.0, 'and the archive photo slides in below.'],
    [12.5, 14.8, 'Follow *DeSanta* News for the daily briefing.'],
  ]),
  camera: [
    // Opener starts already close on Europe (globe fills the frame), then dives in.
    {t: 0, lon: 14, lat: 44, span: 72, globe: 1},
    {t: 1.7, lon: 21, lat: 49.5, span: 55, globe: 1},
    {t: 2.5, lon: 23, lat: 51.5, span: 40, globe: 0},
    {t: 7.5, lon: 24, lat: 51.8, span: 37, globe: 0},
    {t: 8.3, lon: 35.0, lat: 30.8, span: 14, globe: 0},
    {t: 12.3, lon: 35.0, lat: 30.9, span: 12.5, globe: 0},
    {t: 13.4, lon: 30, lat: 36, span: 80, globe: 1},
    {t: 15.5, lon: 22, lat: 38, span: 85, globe: 1},
  ],
  markers: [
    {type: 'flagCountry', iso: 'DE', at: 2.55, until: 7.9},
    {type: 'flagPlaque', iso: 'DE', pos: [10.2, 50.6], label: 'Germany', at: 2.6, until: 7.9},
    {type: 'flagCountry', iso: 'UA', at: 3.3, until: 7.9},
    {type: 'flagPlaque', iso: 'UA', pos: [32.0, 48.6], label: 'Ukraine', at: 3.35, until: 7.9},
    {type: 'pin', pos: BERLIN, title: 'Test pin', city: 'Berlin', at: 4.4, until: 7.9},
    {type: 'arc', from: BERLIN, to: KYIV, at: 5.0, dur: 0.9, color: 'white', until: 7.9},
    {type: 'pulse', pos: KYIV, at: 5.9, until: 7.9},
    {type: 'redCountry', iso: 'RU', at: 6.6, until: 7.9},
    {type: 'flagPlaque', iso: 'RU', pos: [37.6, 55.75], label: 'Russia', at: 6.65, until: 7.9},
    {type: 'flash', at: 6.7},
    {type: 'flagCountry', iso: 'IL', at: 8.9, until: 12.5},
    {type: 'pin', pos: JERUSALEM, title: 'The Knesset', city: 'Jerusalem', side: 'left', at: 9.0, until: 12.5},
    {type: 'pulse', pos: JERUSALEM, color: 'red', at: 9.0, until: 12.5},
  ],
  stories: [
    {
      id: 'test-1',
      start: 2.3,
      end: 7.7,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: '11 DEC 2026',
        variant: 'dark',
        text: 'Style test: the published headline appears here and the highlighter follows the voice',
        highlight: {start: 2.8, end: 5.2, chars: 58},
      },
      reaction: {
        outlet: 'Second Source (Test)',
        date: '11 DEC 2026',
        text: 'Reaction card: the other side’s published response stacks under the first card',
        highlight: {start: 5.8, end: 7.0, chars: 30},
        at: 5.6,
      },
    },
    {
      id: 'test-2',
      start: 7.8,
      end: 12.4,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: '11 DEC 2026',
        text: 'Style test: an archive photo with its provenance tag sits in the media card',
        highlight: {start: 8.6, end: 10.6},
      },
      media: [{kind: 'image', src: 'knesset-exterior.jpg', label: 'The Knesset, Jerusalem', tag: 'Archive', from: 8.15, to: 12.4}],
    },
  ],
};
