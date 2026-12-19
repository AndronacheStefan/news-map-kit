// Cover / thumbnail for the 16 Dec 2026 video: globe (US blue, Russia red), big title, Trump + Putin cut-out.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Vignettes} from '../components/Brand';
import {Earth} from '../components/Globe';
import {FONT, useFonts} from '../components/fonts';
import {cameraAt, H, W} from '../lib/geo';
import {AdversaryFill, V2Defs} from '../v2/Treatments';
import {AllyFill} from './Hook1216';

const T = 5; // fully faded-in state of the fills
const cam = cameraAt(0, [{t: 0, lon: -62, lat: 50, span: 122}]);

export const Cover1216: React.FC = () => {
  useFonts();
  const w = 1560;
  const h = w * (800 / 1200);
  return (
    <AbsoluteFill style={{background: '#03050b'}}>
      <AbsoluteFill style={{filter: 'saturate(0.89) brightness(0.89) contrast(1.08)'}}>
        <Earth cam={cam} t={T} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <filter id="lab-blur6" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        <V2Defs />
        <AllyFill cam={cam} t={T} iso="US" at={0} until={99} />
        <AdversaryFill cam={cam} t={T} iso="RU" at={0} until={99} />
      </svg>
      <Vignettes />
      {/* bottom fade so the people read */}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, #000 0%, rgba(0,0,0,.85) 22%, rgba(0,0,0,0) 48%)'}} />
      {/* title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center'}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, lineHeight: 1, letterSpacing: -3, color: '#fff', textShadow: '0 8px 36px rgba(0,0,0,.9)'}}>TRUMP</div>
        <div style={{display: 'inline-block', marginTop: 18, background: '#D7102E', color: '#fff', fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, lineHeight: 1, padding: '10px 30px 18px', boxShadow: '0 14px 50px rgba(215,16,46,.6)'}}>SHOCKED</div>
        <div style={{marginTop: 26, fontFamily: FONT.sans, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.95)'}}>THE ENTIRE WEST</div>
      </div>
      {/* Trump + Putin, close to camera */}
      <div
        style={{
          position: 'absolute',
          left: (1080 - w) / 2,
          top: 1900 - h,
          width: w,
          height: h,
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)',
          maskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 0%, #000 20%)',
        }}
      >
        <Img src={staticFile('media/photos/hook1216/trump-putin-cut.png')} style={{width: w, height: h, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.7)) contrast(1.08)'}} />
      </div>
    </AbsoluteFill>
  );
};
