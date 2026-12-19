/** LAB: 5 s demo of people on screen (v2 people-photos.md). Silent, illustrative layout only: no event is claimed. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Earth} from '../components/Globe';
import {useFonts} from '../components/fonts';
import {cameraAt, H, W} from '../lib/geo';
import type {CameraKey, LonLat} from '../lib/types';
import {FlagPole, MapPortrait, V2Defs, AdversaryFill, FlagSticker} from '../v2/Treatments';

export const V2_PEOPLE_SECONDS = 5;
const WASHINGTON: LonLat = [-77.04, 38.9];
const MOSCOW: LonLat = [37.62, 55.75];
const CAMERA: CameraKey[] = [
  {t: 0, lon: -94, lat: 38, span: 70},
  {t: 1.9, lon: -92, lat: 38, span: 66},
  {t: 3.05, lon: 40, lat: 54, span: 46},
  {t: 5, lon: 41, lat: 54, span: 42},
];

export const V2People: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = cameraAt(t, CAMERA);
  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{filter: 'saturate(0.8) brightness(0.8) contrast(1.08)'}}>
        <Earth cam={cam} t={t} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <V2Defs />
        <FlagSticker cam={cam} t={t} iso="US" at={0.15} until={2.3} />
        <AdversaryFill cam={cam} t={t} iso="RU" at={3.2} />
        
      </svg>
      <FlagPole cam={cam} t={t} iso="US" name="UNITED STATES" pos={[-100, 38]} at={0.25} until={2.3} />
      <FlagPole cam={cam} t={t} iso="RU" name="RUSSIA" pos={[58, 56]} at={3.3} side="right" />
      <MapPortrait cam={cam} t={t} pos={WASHINGTON} src="media/photos/trump.jpg" name="Donald Trump" role="US PRESIDENT" at={0.55} until={2.3} size={1.7} />
      <MapPortrait cam={cam} t={t} pos={MOSCOW} src="media/photos/putin.jpg" name="Vladimir Putin" role="RUSSIAN PRESIDENT" at={3.5} side="right" size={1.7} />
      <Vignettes />
    </AbsoluteFill>
  );
};