import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {OpenerTitle, OutroCard, ReviewBadge, SafeGuide, Vignettes} from './components/Brand';
import {Captions} from './components/Captions';
import {StoryCards} from './components/Cards';
import {CountryLayer} from './components/FlatMap';
import {Earth} from './components/Globe';
import {Markers} from './components/Markers';
import {Overlays} from './components/Overlays';
import {shakeAt, War} from './components/War';
import {useFonts} from './components/fonts';
import {cameraAt} from './lib/geo';
import type {Episode as EpisodeData} from './lib/types';

export const Episode: React.FC<{episode: EpisodeData; safeGuide?: boolean}> = ({episode: e, safeGuide}) => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps - (e.audioDelay ?? 0);
  const cam = cameraAt(t, e.camera);
  const shake = shakeAt(t, e.markers);
  const pins = e.openerPins.map((pos, i) => ({pos, at: 0.35 + i * 0.22}));

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${shake.x}px, ${shake.y}px) scale(${shake.x || shake.y ? 1.02 : 1})`}}>
        <Earth cam={cam} t={t} pins={t < e.openerEnd + 1 ? pins : []} />
        <CountryLayer cam={cam} t={t} markers={e.markers} />
        <War cam={cam} t={t} markers={e.markers} />
        <Markers cam={cam} t={t} markers={e.markers} fps={fps} />
      </AbsoluteFill>
      <Vignettes />
      {e.stories.map((s) => (
        <StoryCards key={s.id} s={s} t={t} />
      ))}
      {e.hideOpenerTitle ? null : <OpenerTitle t={t} end={e.openerEnd} date={e.date} />}
      <Overlays t={t} overlays={e.overlays ?? []} />
      <OutroCard t={t} start={e.outroStart} />
      <Captions t={t} words={e.words} />
      {e.reviewCut ? <ReviewBadge /> : null}
      {safeGuide ? <SafeGuide /> : null}
      {e.audio ? <Audio src={staticFile(e.audio)} /> : null}
    </AbsoluteFill>
  );
};
