// DeSanta News · 12 Dec 2026 · episode 2, voiced by ElevenLabs "Jay - Handsome TV News Host" (take A).
// Timing comes from the word timestamps of public/voice/2026-12-12/take-a.mp3 (faster-whisper, cleaned).
// Every headline is verbatim from the page listed in docs/2026-12-12-sources.md.
import {fitBox, fitCountries, pointsBox, pushIn} from '../lib/geo';
import type {Episode, LonLat, MediaItem} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from './2026-12-12.words.json';

const D = '12 DEC 2026';
const P = (n: string) => `media/photos/${n}.jpg`;
const CUT = (n: string) => `media/photos/${n}.png`;
const CLIP = (n: string) => `media/clips/${n}.mp4`;

const KYIV: LonLat = [30.52, 50.45];
const ZAP: LonLat = [35.14, 47.84];
const OCC_SOUTH: LonLat = [36.9, 47.05];
const MOSCOW: LonLat = [37.62, 55.75];
const RIYADH: LonLat = [46.68, 24.71];
const SANAA: LonLat = [44.21, 15.35];
const HORMUZ: LonLat = [56.4, 26.5];
const TEHRAN: LonLat = [51.39, 35.69];
const IR_CITIES: LonLat[] = [[51.39, 35.69], [59.6, 36.3], [51.67, 32.65], [52.53, 29.59], [46.29, 38.08], [48.68, 31.32]];
const WASHINGTON: LonLat = [-77.04, 38.9];
const NYC: LonLat = [-74.01, 40.71];
const MIAMI: LonLat = [-80.19, 25.76];
const PARIS: LonLat = [2.35, 48.86];
const DONETSK: LonLat = [37.8, 48.0];
const BARIC: LonLat = [20.32, 44.65];

const kyivCam = {t: 15.0, lon: 31.6, lat: 49.4, span: 13};
const zapCam = {t: 28.4, lon: 35.6, lat: 47.3, span: 7.5};
const gulfCam = fitBox(pointsBox([SANAA, RIYADH, [39.2, 21.5], [50.5, 27.5]]), 39.4, {pad: 0.1});
const hormuzCam = {t: 52.8, lon: 56.1, lat: 26.0, span: 6.5};
const irCam = fitCountries(['IR'], 58.9);
const ceaseCam = fitBox(pointsBox([WASHINGTON, MOSCOW, KYIV, [-95, 30]]), 65.2, {pad: 0.06});
const donCam = {t: 71.2, lon: 33.6, lat: 49.3, span: 15};
const g20Cam = {t: 83.6, lon: -62, lat: 36, span: 50};
const serbCam = {t: 94.5, lon: 20.6, lat: 44.7, span: 7};
const usCam = fitCountries(['US'], 106.4);
const dcCam = fitBox(pointsBox([[-81, 37.0], [-73.0, 41.4]]), 116.2, {pad: 0.2});
const ilCam = {t: 124.5, lon: 35.2, lat: 31.6, span: 8};

const KEYS = [
  'war', 'three', 'start', 'general', 'kyiv', 'saudi', 'evacuate', 'ceasefire', 'car', 'explodes', 'four', 'sirchenko', 'russia',
  'buses', '27', 'dead', 'insane', 'houthis', "riyadh's", 'towers', 'ballistic', 'missiles', 'hormuz', 'supertanker', 'mine', 'iran',
  'second', 'ceasefires', 'christmas', 'inevitable', 'donetsk', 'largest', '3404', 'twist', 'g20', 'miami', 'lavrov', 'macron',
  'serbia', 'explosives', 'firefighter', 'hundreds', 'dow', '1400', 'bubble', 'fed', 'midnight', 'senate', '19', 'israel', 'netanyahu',
  'eisenkot', 'better', 'comments',
];

const clip = (name: string, label: string, tag: string, from: number, to: number): MediaItem => ({kind: 'video', src: CLIP(name), label, tag, from, to, muted: true});
const person = (n: string, name: string, role: string, from: number, to: number, tag = 'File'): MediaItem => ({kind: 'person', src: CUT(n), name, role, label: '', tag, from, to});

const FACES = [
  {name: 'Putin', iso: 'RU', src: CUT('putin')},
  {name: 'Trump', iso: 'US', src: CUT('trump')},
  {name: 'Zelensky', iso: 'UA', src: CUT('zelensky')},
];

export const ep20261212: Episode = {
  title: 'DeSanta News · 12 Dec 2026',
  date: D,
  duration: 146.5,
  audio: 'voice/2026-12-12/take-a.mp3',
  hideOpenerTitle: true,
  openerEnd: 2.0,
  openerPins: [],
  outroStart: 143.0,
  words: wordsFromTranscript(transcript, KEYS),
  camera: [
    // hook
    {t: 0, lon: 30, lat: 42, span: 100},
    // title leaves on "start?", then straight to Ukraine for "A Ukrainian general… Kyiv"
    {t: 1.6, lon: 30, lat: 43, span: 92},
    {t: 2.9, lon: 32.5, lat: 49.2, span: 16},
    pushIn({t: 2.9, lon: 32.5, lat: 49.2, span: 16}, 5.3, 0.85),
    {t: 6.6, lon: 45.5, lat: 23.5, span: 26},
    {t: 8.3, lon: 45.5, lat: 23.8, span: 24},
    {t: 9.6, lon: -20, lat: 48, span: 100},
    {t: 11.4, lon: -18, lat: 48, span: 96},
    {t: 13.0, lon: 28, lat: 46, span: 60},
    // 1 · Kyiv / 2 · Zaporizhzhia
    kyivCam,
    {t: 16.2, lon: 33.0, lat: 49.6, span: 12},
    pushIn({t: 16.2, lon: 33.0, lat: 49.6, span: 12}, 23.6, 0.9),
    {t: 25.0, lon: 33.5, lat: 52.0, span: 16},
    pushIn({t: 25.0, lon: 33.5, lat: 52.0, span: 16}, 27.2, 0.95),
    zapCam,
    pushIn(zapCam, 37.9, 0.88),
    // 3 · Gulf
    gulfCam,
    pushIn(gulfCam, 51.8, 0.88),
    hormuzCam,
    pushIn(hormuzCam, 58.2, 0.85),
    irCam,
    pushIn(irCam, 63.9, 0.9),
    // 4 · ceasefire
    ceaseCam,
    pushIn(ceaseCam, 70.0, 0.92),
    donCam,
    pushIn(donCam, 81.8, 0.86),
    // 5 · G20
    g20Cam,
    pushIn(g20Cam, 93.4, 0.92),
    // 6 · Serbia
    serbCam,
    pushIn(serbCam, 104.9, 0.8),
    // 7 · Wall Street / 8 · shutdown
    usCam,
    pushIn(usCam, 115.0, 0.9),
    dcCam,
    pushIn(dcCam, 123.3, 0.85),
    // 9 · Israel
    ilCam,
    pushIn(ilCam, 134.0, 0.85),
    // close
    {t: 136.2, lon: 25, lat: 38, span: 88},
    {t: 146.5, lon: 5, lat: 38, span: 96},
  ],
  overlays: [
    {type: 'hookTitle', at: 0, until: 2.25, line1: 'WORLD WAR', block: 'III?', sub: 'DID IT JUST START?', note: 'DESANTA NEWS · 12 DEC 2026', faceOff: true, faces: [{name: 'Trump', iso: 'US', src: CUT('trump')}, {name: 'Putin', iso: 'RU', src: CUT('putin')}]},
    {
      type: 'recap',
      at: 134.3,
      until: 139.4,
      cards: [
        {outlet: 'Al Jazeera', date: '11 DEC 2026', variant: 'dark', text: 'Car bomb kills 4 in Kyiv as Russian strikes leave dozens dead in Ukraine'},
        {outlet: 'The Defense Post', date: D, text: 'Houthis Tell Riyadh Financial District, Jeddah Port to Evacuate'},
        {outlet: 'The Kyiv Independent', date: '11 DEC 2026', text: 'Putin agrees to ‘Holiday Ceasefire’ over New Year, Orthodox Christmas, Trump says, despite Russia’s repeated truce violations'},
      ],
    },
    {type: 'hookTitle', at: 139.4, until: 143.0, line1: 'WORLD WAR', block: 'III?', sub: 'TELL ME IN THE COMMENTS', faces: FACES},
  ],
  markers: [
    // HOOK · Ukrainian general blown up in Kyiv
    {type: 'flagCountry', iso: 'UA', at: 2.3, until: 5.6},
    {type: 'redCountry', iso: 'RU', at: 2.5, until: 5.6},
    {type: 'flash', at: 3.5},
    {type: 'pin', pos: KYIV, title: 'General killed', city: 'Kyiv', side: 'right', at: 4.95, until: 5.6},
    {type: 'pulse', pos: KYIV, color: 'red', at: 5.0, until: 5.6},
    // HOOK · Saudi capital told to evacuate
    {type: 'flagCountry', iso: 'SA', at: 5.7, until: 8.5},
    {type: 'tintCountry', iso: 'YE', color: 'red', at: 5.7, until: 8.5},
    {type: 'strike', weapon: 'missile', from: SANAA, to: [RIYADH], at: 5.9, dur: 1.1, until: 8.5},
    {type: 'pin', pos: RIYADH, title: 'Evacuate', city: 'Riyadh', side: 'right', at: 7.3, until: 8.5},
    // HOOK · Trump says Putin agreed
    {type: 'flagCountry', iso: 'US', at: 8.6, until: 11.5},
    {type: 'flagCountry', iso: 'RU', at: 9.2, until: 11.5},
    {type: 'arc', from: WASHINGTON, to: MOSCOW, color: 'white', at: 9.3, dur: 1.0, until: 11.5},
    {type: 'portrait', pos: [-52, 46], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 8.7, until: 11.5},
    {type: 'portrait', pos: [22, 58], person: {name: 'Vladimir Putin', role: 'Russian President', src: P('putin')}, at: 9.2, until: 11.5},
    {type: 'flash', at: 11.5},

    // 1 · KYIV CAR BOMB
    {type: 'flagCountry', iso: 'UA', at: 13.7, until: 38.1},
    {type: 'redCountry', iso: 'RU', at: 13.8, until: 38.1},
    {type: 'flash', at: 15.9},
    {type: 'pin', pos: KYIV, title: 'Car bomb', city: 'Central Kyiv', side: 'right', at: 15.7, until: 27.1, update: {at: 16.9, title: '4 KILLED · INCL. A GENERAL'}},
    {type: 'pulse', pos: KYIV, color: 'red', at: 15.95, until: 27.1},
    {type: 'arc', from: MOSCOW, to: KYIV, color: 'red', dashed: true, at: 24.6, dur: 0.9, until: 27.1},
    {type: 'flagPlaque', iso: 'RU', pos: [37.0, 54.2], label: 'Suspect: ties to Russia', at: 25.0, until: 27.1},
    {type: 'portrait', pos: [28.6, 52.6], person: {name: 'Volodymyr Zelensky', role: 'Ukrainian President', src: P('zelensky')}, at: 22.9, until: 27.1},

    // 2 · ZAPORIZHZHIA BUSES
    {type: 'strike', weapon: 'drone', from: OCC_SOUTH, to: [ZAP, [35.3, 47.95]], at: 28.5, dur: 1.0, stagger: 0.3, until: 38.1},
    {type: 'pin', pos: ZAP, title: 'Two buses hit', city: 'Zaporizhzhia', side: 'left', at: 29.7, until: 38.1, update: {at: 32.86, title: 'AT LEAST 27 DEAD'}},
    {type: 'pulse', pos: ZAP, color: 'red', at: 29.8, until: 38.1},
    {type: 'wash', at: 34.2, until: 37.4},
    {type: 'portrait', pos: [37.4, 48.7], person: {name: 'Volodymyr Zelensky', role: '“Absolutely insane”', src: P('zelensky')}, at: 35.1, until: 38.1},

    // 3 · GULF
    {type: 'flagCountry', iso: 'SA', at: 38.7, until: 52.0},
    {type: 'tintCountry', iso: 'YE', color: 'red', at: 40.5, until: 52.0},
    {type: 'pin', pos: RIYADH, title: 'Evacuate', city: 'Riyadh financial district', side: 'left', at: 41.9, until: 52.0, update: {at: 48.8, title: '2 BALLISTIC MISSILES DOWN'}},
    {type: 'icon', pos: [49.5, 22.4], icon: 'alert', at: 44.7, until: 52.0},
    {type: 'strike', weapon: 'missile', from: SANAA, to: [RIYADH, [46.9, 24.4]], label: 'Houthis', at: 48.6, dur: 1.2, stagger: 0.3, until: 52.0},
    {type: 'pulse', pos: RIYADH, color: 'red', at: 49.9, until: 52.0},
    {type: 'move', vehicle: 'ship', path: [[54.6, 25.7], [55.6, 26.25], [56.3, 26.55]], trail: 'dashed', at: 52.4, dur: 2.6, until: 58.4},
    {type: 'flash', at: 56.1},
    {type: 'pulse', pos: [56.3, 26.55], color: 'red', at: 56.1, until: 58.4},
    {type: 'icon', pos: [57.6, 25.2], icon: 'ship', at: 56.2, until: 58.4},
    {type: 'flagCountry', iso: 'IR', at: 58.6, until: 64.1},
    {type: 'icon', pos: [55.5, 33.5], icon: 'bolt', at: 59.4, until: 64.1},
    ...IR_CITIES.map((c, i) => ({type: 'pulse' as const, pos: c, color: 'red' as const, at: 60.3 + i * 0.08, until: 64.1})),
    {type: 'pin', pos: TEHRAN, title: 'Country shut down', city: 'Second time this week', side: 'left', at: 61.2, until: 64.1},

    // 4 · CEASEFIRE + PRISONER SWAP
    {type: 'flagCountry', iso: 'US', at: 65.1, until: 82.1},
    {type: 'flagCountry', iso: 'RU', at: 65.5, until: 82.1},
    {type: 'arc', from: WASHINGTON, to: MOSCOW, color: 'white', at: 65.3, dur: 1.1, until: 70.2},
    {type: 'badge', pos: [-22, 52], text: 'Holiday ceasefire', at: 66.5, until: 70.2},
    {type: 'portrait', pos: [-92, 46], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 65.2, until: 70.2},
    {type: 'portrait', pos: [48, 60], person: {name: 'Vladimir Putin', role: 'Russian President', src: P('putin')}, at: 65.5, until: 70.2},
    {type: 'flagCountry', iso: 'UA', at: 70.2, until: 82.1},
    {type: 'portrait', pos: [40.6, 52.6], person: {name: 'Vladimir Putin', role: 'Russian President', src: P('putin')}, at: 70.3, until: 75.6},
    {type: 'advance', path: [[40.0, 48.2], [38.9, 48.1], DONETSK, [37.0, 48.3]], units: 'tank', at: 72.9, dur: 1.8, until: 75.6},
    {type: 'pin', pos: [37.4, 47.6], title: '“Inevitable”', city: 'Putin: all of Donetsk', side: 'left', at: 72.9, until: 75.6},
    {type: 'portrait', pos: [40.6, 52.6], person: {name: 'Donald Trump', role: 'Announced the swap', src: P('trump')}, at: 75.8, until: 82.1},
    {type: 'arc', from: [36.6, 51.0], to: [32.5, 50.8], color: 'white', dashed: true, at: 77.3, dur: 1.0, until: 82.1},
    {type: 'arc', from: [32.5, 50.6], to: [36.6, 50.8], color: 'white', dashed: true, at: 77.5, dur: 1.0, until: 82.1},
    {type: 'iconRow', pos: [34.6, 52.0], icons: ['people', 'people'], step: 0.25, at: 77.8, until: 82.1},
    {type: 'pin', pos: KYIV, title: 'Largest prisoner swap', city: 'Kyiv', side: 'left', at: 77.3, until: 82.1, update: {at: 79.1, title: '3,404 GOING HOME'}},

    // 5 · G20 MIAMI
    {type: 'flagCountry', iso: 'US', at: 83.2, until: 93.7},
    {type: 'portrait', pos: [-78, 45], person: {name: 'Donald Trump', role: 'Host', src: P('trump')}, at: 83.2, until: 93.7},
    {type: 'pin', pos: MIAMI, title: 'G20 summit', city: 'Miami · 14–15 Dec', side: 'right', at: 85.0, until: 93.7},
    {type: 'portrait', pos: [-48, 44], person: {name: 'Vladimir Putin', role: 'Invited', src: P('putin')}, at: 84.4, until: 93.7, greyAt: 87.7, stamp: 'DECLINED'},
    {type: 'portrait', pos: [-62, 44], person: {name: 'Volodymyr Zelensky', role: 'Ukraine', src: P('zelensky')}, at: 86.5, until: 93.7, greyAt: 86.6, stamp: 'NOT INVITED'},
    {type: 'arc', from: MOSCOW, to: MIAMI, color: 'red', dashed: true, icon: 'plane', at: 88.9, dur: 1.4, until: 93.7},

    // 6 · SERBIA
    {type: 'flagCountry', iso: 'RS', at: 94.0, until: 105.2},
    {type: 'flash', at: 95.1},
    {type: 'pin', pos: BARIC, title: 'Explosives factory', city: 'Barič, near Belgrade', side: 'right', at: 96.3, until: 105.2, update: {at: 102.0, title: '~700 INJURED'}},
    {type: 'pulse', pos: BARIC, color: 'red', at: 95.2, until: 105.2},
    {type: 'icon', pos: [21.9, 43.9], icon: 'alert', at: 103.5, until: 105.2},

    // 7 · WALL STREET
    {type: 'tintCountry', iso: 'US', color: 'red', at: 107.5, until: 115.0},
    {type: 'pin', pos: NYC, title: 'Wall Street', city: 'New York', side: 'left', at: 107.5, until: 115.0, update: {at: 108.6, title: 'DOW −1,587 POINTS'}},
    {type: 'icon', pos: [-100, 40], icon: 'bank', at: 111.9, until: 115.0},
    {type: 'icon', pos: [-88, 33], icon: 'alert', at: 113.7, until: 115.0},

    // 8 · SHUTDOWN AVERTED
    {type: 'clock', pos: [-75.6, 37.7], label: 'DEADLINE: MIDNIGHT', at: 115.7, until: 120.8},
    {type: 'pin', pos: WASHINGTON, title: 'US Senate', city: 'Washington', side: 'left', at: 117.7, until: 123.5, update: {at: 118.0, title: 'BILL PASSED'}},
    {type: 'badge', pos: [-76.6, 40.5], text: 'Open until March 19', at: 121.5, until: 123.5},

    // 9 · ISRAEL
    {type: 'flagCountry', iso: 'IL', at: 124.0, until: 134.2},
    {type: 'portrait', pos: [33.4, 31.2], person: {name: 'Benjamin Netanyahu', role: 'Former PM', src: P('netanyahu')}, at: 124.8, until: 134.2, greyAt: 125.8, stamp: 'OUT'},
    {type: 'portrait', pos: [37.1, 31.2], person: {name: 'Gadi Eisenkot', role: 'Prime Minister', src: P('eisenkot')}, at: 127.9, until: 134.2},
    {type: 'badge', pos: [35.2, 29.3], text: 'Israel’s 15th prime minister', at: 129.6, until: 134.2},
    {type: 'portrait', pos: [35.2, 34.6], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 130.8, until: 134.2},
  ],
  stories: [
    {
      id: 'kyiv',
      start: 13.6,
      end: 27.1,
      headline: {outlet: 'Al Jazeera', date: '11 DEC 2026', variant: 'dark', text: 'Car bomb kills 4 in Kyiv as Russian strikes leave dozens dead in Ukraine', highlight: {start: 15.6, end: 19.2}},
      media: [clip('e2kyivfire', 'Car bomb site, central Kyiv', 'Baku TV', 13.9, 20.4), clip('e2kyivwreck', 'Wreckage and police at the scene', 'CBS News', 20.4, 27.1)],
    },
    {
      id: 'zaporizhzhia',
      start: 27.3,
      end: 38.1,
      headline: {outlet: 'The Kyiv Independent', date: '11 DEC 2026', text: '‘Absolutely insane’ — Russian strikes on Zaporizhzhia buses kill at least 27, injure 50', highlight: {start: 28.5, end: 34.3}},
      media: [clip('e2zapbridge', 'Bus hit on a Zaporizhzhia bridge', 'CBS News', 27.6, 32.6), clip('e2zapminibus', 'Minibus hit by a Russian strike', 'Novyny.LIVE', 32.6, 38.1)],
    },
    {
      id: 'houthis',
      start: 38.3,
      end: 52.0,
      headline: {outlet: 'The Defense Post', date: D, variant: 'dark', text: 'Houthis Tell Riyadh Financial District, Jeddah Port to Evacuate', highlight: {start: 40.4, end: 44.2}},
      media: [clip('e2kingdom', 'Kingdom Tower, Riyadh, after a Houthi strike', 'FILE · 9 DEC', 38.6, 52.0)],
    },
    {
      id: 'iran',
      start: 52.1,
      end: 64.1,
      headline: {outlet: 'CBS News', date: '11 DEC 2026', text: 'Iran orders second nationwide shutdown in a week as Houthis threaten Saudi financial district', highlight: {start: 58.6, end: 62.4}},
      media: [clip('e2hormuz', 'Tankers on fire after hitting mines in Hormuz', 'FILE · CENTCOM, NOV', 52.4, 64.1)],
    },
    {
      id: 'ceasefire',
      start: 64.3,
      end: 82.1,
      headline: {
        outlet: 'The Kyiv Independent',
        date: '11 DEC 2026',
        variant: 'dark',
        text: 'Putin agrees to ‘Holiday Ceasefire’ over New Year, Orthodox Christmas, Trump says, despite Russia’s repeated truce violations',
        highlight: {start: 65.2, end: 69.8},
      },
      media: [
        clip('e2putinhall', 'Putin’s year-end news conference', 'NBC News', 64.6, 68.4),
        clip('e2putin', 'Putin at his annual news conference', 'NBC News', 68.4, 75.9),
        clip('e2pows', 'Freed Ukrainian prisoners come home', 'FILE · DEC 2024', 75.9, 82.1),
      ],
    },
    {
      id: 'g20',
      start: 82.3,
      end: 93.7,
      headline: {outlet: 'The Kyiv Independent', date: D, text: 'Macron calls for Zelensky invite to G20 summit in Miami', highlight: {start: 90.4, end: 93.0}},
      media: [
        person('lavrov', 'Sergey Lavrov', 'Russia’s foreign minister', 87.6, 90.4, 'Wikimedia Commons'),
        person('macron', 'Emmanuel Macron', 'President of France', 90.4, 93.7, 'Wikimedia Commons'),
      ],
    },
    {
      id: 'serbia',
      start: 93.85,
      end: 105.2,
      headline: {outlet: 'CBS News', date: D, variant: 'dark', text: 'Several killed, 700 injured in Serbian explosives factory blast', highlight: {start: 95.0, end: 102.6}},
      media: [
        clip('e2serbfire', 'Fires after the blasts in Barič', 'No Comment · Euronews', 94.1, 98.3),
        clip('e2serbdrone', 'Drone view of the blast zone', 'Guardian News', 98.3, 102.0),
        clip('e2serbhomes', 'Homes and cars wrecked by the blast', 'No Comment · Euronews', 102.0, 105.2),
      ],
    },
    {
      id: 'dow',
      start: 105.4,
      end: 115.0,
      headline: {outlet: 'Fox Business', date: '10 DEC 2026', text: 'Dow plunges over 1,500 points as investors reassess AI spending, Fed rate outlook', highlight: {start: 107.4, end: 114.2}},
    },
    {
      id: 'shutdown',
      start: 115.3,
      end: 123.5,
      headline: {outlet: 'Al Jazeera', date: D, variant: 'dark', text: 'US Senate passes bill to avert government shutdown, sending it to Trump', highlight: {start: 117.6, end: 121.6}},
      media: [clip('e2senate', 'US Senate floor', 'The Hill', 115.6, 121.5), clip('e2capitol', 'US Capitol', 'The Hill', 121.5, 123.5)],
    },
    {
      id: 'israel',
      start: 123.7,
      end: 134.2,
      headline: {outlet: 'Ynet', date: '10 DEC 2026', text: 'Gadi Eisenkot becomes Israel’s 15th prime minister in 58-50 Knesset vote', highlight: {start: 127.3, end: 129.9}},
      reaction: {outlet: 'CBS News', date: '11 DEC 2026', variant: 'dark', text: 'Trump predicts Israeli foreign relations to improve under Eisenkot', at: 130.8},
      media: [clip('e2cabinet', 'Eisenkot’s first cabinet meeting', 'CNBC-TV18', 124.0, 130.8)],
    },
  ],
};
