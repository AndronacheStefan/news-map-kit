import React from 'react';
import {Composition} from 'remotion';
import {Episode} from './Episode';
import {styleTest} from './episodes/style-test';
import {ww3Demo} from './episodes/ww3-demo';
import {mediaDemo} from './episodes/media-demo';
import {ep20261211} from './episodes/2026-12-11';
import {ep20261212} from './episodes/2026-12-12';
import {ep20261213} from './episodes/2026-12-13';
import {ep20261213Short} from './episodes/2026-12-13-short';
import type {Episode as EpisodeData} from './lib/types';
import {ACTION_TEST_SECONDS, ActionTest} from './lab/ActionTest';
import {ACTION_TEST2_SECONDS, ActionTest2} from './lab/ActionTest2';
import {Ep1214, EP1214_PREVIEW_SECONDS, EP1214_SECONDS} from './lab/Ep1214';
import {Ep1215, EP1215_PREVIEW_SECONDS, EP1215_SECONDS} from './lab/Ep1215';
import {V2Demo, V2_DEMO_SECONDS} from './lab/V2Demo';
import {V2People, V2_PEOPLE_SECONDS} from './lab/V2People';
import {Ep1215V2, EP1215V2_SECONDS} from './lab/Ep1215V2';
import {Ep1215Top, EP1215TOP_SECONDS} from './lab/Ep1215Top';
import {Hook1216, HOOK1216_SECONDS} from './lab/Hook1216';
import {Ep1216, EP1216_SECONDS} from './lab/Ep1216';
import {Cover1216} from './lab/Cover1216';
import {Ep1217, EP1217_SECONDS} from './lab/Ep1217';
import {Ep1218, EP1218_SECONDS} from './lab/Ep1218';
import {Ep1219, EP1219_SECONDS} from './lab/Ep1219';
import {Ep1220, EP1220_SECONDS} from './lab/Ep1220';
import {Ep1221, EP1221_SECONDS} from './lab/Ep1221';
import {Ep1222, EP1222_SECONDS} from './lab/Ep1222';
import {WarKitTest, WARKIT_SECONDS} from './lab/WarKitTest';

const FPS = 30;

export const Root: React.FC = () => (
  <>
    <Composition
      id="StyleTest"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(styleTest.duration * FPS)}
      defaultProps={{episode: styleTest}}
    />
    <Composition
      id="WW3Demo"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(ww3Demo.duration * FPS)}
      defaultProps={{episode: ww3Demo}}
    />
    <Composition
      id="MediaDemo"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(mediaDemo.duration * FPS)}
      defaultProps={{episode: mediaDemo}}
    />
    <Composition
      id="Ep20261211"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(ep20261211.duration * FPS)}
      defaultProps={{episode: ep20261211}}
    />
    <Composition
      id="Ep20261212"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(ep20261212.duration * FPS)}
      defaultProps={{episode: ep20261212}}
    />
    <Composition
      id="Ep20261213"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(ep20261213.duration * FPS)}
      defaultProps={{episode: ep20261213}}
    />
    <Composition
      id="Ep20261213Short"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(ep20261213Short.duration * FPS)}
      defaultProps={{episode: ep20261213Short}}
    />
    {/* LAB: action-graphics test scene, not used by episodes until approved */}
    <Composition id="ActionTest" component={ActionTest} width={1080} height={1920} fps={FPS} durationInFrames={ACTION_TEST_SECONDS * FPS} />
    <Composition id="ActionTest2" component={ActionTest2} width={1080} height={1920} fps={FPS} durationInFrames={ACTION_TEST2_SECONDS * FPS} />
    {/* TEST EPISODE 14 Dec (new structure + lab animations), not in the skill until approved */}
    <Composition id="Ep1214Preview" component={Ep1214} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1214_PREVIEW_SECONDS * FPS)} />
    <Composition id="Ep1214" component={Ep1214} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1214_SECONDS * FPS)} />
    <Composition id="Ep1215Preview" component={Ep1215} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1215_PREVIEW_SECONDS * FPS)} />
    <Composition id="Ep1215" component={Ep1215} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1215_SECONDS * FPS)} />
    {/* V2 LAB: reference-matched rules demo (skill desanta-news-video-v2) */}
    <Composition id="V2Demo" component={V2Demo} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(V2_DEMO_SECONDS * FPS)} />
    <Composition id="V2People" component={V2People} width={1080} height={1920} fps={FPS} durationInFrames={V2_PEOPLE_SECONDS * FPS} />
    <Composition id="Ep1215V2" component={Ep1215V2} width={1080} height={1920} fps={FPS} durationInFrames={EP1215V2_SECONDS * FPS} />
    <Composition id="Ep1215Top" component={Ep1215Top} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1215TOP_SECONDS * FPS)} />
    <Composition id="Ep1217" component={Ep1217} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1217_SECONDS * FPS)} />
    <Composition id="WarKitTest" component={WarKitTest} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(WARKIT_SECONDS * FPS)} />
    <Composition id="Ep1219" component={Ep1219} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1219_SECONDS * FPS)} />
    <Composition id="Ep1220" component={Ep1220} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1220_SECONDS * FPS)} />
    <Composition id="Ep1221" component={Ep1221} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1221_SECONDS * FPS)} />
    <Composition id="Ep1222" component={Ep1222} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1222_SECONDS * FPS)} />
    <Composition id="Ep1218" component={Ep1218} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1218_SECONDS * FPS)} />
    <Composition id="Cover1216" component={Cover1216} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="Ep1216"component={Ep1216} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(EP1216_SECONDS * FPS)} />
    <Composition id="Hook1216" component={Hook1216} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(HOOK1216_SECONDS * FPS)} />
    {/* Real editions: add src/episodes/<date>.ts and pass it here (or via --props). */}
    <Composition
      id="Episode"
      component={Episode}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={Math.round(styleTest.duration * FPS)}
      defaultProps={{episode: styleTest}}
      calculateMetadata={({props}) => ({durationInFrames: Math.round((props.episode as EpisodeData).duration * FPS)})}
    />
  </>
);
