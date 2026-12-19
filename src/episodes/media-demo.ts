// STYLE DEMO: framing, war animations, and how videos / photos / portraits sit under each story.
// Not news: clips and photos in public/test/ are generated test media, every card is labelled as a test.
import {fitBox, fitCountries, pointsBox, pushIn} from '../lib/geo';
import type {Episode, LonLat} from '../lib/types';
import {wordsFromLines} from '../lib/words';

const D = '11 DEC 2026';
const WASHINGTON: LonLat = [-77.04, 38.9];
const LAX: LonLat = [-118.4, 33.94];
const LAUNCH: LonLat = [39.7, 47.24];
const KYIV: LonLat = [30.52, 50.45];

// Test zone, drawn by hand for the demo (approximate, not a real boundary).
const ZONE: LonLat[] = [
  [37.2, 49.2], [38.3, 49.6], [39.8, 49.6], [40.2, 48.6], [39.9, 47.8], [38.6, 47.2], [37.5, 47.0], [36.9, 47.6], [36.8, 48.5],
];
const TANK_PATH: LonLat[] = [[40.3, 48.3], [39.4, 48.25], [38.4, 48.05], [37.5, 47.85]];
const COUNTER_PATH: LonLat[] = [[35.6, 48.95], [36.35, 48.65], [37.0, 48.45]];
const SHIP_PATH: LonLat[] = [[36.0, 23.0], [37.6, 20.6], [39.0, 18.4], [40.0, 16.8]];

const usCam = fitCountries(['US'], 2.6);
const uaCam = fitCountries(['UA'], 10.8, {extra: [LAUNCH]});
const zoneCam = fitBox(pointsBox([...ZONE, ...TANK_PATH, ...COUNTER_PATH]), 18.4, {pad: 0.08});
const seaCam = fitBox(pointsBox([[34.5, 24], [44.5, 13.8]]), 26.2, {pad: 0.05});

export const mediaDemo: Episode = {
  title: 'DeSanta News: media and war-animation demo',
  date: D,
  duration: 36,
  reviewCut: true,
  openerEnd: 2.3,
  openerPins: [WASHINGTON, KYIV, [40.0, 16.8]],
  outroStart: 32.7,
  words: wordsFromLines([
    [0.1, 2.2, 'This is a *DeSanta* News media test.'],
    [2.5, 4.4, 'The whole of *America* is framed, flag included,'],
    [4.5, 6.6, 'while a *plane* flies from *Los Angeles* to *Washington.*'],
    [6.7, 9.7, 'Below, the *video* plays, then a *portrait* card takes over.'],
    [10.3, 12.0, 'In *Ukraine,* the missiles *launch*'],
    [12.1, 13.9, 'and every *impact* shakes the map.'],
    [14.0, 16.0, '*Drones* cross the coast, slower, in a line,'],
    [16.1, 17.4, 'and this time the video is *vertical.*'],
    [17.8, 19.5, 'When a *region* is named, the camera frames it'],
    [19.6, 21.4, 'and the *tanks* roll forward on the arrow,'],
    [21.5, 22.5, 'step by step.'],
    [22.6, 24.0, 'The *counter-attack* answers in *blue.*'],
    [24.1, 25.3, 'No video? A *photo* steps in.'],
    [25.8, 27.6, 'At sea, the *ship* sails along its route,'],
    [27.7, 29.4, 'until the *drones* find it.'],
    [29.5, 32.2, 'Two sources, two *videos,* one after the other.'],
    [32.9, 35.6, 'Follow *DeSanta* News for the daily briefing.'],
  ]),
  camera: [
    {t: 0, lon: usCam.lon + 24, lat: usCam.lat + 4, span: 104, globe: 1},
    {t: 1.5, lon: usCam.lon + 6, lat: usCam.lat + 1, span: 95, globe: 1},
    usCam,
    pushIn(usCam, 9.9, 0.92),
    uaCam,
    pushIn(uaCam, 17.4, 0.94),
    zoneCam,
    pushIn(zoneCam, 25.4, 0.94),
    seaCam,
    pushIn(seaCam, 32.3, 0.94),
    {t: 33.6, lon: 30, lat: 28, span: 85, globe: 1},
    {t: 36, lon: 22, lat: 30, span: 90, globe: 1},
  ],
  markers: [
    // 1 · USA: whole country, flag, plane
    {type: 'flagCountry', iso: 'US', at: 2.6, until: 10.0},
    {type: 'pin', pos: WASHINGTON, title: 'White House (test)', city: 'Washington', side: 'left', at: 3.4, until: 10.0},
    {type: 'move', vehicle: 'plane', path: [LAX, WASHINGTON], at: 4.4, dur: 2.6, until: 10.0},
    // 2 · Ukraine: missiles + drones
    {type: 'flagCountry', iso: 'UA', at: 10.5, until: 25.6},
    {type: 'redCountry', iso: 'RU', at: 10.9, until: 25.6},
    {type: 'strike', weapon: 'missile', from: LAUNCH, to: [[35.14, 47.84], [36.23, 49.99], KYIV], label: 'Launch site (test)', at: 11.8, dur: 1.1, stagger: 0.35, until: 17.6},
    {type: 'strike', weapon: 'drone', from: [34.0, 44.9], to: [[32.0, 46.97], [30.73, 46.48]], at: 14.1, dur: 1.8, stagger: 0.3, until: 17.6},
    // 3 · Region + tanks
    {type: 'region', rings: [ZONE], label: 'Front-line zone (test)', labelPos: [38.4, 49.1], at: 18.3, until: 25.6},
    {type: 'advance', path: TANK_PATH, units: 'tank', at: 19.6, dur: 2.6, until: 25.6},
    {type: 'advance', path: COUNTER_PATH, units: 'none', color: 'blue', at: 22.6, dur: 1.4, until: 25.6},
    // 4 · Red Sea: ship + drones
    {type: 'move', vehicle: 'ship', path: SHIP_PATH, trail: 'solid', at: 25.9, dur: 2.6, until: 32.6},
    {type: 'strike', weapon: 'drone', from: [43.9, 15.0], to: [[40.0, 16.8], [40.15, 16.65]], label: 'Launch (test)', at: 27.9, dur: 1.6, stagger: 0.25, until: 32.6},
  ],
  stories: [
    {
      id: 'usa',
      start: 2.4,
      end: 10.0,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        text: 'Style test: the country is framed whole, with its flag, and every story carries a video',
        highlight: {start: 2.8, end: 5.6},
      },
      media: [
        {kind: 'video', src: 'test/clip-h.mp4', label: 'Test clip · airport', tag: 'Test', from: 3.0, to: 6.8},
        {kind: 'person', src: 'test/person.png', name: 'Test Person', role: 'Example official', label: '', tag: '', from: 6.8, to: 10.0},
      ],
    },
    {
      id: 'ukraine',
      start: 10.1,
      end: 17.5,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        variant: 'dark',
        text: 'Style test: missiles and drones fly on the word, explode on impact, and a vertical clip plays below',
        highlight: {start: 10.6, end: 14.0},
      },
      media: [{kind: 'video', src: 'test/clip-v.mp4', vertical: true, label: 'Test clip · vertical', tag: 'Test', from: 11.0, to: 17.5}],
    },
    {
      id: 'zone',
      start: 17.6,
      end: 25.5,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        text: 'Style test: the region is framed, its border draws, and the tank arrow grows on the word',
        highlight: {start: 18.2, end: 21.4},
      },
      media: [{kind: 'image', src: 'test/photo.jpg', label: 'Test photo', tag: 'Fallback', from: 18.4, to: 25.5}],
    },
    {
      id: 'sea',
      start: 25.6,
      end: 32.6,
      headline: {
        outlet: 'DeSanta Test Desk',
        date: D,
        text: 'Style test: a ship sails its route, drones strike it, and two clips play one after the other',
        highlight: {start: 26.0, end: 29.4},
      },
      media: [
        {kind: 'video', src: 'test/clip-h2.mp4', label: 'Test clip · port', tag: 'Test', from: 26.0, to: 29.3},
        {kind: 'video', src: 'test/clip-h.mp4', startFrom: 3, label: 'Test clip · second angle', tag: 'Test', from: 29.3, to: 32.6},
      ],
    },
  ],
};
