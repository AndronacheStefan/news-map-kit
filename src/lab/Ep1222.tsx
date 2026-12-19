/**
 * 19 Dec 2026 · "This is what happened in the last 24 hours" · v3 skill (built from Ep1221).
 * Hook + 8 newsreader items, max 100 s. No recap: the end is only the comments question + an animated FOLLOW button
 * (this video only). Animations follow the spoken phrase (Anim1222 + Anim1221 + WarKit).
 * Every time is the real audio clock of jay.mp3 (pauses cut to 0.4 s).
 */
import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Captions} from '../components/Captions';
import {StoryCards} from '../components/Cards';
import {Overlays} from '../components/Overlays';
import {useFonts} from '../components/fonts';
import {cameraAt, FOCUS, H, W} from '../lib/geo';
import type {CameraKey, Episode, LonLat} from '../lib/types';
import {wordsFromTranscript} from '../lib/words';
import transcript from '../episodes/ep1222.words.json';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AdversaryFill, DashedLink, EdgePulse, FlagSticker, MapPortrait, Pin, RoundFlag, TravelStreak, V2Defs} from '../v2/Treatments';
import {AllyFill} from './Hook1216';
import {AttackLine, HitRings, KitDefs, Squad, Strikes, Unit} from './WarKit';
import {Cash, HookTrio} from './Anim1219';
import {Calendar, IconBadges} from './Anim1221';
import {FollowEnd, LightsOut, QuakeRings, SecretPasses, TornFlag} from './Anim1222';

const MOSCOW: LonLat = [37.62, 55.75];
const KYIV: LonLat = [30.52, 50.45];
const BERLIN: LonLat = [13.4, 52.52];
const CRIMEA: LonLat = [33.6, 45.1];
const LONDON: LonLat = [-0.13, 51.51];
const WASHINGTON: LonLat = [-77.04, 38.9];
const BUENOS_AIRES: LonLat = [-58.38, -34.6];
const FALKLANDS: LonLat = [-59.3, -51.75];
const SEOUL: LonLat = [126.98, 37.57];
const PYONGYANG: LonLat = [125.75, 39.03];
const EPICENTRE: LonLat = [147.0, 42.9];

// ================================================================ camera
type Stop = {from: number; to: number; lon: number; lat: number; span: number; span2?: number};
const STOPS: Stop[] = [
  {from: 0, to: 2.0, lon: 30, lat: 40, span: 128},
  {from: 3.15, to: 7.9, lon: 46, lat: 57, span: 46, span2: 42},
  {from: 8.6, to: 15.1, lon: 27, lat: 57.5, span: 30, span2: 27},
  {from: 15.9, to: 24.4, lon: 31, lat: 43.6, span: 17, span2: 15.5},
  {from: 25.2, to: 30.5, lon: 35.8, lat: 45.9, span: 12, span2: 11},
  {from: 31.4, to: 39.2, lon: 14, lat: 51, span: 40, span2: 36},
  {from: 40.2, to: 50.6, lon: -77.2, lat: 38.9, span: 14, span2: 12.5},
  {from: 51.6, to: 61.3, lon: -61, lat: -47.5, span: 34, span2: 31},
  {from: 62.4, to: 71.7, lon: 127.6, lat: 37.8, span: 12, span2: 11},
  {from: 72.8, to: 83.0, lon: 143.5, lat: 41.6, span: 16, span2: 14.5},
  // the question on the turning globe
  {from: 83.9, to: 83.9, lon: 60, lat: 38, span: 128},
  {from: 89.0, to: 89.0, lon: 50, lat: 38, span: 128},
];
const CAMERA: CameraKey[] = STOPS.flatMap((s) =>
  s.from === s.to ? [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}] : [{t: s.from, lon: s.lon, lat: s.lat, span: s.span}, {t: s.to, lon: s.lon, lat: s.lat, span: s.span2 ?? s.span}],
);

// ================================================================ episode data (headlines exactly as published)
const KEYS = ['decree', 'army', 'nato', 'war', 'europe', 'romania', 'drones', 'three', 'ships', 'blackouts', 'annexed', 'zaluzhnyi', 'quit', 'justice', 'clearances', '1,000', '240', 'falklands', '1982', 'ripped', 'flag', 'troops', 'seoul', 'kim', 'mega-quake', '7.2', 'hokkaido', '182', 'evacuate'];
const dark = 'dark' as const;
const C = {
  putin: {outlet: 'Daily Mail', date: '18 DEC 2026', variant: dark, text: 'Putin ramps up army recruitment and prepares bases for more troops near Nato border as think tank warns Russia is already ‘at war’ with Europe'},
  ro: {outlet: 'Bloomberg', date: '18 DEC 2026', variant: dark, text: 'Romania’s President Says Russian Drones Struck Black Sea Ships'},
  dark: {outlet: 'Bloomberg', date: '18 DEC 2026', variant: dark, text: 'Russia Reports Blackouts Across Areas It Annexed in Ukraine'},
  zal: {outlet: 'Bloomberg', date: '18 DEC 2026', variant: dark, text: 'Zelenskyy’s Political Rival Quits as UK Envoy in Surprise Move'},
  doj: {outlet: 'The Independent', date: '18 DEC 2026', variant: dark, text: 'High-level security clearances were sold to over 1,000 people in ‘massive breach,’ DOJ says'},
  ar: {outlet: 'Daily Mail', date: '18 DEC 2026', variant: dark, text: 'Moment Argentine MP rips up the Union flag and calls Thatcher a ‘war criminal’ during Falklands debate'},
  kr: {outlet: 'The Guardian', date: '18 DEC 2026', variant: dark, text: 'Trump tells South Korean president US troops will be pulled unless trade deficit reduced'},
  jp: {outlet: 'The Independent', date: '19 DEC 2026', variant: dark, text: 'Japan warns of risk of ‘megaquake’ after 7.2-magnitude tremor'},
};

const END = 89.0;
export const EP1222_SECONDS = END;
const HOOK_END = 2.6;
const ASK_AT = 83.4;

const allWords = wordsFromTranscript(transcript as any, KEYS);
const captionWords = allWords.filter((w) => w.start >= HOOK_END && w.start < ASK_AT - 0.05);

const v = (src: string, label: string, tag: string, from: number, to: number) => ({kind: 'video' as const, src: `media/clips/${src}.mp4`, label, tag, from, to, muted: true});

export const ep1222: Episode = {
  title: 'DeSanta News · 19 Dec 2026 · The last 24 hours',
  date: '19 DEC 2026',
  duration: END,
  audio: 'voice/ep1222/jay.mp3',
  hideOpenerTitle: true,
  openerEnd: 0.3,
  openerPins: [],
  outroStart: 999,
  words: captionWords,
  camera: CAMERA,
  overlays: [
    {type: 'hookTitle', at: 0, until: HOOK_END, line1: 'THE LAST', block: '24 HOURS', sub: 'THIS IS WHAT HAPPENED'},
    {type: 'hookTitle', at: ASK_AT, until: END, line1: 'WHICH ONE', block: 'STARTS WAR?', sub: 'TELL ME IN THE COMMENTS'},
  ],
  markers: [],
  stories: [
    {id: 'putin', start: 3.0, end: 15.15, headline: {...C.putin, highlight: {start: 4.2, end: 11.0}}, media: [
      v('h1a', 'Satellite image, new barracks near Finland', 'FRANCE 24 · REPORT', 3.0, 7.9),
      v('h1b', 'Russian troops, Moscow', 'FRANCE 24 · FILE', 7.9, 15.15),
    ]},
    {id: 'ro', start: 15.5, end: 24.3, headline: {...C.ro, highlight: {start: 17.3, end: 21.2}}, media: [
      v('h2a', 'Tanker on fire, Black Sea', 'TIMES NOW · REPORT', 15.5, 21.2),
      v('h2b', 'Rescue at sea, Black Sea', 'TIMES NOW · REPORT', 21.2, 24.3),
    ]},
    {id: 'dark', start: 24.6, end: 30.65, headline: {...C.dark, highlight: {start: 27.2, end: 30.3}}},
    {id: 'zal', start: 31.0, end: 39.35, headline: {...C.zal, highlight: {start: 32.1, end: 37.5}}, media: [
      v('h4a', 'Valerii Zaluzhnyi, London', 'THE GLOBAL REPORT · FILE', 31.0, 39.35),
    ]},
    {id: 'doj', start: 39.7, end: 50.7, headline: {...C.doj, highlight: {start: 43.9, end: 47.1}}, media: [
      v('h5a', 'Jeanine Pirro, US Attorney for D.C.', 'FOX 5 DC · REPORT', 39.7, 45.6),
      v('h5b', 'FBI Washington Field Office', 'FOX 5 DC · REPORT', 45.6, 50.7),
    ]},
    {id: 'ar', start: 51.0, end: 61.45, headline: {...C.ar, highlight: {start: 57.4, end: 60.6}}, media: [
      v('h6a', 'Aldo Leiva, Argentine Congress', 'NDTV WORLD · REPORT', 51.0, 56.5),
      v('h6b', 'Aldo Leiva, Argentine Congress', 'NDTV WORLD · REPORT', 56.5, 61.45),
    ]},
    {id: 'kr', start: 61.8, end: 71.85, headline: {...C.kr, highlight: {start: 63.1, end: 68.5}}, media: [
      v('h7a', 'Donald Trump and Lee Jae Myung, Mar-a-Lago', 'TAIWANPLUS · REPORT', 61.8, 66.3),
      v('h7b', 'Donald Trump and Lee Jae Myung, Mar-a-Lago', 'TAIWANPLUS · REPORT', 66.3, 70.0),
      v('h7c', 'Trump and Kim Jong-un, DMZ 2019', 'TAIWANPLUS · ARCHIVE', 70.0, 71.85),
    ]},
    {id: 'jp', start: 72.2, end: 83.1, headline: {...C.jp, highlight: {start: 74.1, end: 77.1}}, media: [
      v('h8a', 'Road closed by the quake, Japan', 'IT’S TOMORROW NEWS · REPORT', 72.2, 78.4),
      v('h8b', 'Megaquake advisory area, Japan', 'IT’S TOMORROW NEWS · REPORT', 78.4, 83.1),
    ]},
  ],
};

// ================================================================ composition
const kicks = [{at: 0.25, amp: 5}, {at: 75.8, amp: 6}];
const shake = (t: number) => {
  let x = 0;
  let y = 0;
  for (const k of kicks) {
    const q = t - k.at;
    if (q < 0 || q > 0.6) continue;
    const amp = k.amp * Math.exp(-q * 7);
    x += amp * Math.sin(q * 60 + k.at);
    y += amp * Math.cos(q * 51 + k.at);
  }
  return {x, y};
};
const P = (n: string) => `media/photos/${n}.jpg`;
const NATO_EDGE: [string, number][] = [['FI', 10.6], ['EE', 10.7], ['LV', 10.8], ['LT', 10.9], ['PL', 11.0], ['NO', 11.1]];
const SHIPS: LonLat[] = [[30.25, 44.95], [30.05, 44.55], [30.55, 44.4]];
const ANNEXED: LonLat[] = [[37.8, 48.0], [39.3, 48.57], [38.05, 48.3], [37.55, 47.1], [36.8, 46.76], [35.37, 46.85], [33.37, 46.75], [34.1, 44.95], [33.52, 44.6], [35.15, 47.45], [38.9, 47.85]];
const COAST: LonLat[] = [[144.38, 42.98], [145.58, 43.33], [143.2, 42.1], [141.49, 40.51], [141.96, 39.64], [141.15, 41.3]];

export const Ep1222: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = ep1222;
  const t = frame / fps;
  const cam = cameraAt(t, e.camera);
  const c = {cam, t};
  const sh = shake(t);
  const on = (a: number, b: number) => t > a && t < b;
  const flag = (iso: string, at: number, until: number) => (
    <g key={iso + at} opacity={0.9}>
      <FlagSticker {...c} iso={iso} at={at} until={until} />
    </g>
  );

  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px)`, transformOrigin: `50% ${FOCUS.y}px`}}>
        <AbsoluteFill style={{filter: MAP_FILTER}}>
          <Earth1217 cam={cam} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <V2Defs />
          <KitDefs />
          <Borders cam={cam} />

          {/* 1 · Putin grows the army; troops head to bases near NATO's border; "at war with Europe" */}
          {on(2.8, 15.6) ? (
            <>
              <AdversaryFill {...c} iso="RU" at={3.3} until={15.1} />
              {NATO_EDGE.map(([iso, at]) => (
                <AllyFill key={iso} {...c} iso={iso} at={at} until={15.1} />
              ))}
              <Squad {...c} path={[MOSCOW, [32.6, 61.6]]} at={9.2} until={15.0} dur={1.6} count={6} scale={1.1} color="#ffffff" />
              <Squad {...c} path={[[36.4, 56.6], [29.9, 58.3]]} at={9.4} until={15.0} dur={1.5} count={6} scale={1.1} color="#ffffff" />
              <Squad {...c} path={[[34.5, 63.5], [31.0, 64.6]]} at={9.6} until={15.0} dur={1.3} count={5} scale={1.1} color="#ffffff" />
              <Squad {...c} path={[[33.0, 55.2], [28.6, 56.2]]} at={9.8} until={15.0} dur={1.3} count={5} scale={1.1} color="#ffffff" />
              <AttackLine {...c} from={[30.5, 57.2]} to={BERLIN} at={14.25} until={15.0} dur={0.55} bend={0.15} />
              <IconBadges t={t} until={15.0} items={[{icon: 'shield', at: 5.2}, {icon: 'nato', at: 10.6}, {icon: 'fire', at: 14.3, red: true}]} />
            </>
          ) : null}

          {/* 2 · Romania: Russian drones hit three cargo ships in the Black Sea */}
          {on(15.3, 24.6) ? (
            <>
              {flag('RO', 16.9, 24.3)}
              {flag('UA', 17.0, 24.3)}
              <AdversaryFill {...c} iso="RU" at={18.2} until={24.3} />
              <Strikes {...c} kind="drone" from={CRIMEA} to={SHIPS} at={18.6} until={24.2} dur={1.0} stagger={0.3} size={0.7} scale={0.9} splash />
              {SHIPS.map((p, i) => (
                <Unit key={i} {...c} kind="tanker" path={[[p[0] - 0.15, p[1] + 0.05], p]} at={19.3 + i * 0.15} until={24.2} dur={0.6} scale={0.8} burnAt={19.7 + i * 0.3} />
              ))}
              <IconBadges t={t} until={24.2} items={[{icon: 'nato', at: 16.9}, {icon: 'drone', at: 18.6, red: true}, {icon: 'fire', at: 19.9}]} />
            </>
          ) : null}

          {/* 3 · Blackouts across the regions Russia annexed */}
          {on(24.5, 31.0) ? (
            <>
              {flag('UA', 25.7, 30.65)}
              <AdversaryFill {...c} iso="RU" at={27.2} until={30.65} />
              <LightsOut {...c} points={ANNEXED} at={26.0} until={30.6} offAt={28.2} stagger={0.1} />
              <IconBadges t={t} until={30.5} items={[{icon: 'pylon', at: 27.8}, {icon: 'bolt', at: 28.2, red: true}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={[36, 47.5]} to={LONDON} at={30.5} dur={1.0} />
          {/* 4 · Zaluzhnyi quits as ambassador in London */}
          {on(30.9, 39.6) ? (
            <>
              {flag('GB', 31.3, 39.3)}
              {flag('UA', 32.1, 39.3)}
              <AttackLine {...c} from={LONDON} to={KYIV} at={36.4} until={39.2} dur={0.9} color="#ffffff" bend={0.18} />
            </>
          ) : null}

          <TravelStreak {...c} from={LONDON} to={WASHINGTON} at={39.3} dur={1.0} />
          {/* 5 · Top security clearances sold to 1,000+ people */}
          {on(39.6, 51.0) ? (
            <>
              {flag('US', 40.3, 50.7)}
              <SecretPasses {...c} pos={WASHINGTON} at={44.3} until={50.6} count={14} radius={260} />
              <HitRings {...c} pos={WASHINGTON} at={48.2} until={50.6} pin={false} r={110} />
              <IconBadges t={t} until={50.6} items={[{icon: 'gov', at: 41.7}, {icon: 'lock', at: 44.3, red: true}, {icon: 'shield', at: 50.3}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={WASHINGTON} to={BUENOS_AIRES} at={50.6} dur={1.1} />
          {/* 6 · Argentina's Falklands law; an MP rips up the British flag */}
          {on(50.9, 61.8) ? (
            <>
              {flag('AR', 51.7, 61.4)}
              {flag('FK', 54.7, 61.4)}
              <DashedLink {...c} from={BUENOS_AIRES} to={FALKLANDS} at={54.7} until={61.3} color="#FF2E45" bend={0.25} />
              <Calendar {...c} pos={[-48, -42]} at={57.4} until={59.3} fromYear="2026" toYear="1982" flipAt={58.0} scale={1.1} />
              <TornFlag {...c} pos={[-51, -36]} iso="GB" at={59.3} until={61.3} tearAt={59.6} w={170} />
            </>
          ) : null}

          <TravelStreak {...c} from={BUENOS_AIRES} to={SEOUL} at={61.4} dur={1.1} />
          {/* 7 · Trump to Seoul: cut the surplus or US troops leave; plans to meet Kim */}
          {on(61.7, 72.2) ? (
            <>
              {flag('KR', 62.5, 71.8)}
              <Squad {...c} path={[[127.0, 37.0], [130.6, 36.2]]} at={66.2} until={71.7} dur={1.8} count={6} scale={1.1} color="#ffffff" />
              <Squad {...c} path={[[127.3, 37.7], [130.8, 37.6]]} at={66.4} until={71.7} dur={1.8} count={5} scale={1.1} color="#ffffff" />
              <Cash {...c} pos={[128.3, 37.2]} at={67.9} until={69.6} scale={0.9} />
              {flag('KP', 70.4, 71.8)}
              <IconBadges t={t} until={71.7} items={[{icon: 'gov', at: 64.5}, {icon: 'shield', at: 65.8, red: true}]} />
            </>
          ) : null}

          <TravelStreak {...c} from={SEOUL} to={[143.5, 42.5]} at={71.8} dur={1.0} />
          {/* 8 · Japan: 7.2 quake off Hokkaido, megaquake warning, 182 municipalities told to prepare */}
          {on(72.1, 83.4) ? (
            <>
              {flag('JP', 72.9, 83.0)}
              <QuakeRings {...c} pos={EPICENTRE} at={75.8} until={83.0} r={300} />
              {COAST.map((p, i) => (
                <HitRings key={i} {...c} pos={p} at={79.7 + i * 0.12} until={83.0} pin={false} r={70} />
              ))}
              <IconBadges t={t} until={83.0} items={[{icon: 'bolt', at: 75.8, red: true}, {icon: 'shield', at: 82.5}]} />
            </>
          ) : null}
        </svg>

        {/* ---------- pins and round flags (HTML layer) ---------- */}
        <Pin {...c} pos={[-77.02, 38.89]} title="JUSTICE DEPARTMENT" sub="WASHINGTON" at={41.7} until={44.2} />
        <RoundFlag {...c} iso="US" name="US NAVY" pos={[-75.0, 37.4]} at={43.0} until={46.0} />
        <Pin {...c} pos={BUENOS_AIRES} title="ARGENTINE CONGRESS" sub="BUENOS AIRES" at={53.3} until={57.3} />
        <Pin {...c} pos={FALKLANDS} title="FALKLAND ISLANDS" sub="BRITISH TERRITORY" at={54.9} until={59.2} left />
        <RoundFlag {...c} iso="FK" name="FALKLANDS" pos={[-55.6, -50.6]} at={54.7} until={61.3} />
        <RoundFlag {...c} iso="US" name="US TROOPS" pos={[127.0, 36.97]} at={65.8} until={68.0} />
        <Pin {...c} pos={EPICENTRE} title="EPICENTRE" sub="OFF HOKKAIDO" at={77.9} until={80.4} left />
        <Pin {...c} pos={[142.2, 40.3]} title="182 MUNICIPALITIES" sub="TOLD TO PREPARE" at={80.5} until={83.0} left />
        {/* ---------- portraits ---------- */}
        {on(2.8, 8.4) ? <MapPortrait {...c} pos={[52, 52]} src={P('putin')} name="Vladimir Putin" role="Russia's president" at={3.3} until={8.0} side="right" /> : null}
        {on(31.5, 35.2) ? <MapPortrait {...c} pos={[30.5, 49.5]} src={P('zelensky')} name="Volodymyr Zelensky" at={32.1} until={34.8} side="right" /> : null}
        {on(34.5, 39.6) ? <MapPortrait {...c} pos={[-2.0, 49.8]} src={P('zaluzhnyi')} name="Valerii Zaluzhnyi" role="Quit as UK envoy" at={35.0} until={39.2} side="left" /> : null}
        {on(62.5, 67.6) ? <MapPortrait {...c} pos={[123.2, 35.6]} src={P('trump')} name="Donald Trump" at={63.1} until={67.2} side="left" /> : null}
        {on(69.8, 72.2) ? <MapPortrait {...c} pos={[125.2, 39.4]} src={P('kim')} name="Kim Jong-un" at={70.4} until={71.8} side="left" /> : null}
        <EdgePulse t={t} at={14.3} dur={1.2} strength={0.4} />
        <EdgePulse t={t} at={75.8} dur={1.4} strength={0.5} />
      </AbsoluteFill>

      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <HookTrio t={t} from={0} until={HOOK_END} />
      <FollowEnd t={t} commentAt={86.3} followAt={86.9} tapAt={87.5} until={END + 0.5} />
      {t < ASK_AT - 0.1 ? <Captions t={t} words={e.words} /> : null}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
    </AbsoluteFill>
  );
};
