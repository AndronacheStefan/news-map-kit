// DeSanta News · 11 Dec 2026 · real edition, voiced by ElevenLabs "Jay - Handsome TV News Host" (take B).
// Timing comes from the word timestamps of public/voice/take-b.mp3 (faster-whisper, cleaned).
// Every headline is verbatim from the page in docs/2026-12-11-sources.md.
import {fitBox, fitCountries, pointsBox, pushIn} from '../lib/geo';
import type {Episode, LonLat, MediaItem} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from './2026-12-11.words.json';

const D = '11 DEC 2026';
const P = (n: string) => `media/photos/${n}.jpg`;
const CUT = (n: string) => `media/photos/${n}.png`;
const CLIP = (n: string) => `media/clips/${n}.mp4`;

// Ukraine
const KYIV: LonLat = [30.52, 50.45];
const ROSTOV: LonLat = [39.7, 47.24];
const BRYANSK: LonLat = [34.37, 53.25];
const CRIMEA: LonLat = [34.0, 45.1];
const BOLKHOV: LonLat = [36.0, 53.44];
const ZAP: LonLat = [35.14, 47.84];
const ORIKHIV: LonLat = [35.79, 47.57];
const CITIES: LonLat[] = [[31.29, 51.5], [36.23, 49.99], [35.05, 48.46], [32.06, 46.97], [30.73, 46.48], [24.03, 49.84], [28.47, 49.23], [33.39, 49.07], [32.26, 48.51], [26.25, 50.62], [27.0, 49.42], [25.59, 49.55]];
// USA / Europe
const WASHINGTON: LonLat = [-77.04, 38.9];
const GERMANY: LonLat = [7.6, 49.44];
// Passports
const LONDON: LonLat = [-0.13, 51.5];
const SYDNEY: LonLat = [151.0, -33.75];
const IR_PROV: LonLat[] = [[45.07, 37.55], [46.29, 38.08], [47.07, 34.31], [48.36, 33.49], [49.58, 37.28]];

const uaCam = fitCountries(['UA'], 19.2, {extra: [ROSTOV, BRYANSK, CRIMEA, BOLKHOV]});
const zapCam = {t: 43.0, lon: 35.4, lat: 47.6, span: 8};
const atlCam = fitBox(pointsBox([WASHINGTON, KYIV, [-98, 30], [32, 56]]), 57.6, {pad: 0.06});
const usCam = fitCountries(['US'], 73.2);
const dcCam = fitBox(pointsBox([[-80.5, 37.2], [-73.5, 41.2]]), 89.6, {pad: 0.2});
const passCam = fitBox(pointsBox([LONDON, [-3, -16], [82, 6]]), 104.4, {pad: 0.05});
const auCam = fitCountries(['AU'], 123.6);
const irCam = fitCountries(['IR'], 131.4);

const KEYS = [
  'world', 'war', 'three', 'started', 'russia', 'missiles', 'drones', 'ukraine', 'hackers', '17', 'trump', 'europe', 'midnight', 'tonight',
  'rostov', 'bryansk', 'crimea', 'kyiv', '12', '34', '130', '23', 'energy', 'back', 'iskander', 'scariest', 'general', 'mile', 'zaporizhzhia',
  '700000', 'storm', 'december', 'exist', 'ally', 'shut', 'troops', 'nato', 'stops', 'stopgap', 'senate', 'deadline', 'ai', 'america',
  'cyberattacks', 'six', 'maryland', 'texas', 'jersey', 'offline', 'dead', 'fbi', '18', 'million', 'raskin', 'patel', 'cover-up', 'nonsense',
  'safe', 'harry', 'meghan', 'gates', 'macron', 'verified', 'britain', "nobody's", 'year', 'australia', 'woolworths', 'breached', 'iran',
  'biting', 'five', 'schools', 'hurting', 'price', 'comments', 'desanta',
];

const clip = (name: string, label: string, tag: string, from: number, to: number): MediaItem => ({kind: 'video', src: CLIP(name), label, tag, from, to, muted: true});
const person = (n: string, name: string, role: string, from: number, to: number, tag = 'File'): MediaItem => ({kind: 'person', src: CUT(n), name, role, label: '', tag, from, to});

export const ep20261211: Episode = {
  title: 'DeSanta News · 11 Dec 2026',
  date: D,
  duration: 151.5,
  audio: 'voice/take-b.mp3',
  hideOpenerTitle: true,
  openerEnd: 2.0,
  openerPins: [],
  outroStart: 148.2,
  words: wordsFromTranscript(transcript, KEYS),
  camera: [
    {t: 0, lon: 20, lat: 40, span: 100},
    {t: 4.3, lon: 28, lat: 46, span: 70},
    {t: 5.6, lon: 33.5, lat: 47.5, span: 22},
    {t: 9.4, lon: 33.5, lat: 47.6, span: 19},
    {t: 10.4, lon: -96, lat: 37, span: 52},
    {t: 13.5, lon: -96, lat: 37.5, span: 48},
    {t: 14.4, lon: -38, lat: 44, span: 95},
    {t: 18.6, lon: -34, lat: 44, span: 92},
    uaCam,
    pushIn(uaCam, 35.2, 0.93),
    pushIn(uaCam, 36.0, 0.93),
    pushIn(uaCam, 41.0, 0.88),
    zapCam,
    pushIn(zapCam, 54.0, 0.85),
    atlCam,
    pushIn(atlCam, 72.4, 0.9),
    usCam,
    pushIn(usCam, 88.6, 0.9),
    dcCam,
    pushIn(dcCam, 101.9, 0.85),
    passCam,
    pushIn(passCam, 123.2, 0.92),
    auCam,
    pushIn(auCam, 131.2, 0.9),
    irCam,
    pushIn(irCam, 141.8, 0.88),
    {t: 143.6, lon: 25, lat: 38, span: 88},
    {t: 151.5, lon: 5, lat: 38, span: 96},
  ],
  overlays: [
    {
      type: 'hookTitle',
      at: 0,
      until: 4.75,
      line1: 'WORLD WAR',
      block: 'III',
      sub: 'MAY HAVE ALREADY STARTED',
      note: 'DESANTA NEWS · 11 DEC 2026',
      faces: [
        {name: 'Putin', iso: 'RU', src: CUT('putin')},
        {name: 'Trump', iso: 'US', src: CUT('trump')},
        {name: 'Zelensky', iso: 'UA', src: CUT('zelensky')},
      ],
    },
    {
      type: 'recap',
      at: 142.1,
      until: 144.7,
      cards: [
        {outlet: 'Ukrinform', date: D, text: 'Air defenses down 34 missiles, 130 drones in Russian overnight attack on Ukraine'},
        {outlet: 'CBS News', date: '10 DEC 2026', variant: 'dark', text: 'Suspected AI cyberattacks hit multiple state unemployment websites'},
        {outlet: 'NBC News', date: '8 DEC 2026', text: 'Trump threatens to pull troops, Ukraine aid if Congress doesn’t avoid government shutdown'},
      ],
    },
    {
      type: 'hookTitle',
      at: 144.7,
      until: 148.2,
      line1: 'WORLD WAR',
      block: 'III?',
      sub: 'TELL ME IN THE COMMENTS',
      faces: [
        {name: 'Putin', iso: 'RU', src: CUT('putin')},
        {name: 'Trump', iso: 'US', src: CUT('trump')},
        {name: 'Zelensky', iso: 'UA', src: CUT('zelensky')},
      ],
    },
  ],
  markers: [
    // HOOK · Ukraine
    {type: 'redCountry', iso: 'RU', at: 5.6, until: 9.9},
    {type: 'flagCountry', iso: 'UA', at: 5.6, until: 9.9},
    {type: 'strike', weapon: 'missile', from: ROSTOV, to: [[35.05, 48.46], [36.23, 49.99], KYIV], at: 6.8, dur: 1.0, stagger: 0.25, until: 9.9},
    {type: 'strike', weapon: 'drone', from: CRIMEA, to: [[32.06, 46.97], [30.73, 46.48]], at: 8.3, dur: 1.2, stagger: 0.2, until: 9.9},
    // HOOK · USA hacked
    {type: 'tintCountry', iso: 'US', color: 'red', at: 10.3, until: 13.9},
    {type: 'dots', iso: 'US', origin: [-77, 39], count: 90, dur: 2.2, seed: 5, at: 10.7, until: 13.9},
    {type: 'icon', pos: [-100, 39], icon: 'lock', at: 11.9, until: 13.9},
    // HOOK · troops leave Europe
    {type: 'flagCountry', iso: 'US', at: 14.1, until: 17.8},
    {type: 'move', vehicle: 'plane', path: [GERMANY, [-35, 50], WASHINGTON], trail: 'dashed', at: 15.1, dur: 2.4, until: 17.8},
    {type: 'flagPlaque', iso: 'US', pos: [-98, 41], label: 'US troops', at: 15.8, until: 19.3},
    {type: 'clock', pos: [-55, 36], label: 'DEADLINE: MIDNIGHT', at: 17.6, until: 19.3},

    // hook inserts live on the map: flashes and fast camera moves, never a full-screen card
    {type: 'flash', at: 41.05},
    {type: 'flash', at: 54.75},
    {type: 'clock', pos: [-65, 33], label: 'DEADLINE: MIDNIGHT', at: 70.8, until: 76.2},
    {type: 'flash', at: 73.45},
    {type: 'flash', at: 89.9},
    {type: 'flash', at: 103.8},
    {type: 'badge', pos: [22, 30], text: 'Flaws reported a year ago', at: 121.6, until: 123.5},

    // 1 · UKRAINE ATTACK
    {type: 'flagCountry', iso: 'UA', at: 19.5, until: 54.1},
    {type: 'redCountry', iso: 'RU', at: 19.6, until: 54.1},
    {type: 'pin', pos: [35.6, 49.3], title: '18:00 · 10 Dec', city: 'Attack begins', side: 'right', at: 20.2, until: 22.8},
    {type: 'strike', weapon: 'missile', from: ROSTOV, to: [[35.05, 48.46], [33.39, 49.07], [32.26, 48.51]], label: 'Rostov region', at: 22.9, dur: 1.1, stagger: 0.25, until: 35.3},
    {type: 'strike', weapon: 'missile', from: BRYANSK, to: [KYIV, [31.29, 51.5], [36.23, 49.99]], label: 'Bryansk region', at: 23.76, dur: 1.0, stagger: 0.25, until: 35.3},
    {type: 'strike', weapon: 'drone', from: CRIMEA, to: [[32.06, 46.97], [30.73, 46.48], [28.47, 49.23]], label: 'Crimea (occupied)', at: 24.4, dur: 1.6, stagger: 0.25, until: 35.3},
    {type: 'pin', pos: KYIV, title: 'Target', city: 'Kyiv', side: 'left', at: 25.45, until: 35.3, update: {at: 28.45, title: '34 MISSILES · 130 DRONES DOWN'}},
    ...CITIES.map((c, i) => ({type: 'pulse' as const, pos: c, color: 'red' as const, at: 25.9 + i * 0.07, until: 31.3})),
    {type: 'dots', iso: 'UA', origin: KYIV, count: 23, dur: 1.6, seed: 23, at: 31.4, until: 35.3},
    {type: 'iconRow', pos: [27.0, 47.4], icons: ['bolt', 'alert'], step: 0.3, at: 33.85, until: 35.3},
    {type: 'strike', weapon: 'drone', from: [33.6, 50.9], to: [BOLKHOV], label: 'Ukrainian strike', at: 36.25, dur: 1.7, until: 41.0},
    {type: 'pin', pos: BOLKHOV, title: 'Iskander parts plant', city: 'Bolkhov · Oryol region', side: 'right', at: 38.5, until: 41.0},
    {type: 'icon', pos: [38.6, 52.4], icon: 'missile', at: 39.75, until: 41.0},

    // 2 · ZAPORIZHZHIA
    {type: 'portrait', pos: [36.95, 48.35], person: {name: 'Valery Gerasimov', role: 'Russia’s top general', src: P('gerasimov')}, at: 43.6, until: 54.1},
    {type: 'advance', path: [[37.3, 47.05], [36.6, 47.3], ORIKHIV, [35.3, 47.78]], units: 'tank', at: 44.7, dur: 2.0, until: 54.1},
    {type: 'pin', pos: ZAP, title: 'Just over a mile away', city: 'Zaporizhzhia', side: 'left', at: 46.55, until: 54.1, update: {at: 52.3, title: 'UKRAINE: “DON’T EXIST”'}},
    {type: 'pulse', pos: ZAP, color: 'red', at: 48.0, until: 54.1},
    {type: 'wash', at: 50.25, until: 52.0},

    // 3 · TRUMP / SHUTDOWN
    {type: 'flagCountry', iso: 'US', at: 57.8, until: 72.5},
    {type: 'portrait', pos: [-100, 45], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 58.3, until: 72.5},
    {type: 'pin', pos: WASHINGTON, title: 'Government shutdown?', city: 'Washington', side: 'right', at: 59.9, until: 72.5, update: {at: 67.3, title: 'HOUSE PASSED STOPGAP'}},
    {type: 'move', vehicle: 'plane', path: [GERMANY, [-30, 50], WASHINGTON], trail: 'dashed', at: 61.0, dur: 2.4, until: 72.5},
    {type: 'flagRow', pos: [20, 54], isos: ['UA', 'DE', 'PL', 'LT'], label: 'Ukraine & NATO', step: 0.15, at: 63.3, until: 72.5},
    {type: 'arc', from: WASHINGTON, to: KYIV, color: 'red', dashed: true, at: 65.15, dur: 0.9, until: 72.5},
    {type: 'pulse', pos: KYIV, color: 'red', at: 66.05, until: 72.5},
    {type: 'flagPlaque', iso: 'US', pos: [-90, 33], label: 'Senate votes today', at: 69.0, until: 72.5},

    // 4 · AI CYBERATTACKS
    {type: 'tintCountry', iso: 'US', color: 'red', at: 73.45, until: 89.9},
    {type: 'dots', iso: 'US', origin: [-77, 39], count: 130, dur: 4.5, seed: 17, at: 74.4, until: 89.9},
    {type: 'icon', pos: [-112, 41], icon: 'network', at: 75.1, until: 89.9},
    {type: 'pin', pos: [-76.6, 39.3], title: 'Offline', city: 'Maryland', side: 'right', at: 82.25, until: 89.9},
    {type: 'pin', pos: [-97.74, 30.27], title: 'Offline', city: 'Texas', side: 'left', at: 83.45, until: 89.9},
    {type: 'pin', pos: [-74.76, 40.22], title: 'Offline', city: 'New Jersey', side: 'right', at: 83.9, until: 89.9},
    {type: 'icon', pos: [-87, 34], icon: 'people', at: 87.4, until: 89.9},

    // 5 · FBI
    {type: 'pin', pos: WASHINGTON, title: 'FBI HQ', city: 'Washington', side: 'right', at: 90.3, until: 101.9, update: {at: 93.2, title: '~18 MILLION RECORDS'}},
    {type: 'pulse', pos: WASHINGTON, color: 'red', at: 90.8, until: 101.9},
    {type: 'icon', pos: [-75.0, 39.6], icon: 'lock', at: 91.0, until: 101.9},
    {type: 'portrait', pos: [-79.4, 40.4], person: {name: 'Jamie Raskin', role: 'Congressman', src: P('raskin')}, at: 95.1, until: 101.9},
    {type: 'portrait', pos: [-78.9, 37.9], person: {name: 'Kash Patel', role: 'FBI Director', src: P('patel')}, at: 97.8, until: 101.9},

    // 6 · PASSPORTS
    ...(['NG', 'ZM', 'ET', 'LK', 'GH'] as const).map((iso, i) => ({type: 'tintCountry' as const, iso, color: 'red' as const, at: 107.4 + i * 0.1, until: 123.5})),
    {type: 'flagRow', pos: [32, -22], isos: ['NG', 'ZM', 'FJ', 'ET', 'LK', 'GH'], label: 'Breached (hacker’s claim)', step: 0.12, at: 107.5, until: 123.5},
    {type: 'icon', pos: [55, 22], icon: 'lock', at: 108.6, until: 123.5},
    {type: 'portrait', pos: [-22, 26], person: {name: 'Prince Harry', src: P('harry')}, at: 111.2, until: 118.9},
    {type: 'portrait', pos: [-22, 8], person: {name: 'Meghan', src: P('meghan')}, at: 111.85, until: 118.9},
    {type: 'portrait', pos: [68, -2], person: {name: 'Bill Gates', src: P('gates')}, at: 112.45, until: 118.9},
    {type: 'portrait', pos: [68, -18], person: {name: 'Emmanuel Macron', src: P('macron')}, at: 113.4, until: 118.9},
    {type: 'pin', pos: LONDON, title: 'UK investigating', city: 'London', side: 'right', at: 116.7, until: 123.5},

    // 7 · AUSTRALIA
    {type: 'flagCountry', iso: 'AU', at: 124.0, until: 131.5},
    {type: 'pin', pos: SYDNEY, title: 'Online shop shut', city: 'Woolworths', side: 'left', at: 124.9, until: 131.5, update: {at: 129.2, title: 'DAVID JONES: DATA BREACHED'}},
    {type: 'icon', pos: [134, -25], icon: 'cart', at: 125.7, until: 131.5},
    {type: 'icon', pos: [122, -30], icon: 'lock', at: 127.4, until: 131.5},

    // 8 · IRAN
    {type: 'flagCountry', iso: 'IR', at: 131.85, until: 142.0},
    {type: 'wash', at: 133.2, until: 134.6},
    ...IR_PROV.map((p, i) => ({type: 'pulse' as const, pos: p, color: 'red' as const, at: 135.9 + i * 0.1, until: 142.0})),
    {type: 'iconRow', pos: [57.5, 30.5], icons: ['people', 'bolt'], step: 0.35, at: 134.2, until: 142.0},
    {type: 'portrait', pos: [43.0, 29.5], person: {name: 'Marco Rubio', role: 'US Secretary of State', src: P('rubio')}, at: 137.75, until: 142.0},
  ],
  stories: [
    {
      id: 'ukraine',
      start: 19.4,
      end: 40.95,
      headline: {outlet: 'Ukrinform', date: D, variant: 'dark', text: 'Air defenses down 34 missiles, 130 drones in Russian overnight attack on Ukraine', highlight: {start: 26.7, end: 30.9}},
      reaction: {outlet: 'Ukrinform', date: D, text: 'Ukraine’s Defense Forces strike Russian plant producing components for Iskander missiles', at: 37.45},
      media: [clip('strikes1', 'Kyiv region after the overnight strikes', 'UATV English', 19.7, 28.4), clip('strikes2', 'Fires after Russian strikes', 'UATV English', 28.4, 36.2), clip('bolkhov2', 'Smoke over the Bolkhov plant', 'SOCIAL MEDIA VIDEO', 36.2, 40.95)],
    },
    {
      id: 'zaporizhzhia',
      start: 43.25,
      end: 54.0,
      headline: {outlet: 'NBC News', date: '9 DEC 2026', text: 'Russia says it is planning to storm Ukraine’s Zaporizhzhia, a key target in Putin’s war', highlight: {start: 43.3, end: 51.6}},
      media: [clip('zapfront', 'Drone war on the Zaporizhzhia front', 'Kanal13', 43.8, 48.8), person('gerasimov', 'Valery Gerasimov', 'Chief of Russia’s General Staff', 48.8, 54.0, 'Kremlin.ru · CC BY')],
    },
    {
      id: 'shutdown',
      start: 58.25,
      end: 72.4,
      headline: {outlet: 'NBC News', date: '8 DEC 2026', text: 'Trump threatens to pull troops, Ukraine aid if Congress doesn’t avoid government shutdown', highlight: {start: 58.3, end: 66.1}},
      reaction: {
        outlet: 'Donald Trump · Truth Social',
        date: '7 DEC 2026',
        variant: 'statement',
        text: 'If the Democrats force a Shutdown, we will be forced to move our Troops from Asia, Europe (including Ukraine and NATO), Africa, and other parts of the World',
        at: 61.0,
      },
      media: [clip('troops', 'US Army troops in Germany', 'FILE · US Army', 58.6, 72.4)],
    },
    {
      id: 'unemployment',
      start: 74.0,
      end: 89.8,
      headline: {outlet: 'CBS News', date: '10 DEC 2026', variant: 'dark', text: 'Suspected AI cyberattacks hit multiple state unemployment websites', highlight: {start: 76.4, end: 81.9}},
      media: [clip('mdportal', 'Maryland unemployment portal offline', 'WBAL-TV 11', 74.3, 89.8)],
    },
    {
      id: 'fbi',
      start: 91.65,
      end: 101.9,
      headline: {outlet: 'CBS News', date: '10 DEC 2026', text: 'Rep. Raskin accuses Kash Patel of cover-up after FBI crime database hit by cyberattack', highlight: {start: 95.0, end: 99.3}},
      media: [clip('fbihq', 'FBI headquarters, Washington', 'AP', 91.9, 95.0), person('raskin', 'Jamie Raskin', 'Congressman (D-MD)', 95.0, 98.6, 'US House · Public domain'), person('patel', 'Kash Patel', 'FBI Director', 98.6, 101.9, 'FBI · Public domain')],
    },
    {
      id: 'passports',
      start: 104.75,
      end: 123.5,
      headline: {outlet: 'CBS News', date: D, text: 'Harry and Meghan among millions whose passport data apparently hacked', highlight: {start: 108.5, end: 113.9}},
      media: [clip('hackb', 'Hacked immigration systems', 'NBC TODAY', 105.2, 123.5)],
    },
    {
      id: 'australia',
      start: 123.85,
      end: 131.5,
      headline: {
        outlet: 'ABC News (Australia)',
        date: D,
        variant: 'dark',
        text: 'David Jones customer data breached in cyber attack, Woolworths shoppers confronted with empty shelves — as it happened',
        highlight: {start: 124.0, end: 130.9},
      },
      media: [clip('woolsite', 'Woolworths website down', '7NEWS', 124.3, 127.4), clip('woolstore', 'Inside Woolworths', '7NEWS', 127.4, 131.5)],
    },
    {
      id: 'iran',
      start: 131.6,
      end: 142.0,
      headline: {outlet: 'Al Jazeera', date: '10 DEC 2026', text: 'Iran closes some schools to save energy as Rubio defends US pressure', highlight: {start: 131.7, end: 137.4}},
      reaction: {outlet: 'Marco Rubio · via Al Jazeera', date: '10 DEC 2026', variant: 'statement', text: 'They’re hurting, and they’re paying a price.', at: 139.7},
      media: [clip('tehran', 'Tehran: power cuts, prices soaring', 'WION', 132.0, 142.0)],
    },
  ],
};
