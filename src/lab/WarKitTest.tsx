/** Short silent test of the war kit on this week's reported stories (720p, not for posting). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {FONT, useFonts} from '../components/fonts';
import {cameraAt, H, W} from '../lib/geo';
import {visible} from '../lib/anim';
import type {CameraKey, LonLat} from '../lib/types';
import {AdversaryFill, FlagSticker, TravelStreak, V2Defs} from '../v2/Treatments';
import {AllyFill} from './Hook1216';
import {Borders, Earth1217, MAP_FILTER} from './Look1217';
import {AttackLine, KitDefs, Squad, Strikes, Submarine, Unit, FrontZone, HitRings} from './WarKit';

const KYIV: LonLat = [30.52, 50.45];
const BRYANSK: LonLat = [34.36, 53.24];
const POKROVSK: LonLat = [37.18, 48.28];
const JAZAN: LonLat = [42.56, 16.89];
const SAADA: LonLat = [43.9, 16.1];
const GITMO: LonLat = [-75.13, 19.95];
const SUB: LonLat = [129.9, 39.4];

const S = [
  {a: 0.0, b: 4.4, label: 'KYIV', lon: 32.4, lat: 48.6, span: 17.5},
  {a: 5.2, b: 9.4, label: 'POKROVSK FRONT', lon: 36.9, lat: 48.1, span: 6.6},
  {a: 10.4, b: 14.8, label: 'STRAIT OF HORMUZ', lon: 57.1, lat: 25.6, span: 8.2},
  {a: 15.7, b: 19.5, label: 'JAZAN, SAUDI ARABIA', lon: 44.6, lat: 21.6, span: 29},
  {a: 20.9, b: 24.6, label: 'GUANTANAMO BAY', lon: -77.3, lat: 22.6, span: 13.5},
  {a: 26.0, b: 29.6, label: 'NORTH KOREA', lon: 128.2, lat: 39.4, span: 11},
];
export const WARKIT_SECONDS = 29.6;
const CAMERA: CameraKey[] = S.flatMap((s) => [
  {t: s.a, lon: s.lon, lat: s.lat, span: s.span},
  {t: s.b, lon: s.lon, lat: s.lat, span: s.span * 0.93},
]);
const at = (t: number, i: number) => t > S[i].a - 0.8 && t < S[i].b + 0.4;

export const WarKitTest: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / useVideoConfig().fps;
  const cam = cameraAt(t, CAMERA);
  const c = {cam, t};
  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{filter: MAP_FILTER}}>
        <Earth1217 cam={cam} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <V2Defs />
        <KitDefs />
        <Borders cam={cam} />

        {/* Kyiv: flag on Ukraine, Russia red, occupied land tinted red, rings on Kyiv */}
        {at(t, 0) ? (
          <>
            <AdversaryFill {...c} iso="RU" at={0} until={4.4} />
            <g opacity={0.9}><FlagSticker {...c} iso="UA" at={0.1} until={4.4} /></g>
            <FrontZone {...c} at={0.5} until={4.4} />
            <Strikes {...c} from={BRYANSK} to={[KYIV, [30.9, 50.2], [30.15, 50.7]]} at={0.6} until={4.4} dur={1.15} size={0.85} scale={1.15} />
            <HitRings {...c} pos={KYIV} at={1.75} until={4.4} />
          </>
        ) : null}

        {/* ground war around Pokrovsk */}
        {at(t, 1) ? (
          <>
            <AdversaryFill {...c} iso="RU" at={4.8} until={9.4} />
            <g opacity={0.9}><FlagSticker {...c} iso="UA" at={4.6} until={9.4} /></g>
            <FrontZone {...c} at={4.9} until={9.4} />
            <HitRings {...c} pos={POKROVSK} at={6.4} until={9.4} />
            <Unit {...c} kind="tank" path={[[39.25, 48.75], [38.5, 48.6], [37.75, 48.42]]} at={5.6} until={9.4} dur={3.2} scale={1.35} />
            <Unit {...c} kind="tank" path={[[39.45, 48.35], [38.5, 48.1], [37.55, 48.0]]} at={5.8} until={9.4} dur={3.2} scale={1.35} />
            <Squad {...c} path={[[34.9, 48.3], [36.35, 48.35]]} at={5.7} until={9.4} dur={3} count={6} scale={1.5} />
          </>
        ) : null}

        {/* Hormuz: Iran red, US ships and jets, tanker on fire */}
        <TravelStreak {...c} from={POKROVSK} to={[56.4, 26.4]} at={9.5} dur={0.9} />
        {at(t, 2) ? (
          <>
            <AdversaryFill {...c} iso="IR" at={10.2} until={14.8} />
            <HitRings {...c} pos={[57.1, 25.7]} at={12.4} until={14.8} pin={false} />
            <Unit {...c} kind="warship" path={[[60.4, 24.1], [58.5, 24.45]]} at={10.4} until={14.8} dur={4} scale={1.35} />
            <Unit {...c} kind="warship" path={[[60.2, 23.3], [58.9, 23.85]]} at={10.6} until={14.8} dur={4} scale={1.15} />
            <Unit {...c} kind="tanker" path={[[55.6, 26.3], [56.6, 26.25], [57.1, 25.7]]} at={10.5} until={14.8} dur={1.9} scale={1.05} burnAt={12.4} />
            <Unit {...c} kind="jet" path={[[60.8, 23.0], [59.0, 24.95], [57.3, 25.0]]} at={12.6} until={14.8} dur={2.3} scale={1.35} />
            <Unit {...c} kind="jet" path={[[61.3, 23.5], [59.6, 25.3], [58.1, 25.25]]} at={12.75} until={14.8} dur={2.3} scale={1.15} />
          </>
        ) : null}

        {/* Jazan: flag on Saudi Arabia, rings on Jazan */}
        {at(t, 3) ? (
          <>
            <g opacity={0.9}><FlagSticker {...c} iso="SA" at={15.2} until={19.5} /></g>
            <AdversaryFill {...c} iso="YE" at={15.5} until={19.5} />
            <Strikes {...c} from={SAADA} to={[JAZAN]} at={16.1} until={19.5} dur={1.1} size={0.95} scale={1.1} arc={0.9} />
            <HitRings {...c} pos={JAZAN} at={17.25} until={19.5} />
          </>
        ) : null}

        {/* Guantanamo: US troops to the base (a plan: white line, nothing explodes) */}
        <TravelStreak {...c} from={JAZAN} to={GITMO} at={19.6} dur={1.2} />
        {at(t, 4) ? (
          <>
            <g opacity={0.9}><FlagSticker {...c} iso="CU" at={20.6} until={24.6} /></g>
            <AllyFill {...c} iso="US" at={20.7} until={24.6} />
            <AttackLine {...c} from={[-81.2, 26.2]} to={GITMO} at={21.2} until={24.6} color="#ffffff" />
            <Unit {...c} kind="jet" path={[[-81.2, 26.2], [-77.5, 23.9], [-75.4, 20.7]]} at={21.5} until={24.6} dur={2.6} scale={1.25} />
            <Squad {...c} path={[[-77.3, 20.75], [-76.0, 20.35]]} at={23.0} until={24.6} dur={1.5} count={4} scale={1.25} />
          </>
        ) : null}

        {/* North Korea: missile into the sea + submarine */}
        {at(t, 5) ? (
          <>
            <AdversaryFill {...c} iso="KP" at={25.7} until={29.6} />
            <Strikes {...c} from={[125.4, 39.9]} to={[[123.6, 38.6]]} at={26.5} until={29.6} dur={1.2} size={0.9} scale={1.1} arc={0.9} splash />
            <Submarine {...c} path={[SUB, [131.8, 38.9]]} at={26.3} until={29.6} dur={3.2} scale={1.25} />
          </>
        ) : null}
      </svg>
      <Vignettes />
      {S.map((s) => {
        const a = visible(t, s.a + 0.1, s.b - 0.1);
        return a > 0 ? (
          <div key={s.label} style={{position: 'absolute', top: 262, width: W, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 48, color: '#fff', opacity: a, textShadow: '0 3px 12px rgba(0,0,0,.9)'}}>
            {s.label}
          </div>
        ) : null;
      })}
    </AbsoluteFill>
  );
};
