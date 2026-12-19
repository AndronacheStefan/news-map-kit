// STYLE DEMO, "World War III" special format. Not news: every card, name and number is a labelled test.
import type {Episode} from '../lib/types';
import {wordsFromLines} from '../lib/words';

const FORT_MEADE: [number, number] = [-76.77, 39.11];
const PARIS: [number, number] = [2.35, 48.86];
const JERUSALEM: [number, number] = [35.21, 31.77];
const TEHRAN: [number, number] = [51.39, 35.69];
const HORMUZ: [number, number] = [56.3, 26.6];
const D = '11 DEC 2026';

export const ww3Demo: Episode = {
  title: 'DeSanta News: World War III style demo',
  date: D,
  duration: 40.5,
  reviewCut: true,
  hideOpenerTitle: true,
  openerEnd: 3.0,
  openerPins: [],
  outroStart: 37.5,
  words: wordsFromLines([
    [0.25, 2.9, '*World War Three* may have just *started.*'],
    [3.3, 5.4, 'In *Washington,* a pin marks the *agency,*'],
    [5.5, 6.9, 'then its tag flips to *network down.*'],
    [7.0, 9.2, 'The *denial* lands below and *dims.*'],
    [9.8, 11.6, 'In *France,* red dots *spread*'],
    [11.7, 13.6, 'from *Paris* to every corner,'],
    [13.7, 15.8, 'as the *thermometer* climbs past *fifty.*'],
    [16.4, 19.6, 'The counter races from *two* to *thirty-three.*'],
    [20.4, 22.0, 'A *leader’s* portrait turns *grey*'],
    [22.1, 23.4, 'the moment he is *out,*'],
    [23.5, 25.2, 'and his *rival* appears.'],
    [25.8, 27.2, 'In *Iran,* the fuel gauge *drops,*'],
    [27.3, 28.6, 'the backers line up,'],
    [28.7, 30.2, 'and the screen floods *red.*'],
    [30.6, 32.1, 'And if you’re *wondering why…*'],
    [32.5, 34.2, 'the number to remember is *ninety days.*'],
    [34.6, 37.2, 'Three stories, one *pattern.*'],
    [37.9, 40.2, 'Follow *DeSanta* News for the daily briefing.'],
  ]),
  camera: [
    {t: 0, lon: -58, lat: 36, span: 78, globe: 1},
    {t: 2.6, lon: -68, lat: 37, span: 60, globe: 1},
    {t: 3.3, lon: -79, lat: 38.5, span: 22, globe: 0},
    {t: 9.3, lon: -78.5, lat: 38.6, span: 19, globe: 0},
    {t: 10.1, lon: 2.6, lat: 46.9, span: 27, globe: 0},
    {t: 15.9, lon: 2.6, lat: 46.9, span: 24.5, globe: 0},
    {t: 16.9, lon: 10, lat: 30, span: 85, globe: 1},
    {t: 20.0, lon: 18, lat: 31, span: 80, globe: 1},
    {t: 20.8, lon: 35.5, lat: 31.5, span: 10, globe: 0},
    {t: 25.3, lon: 35.5, lat: 31.5, span: 9, globe: 0},
    {t: 26.1, lon: 54, lat: 32, span: 30, globe: 0},
    {t: 30.3, lon: 54, lat: 32, span: 28, globe: 0},
    {t: 37.0, lon: 52, lat: 32, span: 36, globe: 0},
    {t: 38.4, lon: 30, lat: 30, span: 85, globe: 1},
    {t: 40.5, lon: 24, lat: 32, span: 90, globe: 1},
  ],
  overlays: [
    {
      type: 'hookTitle',
      at: 0,
      until: 3.1,
      line1: 'WORLD WAR',
      block: 'III',
      sub: 'MAY HAVE JUST STARTED',
      note: 'STYLE TEST · NOT NEWS',
      faces: [
        {name: 'United States', iso: 'US'},
        {name: 'Russia', iso: 'RU'},
        {name: 'China', iso: 'CN'},
      ],
    },
    {type: 'stat', at: 16.5, until: 20.0, from: 2, to: 33, label: 'Countries (test)', sub: 'Style test · counter', dur: 1.8},
    {type: 'interstitial', at: 30.5, until: 32.4, lines: ['AND IF YOU’RE', 'WONDERING WHY']},
    {type: 'banner', at: 32.5, until: 34.5, text: '90 DAYS', sub: 'Style test · number banner'},
    {
      type: 'recap',
      at: 34.5,
      until: 37.5,
      cards: [
        {outlet: 'DeSanta Test Desk', date: D, text: 'Recap card one: the pin tag that flipped to network down'},
        {outlet: 'Test Ministry', date: D, variant: 'statement', text: 'Recap card two: the official statement in quotation marks'},
        {outlet: 'DeSanta Test Desk', date: D, variant: 'dark', text: 'Recap card three: the portrait that turned grey'},
      ],
    },
  ],
  markers: [
    // A · Washington
    {type: 'pin', pos: FORT_MEADE, title: 'NSA HQ (TEST)', city: 'Fort Meade', at: 3.6, until: 9.6, update: {at: 5.9, title: 'NETWORK DOWN'}},
    {type: 'pulse', pos: FORT_MEADE, color: 'red', at: 5.9, until: 9.6},
    {type: 'iconRow', pos: [-84.5, 41.2], icons: ['bolt', 'water', 'train'], step: 0.25, at: 4.6, until: 9.6},
    // B · France
    {type: 'flagCountry', iso: 'FR', at: 10.0, until: 16.1},
    {type: 'dots', iso: 'FR', origin: PARIS, count: 170, dur: 2.6, at: 10.9, until: 16.1},
    {type: 'meter', kind: 'thermo', pos: [12.6, 46.4], label: 'Freezer (test)', from: -18, to: 50, min: -25, max: 60, unit: '°C', at: 13.4, dur: 2, until: 16.1},
    // C · Israel
    {type: 'flagCountry', iso: 'IL', at: 20.6, until: 25.5},
    {type: 'pulse', pos: JERUSALEM, color: 'red', at: 21.0, until: 25.5},
    {type: 'portrait', pos: [33.3, 31.0], person: {name: 'Leader A', role: 'Test portrait'}, greyAt: 22.6, stamp: 'OUSTED', at: 20.9, until: 25.5},
    {type: 'portrait', pos: [37.9, 31.0], person: {name: 'Leader B', role: 'Test portrait'}, at: 23.8, until: 25.5},
    // D · Iran
    {type: 'redCountry', iso: 'IR', at: 25.9, until: 30.6},
    {type: 'meter', kind: 'gauge', pos: [46, 35.5], label: 'Fuel (test)', from: 80, to: 12, min: 0, max: 100, unit: '%', at: 26.3, dur: 1.5, until: 30.6},
    {type: 'arc', from: TEHRAN, to: HORMUZ, color: 'red', dashed: true, icon: 'missile', at: 26.6, dur: 1.0, until: 30.6},
    {type: 'flagRow', pos: [61, 31], isos: ['RU', 'CN', 'KP'], label: 'Backers (test)', step: 0.2, at: 27.3, until: 30.6},
    {type: 'wash', at: 28.8, until: 30.5},
  ],
  stories: [
    {
      id: 'a-washington',
      start: 3.2,
      end: 9.45,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        text: 'Style test: the pin tag flips on the spoken word, then icons light up one by one',
        highlight: {start: 3.8, end: 6.6},
      },
      reaction: {
        outlet: 'Other Side (Test)',
        date: D,
        counter: true,
        text: 'Style test: the denial card arrives, then dims and loses its colour',
        at: 7.0,
      },
    },
    {
      id: 'b-france',
      start: 9.6,
      end: 16.05,
      headline: {
        outlet: 'Test Ministry',
        date: D,
        variant: 'statement',
        text: 'Style test: an official statement sits in quotation marks, in italic, with its own footer',
        highlight: {start: 10.2, end: 13.0},
      },
    },
    {
      id: 'c-israel',
      start: 20.2,
      end: 25.45,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        variant: 'dark',
        text: 'Style test: portraits live on the map and change state with the story',
        highlight: {start: 20.6, end: 23.0},
      },
      media: [{kind: 'image', src: 'knesset-exterior.jpg', label: 'The Knesset, Jerusalem', tag: 'Archive', from: 21.2, to: 25.45}],
    },
    {
      id: 'd-iran',
      start: 25.6,
      end: 30.45,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        text: 'Style test: a gauge, a row of flags and a red wash for the biggest escalation',
        highlight: {start: 26.0, end: 28.6},
      },
    },
  ],
};
