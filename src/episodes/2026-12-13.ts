// DeSanta News · 13 Dec 2026 · episode 3, voiced by ElevenLabs "Jay - Handsome TV News Host" (take A).
// Timing comes from the word timestamps of public/voice/2026-12-13/take-a.mp3 (faster-whisper, cleaned).
// Every headline is verbatim from the page listed in docs/2026-12-13-script.md.
import {pushIn} from '../lib/geo';
import type {Episode, LonLat, MediaItem} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from './2026-12-13.words.json';

const D = '13 DEC 2026';
const D12 = '12 DEC 2026';
const P = (n: string) => `media/photos/${n}.jpg`;
const CUT = (n: string) => `media/photos/${n}.png`;
const CLIP = (n: string) => `media/clips/${n}.mp4`;

const TELAVIV: LonLat = [34.78, 32.08];
const JERUSALEM: LonLat = [35.21, 31.77];
const HAIFA: LonLat = [34.99, 32.8];
const TEHRAN: LonLat = [51.39, 35.69];
const HAVANA: LonLat = [-82.37, 23.11];
const MIAMI: LonLat = [-80.19, 25.76];
const DORAL: LonLat = [-80.34, 25.81];
const ANKARA: LonLat = [32.86, 39.93];
const KYIV: LonLat = [30.52, 50.45];
const VNOVGOROD: LonLat = [31.27, 58.52];
const BOLKHOV: LonLat = [36.0, 53.44];
const KHASAB: LonLat = [56.25, 26.18];
const TANKER: LonLat = [56.45, 26.36];
const BARIC: LonLat = [20.32, 44.65];
const CARDIFF: LonLat = [-3.18, 51.48];

const ilCam = {t: 12.4, lon: 34.6, lat: 31.6, span: 11};
const ilIranCam = {t: 18.0, lon: 43.3, lat: 33.7, span: 25};
const ilBackCam = {t: 26.6, lon: 34.4, lat: 32.1, span: 9};
const cubaCam = {t: 38.2, lon: -81.5, lat: 25.6, span: 22};
const cubaBack = {t: 51.6, lon: -81.5, lat: 25.6, span: 22};
const uaCam = {t: 61.2, lon: 32.5, lat: 55.6, span: 24};
const uaWide = {t: 72.0, lon: 34, lat: 53.5, span: 26};
const hormuzCam = {t: 78.2, lon: 56.2, lat: 26.3, span: 4.5};
const gulfCam = {t: 84.3, lon: 46, lat: 29.8, span: 27};
const serbCam = {t: 90.9, lon: 20.8, lat: 44.3, span: 11};
const doralCam = {t: 101.0, lon: -80.5, lat: 26.8, span: 13};
const cardiffCam = {t: 107.4, lon: -2.6, lat: 52.4, span: 12};

const KEYS = [
  'hours', "israel's", 'attack', 'iran', 'america', 'cuba', 'ukraine', 'missile', 'russia', 'netanyahu', 'eisenkot', 'safety',
  'unconvinced', 'empty', 'highway', 'atlantic', 'military', 'green', 'exile', 'turkey', 'something', 'havana', '700', 'iskander',
  'kinzhal', 'second', 'stop', 'hormuz', 'tanker', 'projectile', 'banned', 'serbia', '13', '1700', 'sabotage', 'xi', 'dinner',
  'truce', 'joshua', 'fury', 'jaw', 'war', '2027', 'comments',
];

const clip = (name: string, label: string, tag: string, from: number, to: number): MediaItem => ({kind: 'video', src: CLIP(name), label, tag, from, to, muted: true});
const person = (n: string, name: string, role: string, from: number, to: number, tag = 'Wikimedia Commons'): MediaItem => ({kind: 'person', src: CUT(n), name, role, label: '', tag, from, to});

export const ep20261213: Episode = {
  title: 'DeSanta News · 13 Dec 2026',
  date: D,
  // 0.35 s of silence before "In" (user's pick): all times below stay on the voice clock
  duration: 130.85,
  audio: 'voice/2026-12-13/take-a-pad.mp3',
  audioDelay: 0.35,
  hideOpenerTitle: true,
  openerEnd: 2.0,
  openerPins: [],
  outroStart: 127.3,
  words: wordsFromTranscript(transcript, KEYS),
  camera: [
    // hook: title + clock over the globe, then three stops
    {t: 0, lon: 20, lat: 30, span: 100},
    {t: 1.9, lon: 25, lat: 31, span: 92},
    {t: 2.7, lon: 43.3, lat: 33.7, span: 26},
    pushIn({t: 2.7, lon: 43.3, lat: 33.7, span: 26}, 5.4, 0.9),
    {t: 6.2, lon: -85, lat: 27.5, span: 30},
    pushIn({t: 6.2, lon: -85, lat: 27.5, span: 30}, 7.8, 0.92),
    {t: 8.5, lon: 32.5, lat: 54.6, span: 28},
    pushIn({t: 8.5, lon: 32.5, lat: 54.6, span: 28}, 11.2, 0.9),
    // 1 · Israel
    ilCam,
    pushIn(ilCam, 17.4, 0.9),
    ilIranCam,
    pushIn(ilIranCam, 26.0, 0.92),
    ilBackCam,
    pushIn(ilBackCam, 37.5, 0.8),
    // 2 · Cuba (with a hop to Turkey for the exile offer)
    cubaCam,
    pushIn(cubaCam, 48.6, 0.9),
    {t: 49.4, lon: -18, lat: 35, span: 105},
    {t: 50.9, lon: -15, lat: 36, span: 100},
    cubaBack,
    pushIn(cubaBack, 54.5, 0.95),
    pushIn(cubaBack, 54.8, 0.88),
    pushIn(cubaBack, 60.4, 0.84),
    // 3 · Ukraine
    uaCam,
    pushIn(uaCam, 63.3, 0.985),
    pushIn(uaCam, 63.6, 0.9),
    pushIn(uaCam, 71.4, 0.86),
    uaWide,
    pushIn(uaWide, 77.6, 0.92),
    // 4 · Hormuz
    hormuzCam,
    pushIn(hormuzCam, 80.2, 0.96),
    pushIn(hormuzCam, 80.5, 0.86),
    pushIn(hormuzCam, 83.8, 0.8),
    gulfCam,
    pushIn(gulfCam, 90.3, 0.92),
    // 5 · Serbia
    serbCam,
    pushIn(serbCam, 91.8, 0.985),
    pushIn(serbCam, 92.1, 0.9),
    pushIn(serbCam, 100.4, 0.78),
    // 6 · Trump–Xi
    doralCam,
    pushIn(doralCam, 107.0, 0.85),
    // 7 · Joshua–Fury
    cardiffCam,
    pushIn(cardiffCam, 109.1, 0.98),
    pushIn(cardiffCam, 109.4, 0.9),
    pushIn(cardiffCam, 115.6, 0.84),
    // close
    {t: 116.6, lon: 10, lat: 35, span: 100},
    {t: 130.5, lon: -5, lat: 36, span: 96},
  ],
  overlays: [
    {type: 'hookTitle', at: -0.35, until: 2.45, line1: 'IN JUST', block: '24 HOURS', sub: 'ISRAEL · CUBA · RUSSIA', note: 'DESANTA NEWS · 13 DEC 2026', countdown: 24, faceOff: true, faces: [{name: 'Trump', iso: 'US', src: CUT('trump')}, {name: 'Netanyahu', iso: 'IL', src: CUT('netanyahu')}]},
    {
      type: 'recap',
      at: 116.1,
      until: 122.9,
      cards: [
        {outlet: 'Middle East Eye', date: D12, variant: 'dark', text: 'In handover meeting, Netanyahu urges Eisenkot to attack Iran immediately'},
        {outlet: 'DW', date: D, text: 'Trump plays down reports of possible US military action against Cuba'},
        {outlet: 'Ukrinform', date: D12, text: 'Ukraine strikes Russian plant supplying electronics for Iskander and Kinzhal missiles'},
      ],
    },
    {
      type: 'hookTitle',
      at: 122.9,
      until: 127.3,
      line1: 'EVEN WORSE IN',
      block: '2027?',
      sub: 'TELL ME IN THE COMMENTS',
      faces: [
        {name: 'Netanyahu', iso: 'IL', src: CUT('netanyahu')},
        {name: 'Trump', iso: 'US', src: CUT('trump')},
        {name: 'Putin', iso: 'RU', src: CUT('putin')},
      ],
    },
  ],
  markers: [
    // HOOK · Israel's new PM told to attack Iran
    {type: 'flash', at: 2.55},
    {type: 'flagCountry', iso: 'IL', at: 2.5, until: 5.8},
    {type: 'portrait', pos: [35.5, 36.6], person: {name: 'Gadi Eisenkot', role: 'New Israeli PM', src: P('eisenkot')}, at: 2.94, until: 5.8},
    {type: 'redCountry', iso: 'IR', at: 4.25, until: 5.8},
    {type: 'arc', from: JERUSALEM, to: TEHRAN, color: 'red', dashed: true, at: 4.3, dur: 0.8, until: 5.8},
    {type: 'pulse', pos: TEHRAN, color: 'red', at: 4.7, until: 5.8},
    // HOOK · America may move on Cuba
    {type: 'flash', at: 5.85},
    {type: 'flagCountry', iso: 'US', at: 5.85, until: 8.2},
    {type: 'portrait', pos: [-95, 30.5], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 5.9, until: 8.2},
    {type: 'redCountry', iso: 'CU', at: 7.15, until: 8.2},
    {type: 'arc', from: MIAMI, to: HAVANA, color: 'red', dashed: true, at: 7.2, dur: 0.6, until: 8.2},
    {type: 'pulse', pos: HAVANA, color: 'red', at: 7.5, until: 8.2},
    // HOOK · Ukraine hits a missile factory deep inside Russia
    {type: 'flash', at: 8.12},
    {type: 'flagCountry', iso: 'UA', at: 8.1, until: 11.4},
    {type: 'redCountry', iso: 'RU', at: 8.5, until: 11.4},
    {type: 'strike', weapon: 'drone', from: [33.0, 50.6], to: [VNOVGOROD], at: 8.6, dur: 1.0, until: 11.4},
    {type: 'pulse', pos: VNOVGOROD, color: 'red', at: 9.6, until: 11.4},
    {type: 'pin', pos: VNOVGOROD, title: 'Missile factory', city: 'Veliky Novgorod', side: 'right', at: 9.4, until: 11.4},
    {type: 'flash', at: 11.3},

    // 1 · ISRAEL: Netanyahu urged an immediate strike on Iran
    {type: 'flagCountry', iso: 'IL', at: 12.1, until: 37.6},
    {type: 'portrait', pos: [32.0, 32.4], person: {name: 'Benjamin Netanyahu', role: 'Outgoing PM', src: P('netanyahu')}, at: 13.86, until: 22.0},
    {type: 'portrait', pos: [38.6, 36.4], person: {name: 'Gadi Eisenkot', role: 'Prime Minister', src: P('eisenkot')}, at: 17.4, until: 26.4},
    {type: 'clock', pos: [37.8, 32.4], label: '2-HOUR HANDOVER', at: 15.0, until: 17.9},
    {type: 'pulse', pos: JERUSALEM, color: 'white', at: 15.5, until: 17.9},
    {type: 'flash', at: 18.05},
    {type: 'redCountry', iso: 'IR', at: 18.1, until: 26.4},
    {type: 'arc', from: JERUSALEM, to: TEHRAN, color: 'red', dashed: true, at: 18.2, dur: 1.0, until: 26.4},
    {type: 'pulse', pos: TEHRAN, color: 'red', at: 18.5, until: 26.4},
    {type: 'badge', pos: [46.0, 31.0], text: '“Safety net”', at: 20.9, until: 22.1},
    {type: 'badge', pos: [46.0, 31.0], text: 'No new intelligence', at: 22.2, until: 25.8},
    {type: 'badge', pos: [46.0, 31.0], text: 'Eisenkot: unconvinced', at: 25.85, until: 26.4},
    {type: 'portrait', pos: [32.6, 32.5], person: {name: 'Benjamin Netanyahu', role: '2021: “I’ll be back soon”', src: P('netanyahu')}, at: 27.3, until: 33.9, greyAt: 32.6, stamp: 'EMPTY DESK'},
    {type: 'flash', at: 32.6},
    {type: 'iconRow', pos: [35.7, 33.1], icons: ['people', 'people', 'people'], step: 0.2, at: 34.2, until: 37.6},
    {type: 'area', center: TELAVIV, rx: 0.45, ry: 0.35, at: 35.4, until: 37.6},
    {type: 'pin', pos: TELAVIV, title: 'Highway blocked', city: 'Ayalon, Tel Aviv', side: 'left', at: 35.4, until: 37.6},
    {type: 'pulse', pos: TELAVIV, color: 'red', at: 35.5, until: 37.6},

    // 2 · CUBA
    {type: 'flagCountry', iso: 'US', at: 38.0, until: 60.4},
    {type: 'redCountry', iso: 'CU', at: 38.6, until: 60.4},
    {type: 'pin', pos: HAVANA, title: 'US military plans', city: 'Per The Atlantic', side: 'right', at: 40.8, until: 48.6, update: {at: 44.3, title: 'AWAITING GREEN LIGHT'}},
    {type: 'area', center: HAVANA, rx: 1.4, ry: 0.9, at: 41.9, until: 48.6},
    {type: 'portrait', pos: [-88.5, 28.6], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 45.0, until: 48.6},
    {type: 'portrait', pos: [-75.5, 28.6], person: {name: 'Marco Rubio', role: 'Secretary of State', src: P('rubio')}, at: 45.5, until: 48.6},
    {type: 'flagCountry', iso: 'TR', at: 49.5, until: 51.5},
    {type: 'arc', from: HAVANA, to: ANKARA, color: 'white', dashed: true, icon: 'plane', at: 49.6, dur: 1.2, until: 51.5},
    {type: 'pin', pos: ANKARA, title: 'Exile offer', city: 'Per The New York Times', side: 'left', at: 50.5, until: 51.5},
    {type: 'portrait', pos: [-88.5, 28.0], person: {name: 'Donald Trump', role: '“Something will probably happen”', src: P('trump')}, at: 52.3, until: 60.4},
    {type: 'portrait', pos: [-75.0, 24.6], person: {name: 'Miguel Díaz-Canel', role: 'Cuban President', src: P('diazcanel')}, at: 57.7, until: 60.4},
    {type: 'flash', at: 54.6},
    {type: 'pulse', pos: HAVANA, color: 'red', at: 58.8, until: 60.4},
    {type: 'wash', at: 58.7, until: 60.3},

    // 3 · UKRAINE: missile-parts plant hit 700 km inside Russia
    {type: 'flagCountry', iso: 'UA', at: 61.2, until: 77.7},
    {type: 'redCountry', iso: 'RU', at: 61.5, until: 77.7},
    {type: 'strike', weapon: 'drone', from: [32.2, 51.2], to: [VNOVGOROD], at: 62.3, dur: 1.2, until: 72.0},
    {type: 'pin', pos: VNOVGOROD, title: 'Missile parts plant', city: 'Veliky Novgorod', side: 'right', at: 63.0, until: 72.0, update: {at: 64.7, title: 'FIRE ON SITE'}},
    {type: 'pulse', pos: VNOVGOROD, color: 'red', at: 63.5, until: 72.0},
    {type: 'flash', at: 63.4},
    {type: 'counter', pos: [38.4, 55.4], to: 700, suffix: ' KM', label: 'From the border', at: 63.0, dur: 1.0, until: 69.2},
    {type: 'iconRow', pos: [26.2, 56.0], icons: ['missile', 'missile'], step: 0.8, at: 66.9, until: 72.0},
    {type: 'pulse', pos: BOLKHOV, color: 'red', at: 69.4, until: 72.0},
    {type: 'pin', pos: BOLKHOV, title: 'Plant No. 2', city: 'Bolkhov · days earlier', side: 'left', at: 69.5, until: 72.0},
    {type: 'portrait', pos: [25.5, 54.6], person: {name: 'Donald Trump', role: 'US President', src: P('trump')}, at: 72.2, until: 77.7},
    {type: 'portrait', pos: [43.0, 54.6], person: {name: 'Vladimir Putin', role: 'Russian President', src: P('putin')}, at: 73.5, until: 77.7},
    {type: 'badge', pos: [34.0, 51.0], text: '“He’s gonna stop”', at: 75.8, until: 77.7},

    // 4 · HORMUZ
    {type: 'move', vehicle: 'ship', path: [[55.75, 26.75], [56.15, 26.5], [56.45, 26.36]], trail: 'dashed', at: 78.6, dur: 1.6, until: 84.1},
    {type: 'flash', at: 80.3},
    {type: 'pulse', pos: TANKER, color: 'red', at: 80.3, until: 84.1},
    {type: 'pin', pos: TANKER, title: 'Tanker hit', city: '15 nm off Khasab, Oman', side: 'left', at: 80.7, until: 84.1, update: {at: 80.9, title: 'UNKNOWN PROJECTILE'}},
    {type: 'area', center: TANKER, rx: 0.25, ry: 0.18, at: 80.9, until: 84.1},
    {type: 'flagCountry', iso: 'IR', at: 84.5, until: 90.4},
    {type: 'flagCountry', iso: 'IL', at: 86.7, until: 90.4},
    {type: 'arc', from: HAIFA, to: [56.3, 26.5], color: 'red', dashed: true, icon: 'ship', at: 86.4, dur: 1.2, until: 90.4},
    {type: 'counter', pos: [52.0, 31.2], to: 24, suffix: ' MONTHS', label: 'Hormuz ban', at: 87.7, dur: 0.9, until: 90.4},

    // 5 · SERBIA
    {type: 'flagCountry', iso: 'RS', at: 91.0, until: 100.5},
    {type: 'flash', at: 91.9},
    {type: 'pin', pos: BARIC, title: 'Explosives factory', city: 'Barič, near Belgrade', side: 'right', at: 91.9, until: 100.5, update: {at: 94.6, title: 'AT LEAST 13 DEAD'}},
    {type: 'pulse', pos: BARIC, color: 'red', at: 92.0, until: 100.5},
    {type: 'counter', pos: [17.8, 45.4], to: 1700, suffix: '+', label: 'Injured', at: 96.0, dur: 1.0, until: 100.5},
    {type: 'badge', pos: [21.8, 43.4], text: 'Sabotage not ruled out', at: 99.5, until: 100.5},

    // 6 · TRUMP–XI
    {type: 'flagCountry', iso: 'US', at: 101.1, until: 107.1},
    {type: 'portrait', pos: [-84.8, 28.0], person: {name: 'Donald Trump', role: 'Host', src: P('trump')}, at: 102.0, until: 107.1},
    {type: 'portrait', pos: [-76.4, 28.0], person: {name: 'Xi Jinping', role: 'Chinese President', src: P('xi')}, at: 102.5, until: 107.1},
    {type: 'pulse', pos: DORAL, color: 'white', at: 103.5, until: 107.1},
    {type: 'pin', pos: DORAL, title: 'Trump–Xi dinner', city: 'Doral, Miami · Tuesday', side: 'right', at: 103.5, until: 107.1},
    {type: 'clock', pos: [-84.6, 25.4], label: 'TRUCE ENDS JAN 10', at: 105.6, until: 107.1},

    // 7 · JOSHUA–FURY
    {type: 'flagCountry', iso: 'GB', at: 107.5, until: 115.6},
    {type: 'portrait', pos: [-6.4, 53.2], person: {name: 'Anthony Joshua', role: 'Winner', src: P('joshua')}, at: 108.6, until: 115.6},
    {type: 'portrait', pos: [1.2, 53.2], person: {name: 'Tyson Fury', role: 'Majority decision', src: P('fury')}, at: 109.5, until: 115.6, greyAt: 109.9, stamp: 'LOST'},
    {type: 'flash', at: 109.2},
    {type: 'pulse', pos: CARDIFF, color: 'white', at: 109.2, until: 115.6},
    {type: 'icon', pos: [-0.6, 51.0], icon: 'alert', at: 113.0, until: 115.6},
    {type: 'pin', pos: CARDIFF, title: 'Joshua beats Fury', city: 'Cardiff', side: 'right', at: 109.2, until: 115.6, update: {at: 114.2, title: 'SUSPECTED BROKEN JAW'}},
  ],
  stories: [
    {
      id: 'israel',
      start: 12.2,
      end: 37.6,
      headline: {outlet: 'Middle East Eye', date: D12, variant: 'dark', text: 'In handover meeting, Netanyahu urges Eisenkot to attack Iran immediately', highlight: {start: 13.8, end: 19.2}},
      reaction: {outlet: 'Anadolu Agency', date: D, text: 'Netanyahu supporters block Tel Aviv highway in protest against Eisenkot’s new government', at: 34.1},
      media: [
        person('netanyahu', 'Benjamin Netanyahu', 'Former prime minister', 12.5, 22.0),
        person('eisenkot', 'Gadi Eisenkot', 'Prime minister', 22.0, 27.4),
        clip('e3flares', 'Netanyahu supporters rally in Tel Aviv', 'Roya News', 27.4, 34.0),
        clip('e3cannon', 'Police water cannon on the Ayalon Highway', 'Roya News', 34.0, 37.6),
      ],
    },
    {
      id: 'cuba',
      start: 37.9,
      end: 60.4,
      headline: {outlet: 'DW', date: D, variant: 'dark', text: 'Trump plays down reports of possible US military action against Cuba', highlight: {start: 39.3, end: 45.6}},
      media: [
        clip('e3havana', 'Old Havana', 'FILE · DEC 2026', 38.2, 49.4),
        person('trump', 'Donald Trump', 'US President', 49.4, 57.6, 'File'),
        person('diazcanel', 'Miguel Díaz-Canel', 'President of Cuba', 57.6, 60.4),
      ],
    },
    {
      id: 'ukraine',
      start: 61.0,
      end: 77.7,
      headline: {outlet: 'Ukrinform', date: D12, text: 'Ukraine strikes Russian plant supplying electronics for Iskander and Kinzhal missiles', highlight: {start: 61.4, end: 68.4}},
      reaction: {outlet: 'CBS News', date: D12, variant: 'dark', text: 'Trump says war in Ukraine needs to end, confident Putin will stop escalations', at: 72.2},
      media: [
        clip('e3novfire', 'Fire after the strike, Veliky Novgorod', 'SOCIAL MEDIA VIDEO', 61.4, 66.6),
        clip('e3novfire2', 'Glow over Veliky Novgorod', 'SOCIAL MEDIA VIDEO', 66.6, 72.1),
        clip('e2putin', 'Putin at his annual news conference', 'NBC News', 72.1, 77.7),
      ],
    },
    {
      id: 'hormuz',
      start: 78.0,
      end: 90.4,
      headline: {outlet: 'Middle East Eye', date: D12, variant: 'dark', text: 'Tanker struck by unknown projectile near Strait of Hormuz, UKMTO says', highlight: {start: 79.6, end: 83.5}},
      reaction: {outlet: 'The Defense Post', date: '11 DEC 2026', text: 'Iran Says Ships Calling at Israeli Ports Face 24-Month Hormuz Ban', at: 84.3},
      media: [clip('e2hormuz', 'Tankers burning in Hormuz', 'FILE · CENTCOM, NOV', 78.3, 90.4)],
    },
    {
      id: 'serbia',
      start: 90.7,
      end: 100.5,
      headline: {outlet: 'CBS News', date: D, text: 'At least 13 killed, more than 1,700 injured after huge blasts at explosives factory in Serbia, officials say', highlight: {start: 92.8, end: 96.8}},
      media: [
        clip('e2serbdrone', 'Drone view of the blast zone', 'Guardian News', 91.0, 95.6),
        clip('e2serbhomes', 'Homes and cars wrecked by the blast', 'No Comment · Euronews', 95.6, 100.5),
      ],
    },
    {
      id: 'xi',
      start: 100.8,
      end: 107.1,
      headline: {outlet: 'Reuters', date: D12, variant: 'dark', text: 'Trump to host Xi for dinner at end of Miami G20 summit', highlight: {start: 101.1, end: 104.1}},
      media: [clip('e3doral', 'Trump National Doral, the G20 venue', 'FILE', 101.0, 107.1)],
    },
    {
      id: 'boxing',
      start: 107.2,
      end: 115.6,
      headline: {outlet: 'The Independent', date: D12, text: 'Anthony Joshua ‘taken to hospital’ and addresses fans’ boos after outclassing Tyson Fury – latest reaction', highlight: {start: 108.4, end: 114.8}},
      media: [clip('e3fight', 'Joshua vs Fury, Cardiff', 'Netflix', 107.5, 111.5), clip('e3fight2', 'Joshua vs Fury, late rounds', 'Netflix', 111.5, 115.6)],
    },
  ],
};
