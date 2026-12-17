import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface MotionStat {
  wordIdx: number;
  num: number | null;
  valueText: string;
  label: string;
  icon: string;
  accent: string;
  layout?: 'left' | 'right' | 'top';
}

export interface MotionDuel {
  leftWordIdx: number;
  leftNumWordIdx: number;
  rightWordIdx: number;
  rightNumWordIdx: number;
  leftName: string;
  rightName: string;
  valA: number;
  valB: number;
  suffix?: string;
  metric?: string;
  leftImageUrl?: string;
  rightImageUrl?: string;
}

export interface ClipPayload {
  id: number;
  duration: number;
  subtitle: string;
  headline?: string;
  category?: string;
  role?: string;
  entityName?: string;
  imageDataUrl?: string;
  voiceoverDataUrl?: string;
  stats?: MotionStat[];
  duels?: MotionDuel[];
}

export interface MotionProps {
  clips: ClipPayload[];
  fps: number;
  actuFootLogoDataUrl?: string;
}

const ClipScene: React.FC<{ clip: ClipPayload; actuFootLogoDataUrl?: string }> = ({ clip, actuFootLogoDataUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = frame / fps;
  const words = (clip.subtitle || '').trim().split(/\s+/).filter(Boolean);
  const totalWords = Math.max(1, words.length);
  const speechWin = Math.max(0.4, clip.duration - 0.18);
  const activeWord = Math.min(totalWords - 1, Math.floor((elapsed / speechWin) * totalWords));

  const duels = clip.duels || [];
  const stats = clip.stats || [];
  const duel = duels[0];

  const cardEnter = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0B0F14', fontFamily: 'Inter, system-ui, sans-serif', color: '#fff' }}>
      {clip.voiceoverDataUrl ? <Audio src={clip.voiceoverDataUrl} /> : null}
      {clip.imageDataUrl ? (
        <Img
          src={clip.imageDataUrl}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'blur(42px) brightness(0.32) saturate(1.25)',
            transform: 'scale(1.15)',
          }}
        />
      ) : null}

      {/* Top Category Badge */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: '50%',
          transform: `translateX(-50%) rotate(-1.8deg) scale(${cardEnter})`,
          backgroundColor: clip.role === 'cta' || clip.category === 'autre' ? '#F2A93B' : '#B51740',
          color: clip.role === 'cta' || clip.category === 'autre' ? '#0B0F14' : '#FFFFFF',
          padding: '10px 32px',
          borderRadius: 12,
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 1.5,
          boxShadow: '0 12px 28px rgba(0,0,0,0.6)',
        }}
      >
        {(clip.category || 'ACTU').toUpperCase()}
      </div>

      {/* Duel Layout vs Standard/Motion Showcase */}
      {duel ? (
        <DuelOverlay duel={duel} clip={clip} frame={frame} fps={fps} elapsed={elapsed} totalWords={totalWords} speechWin={speechWin} />
      ) : (
        <ShowcaseOverlay stats={stats} clip={clip} frame={frame} fps={fps} elapsed={elapsed} totalWords={totalWords} speechWin={speechWin} />
      )}

      {/* Actu Foot YouTube End-Card on CTA */}
      {clip.role === 'cta' && /lien\s+en\s+bio|youtube|actu\s+foot/i.test(clip.subtitle || '') ? (
        <ActuFootBanner elapsed={elapsed} logo={actuFootLogoDataUrl} />
      ) : null}

      {/* Kinetic Word-by-Word Subtitles */}
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          left: 48,
          right: 48,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 14px',
          textAlign: 'center',
          fontSize: 48,
          fontWeight: 900,
          lineHeight: 1.24,
          textShadow: '0 4px 18px rgba(0,0,0,0.9)',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        {words.slice(Math.max(0, activeWord - 3), activeWord + 4).map((w, idx) => {
          const realIdx = Math.max(0, activeWord - 3) + idx;
          const isCur = realIdx === activeWord;
          return (
            <span key={realIdx} style={{ color: isCur ? '#F2A93B' : '#FFFFFF' }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const DuelOverlay: React.FC<{ duel: MotionDuel; clip: ClipPayload; frame: number; fps: number; elapsed: number; totalWords: number; speechWin: number }> = ({
  duel, clip, fps, elapsed, totalWords, speechWin,
}) => {
  const triggerR = Math.max(0.35, (duel.rightWordIdx / totalWords) * speechWin - 0.18);
  const showRight = elapsed >= triggerR;
  const shiftP = showRight ? spring({ frame: Math.round((elapsed - triggerR) * fps), fps, config: { damping: 14 } }) : 0;
  const leftX = interpolate(shiftP, [0, 1], [325, 88]);
  const cntL = Math.round(duel.valA * Math.min(1, elapsed / 0.5));
  const cntR = showRight ? Math.round(duel.valB * Math.min(1, (elapsed - triggerR) / 0.45)) : 0;
  const ratio = duel.valA / Math.max(1, duel.valA + duel.valB);

  return (
    <>
      <div style={{ position: 'absolute', top: 270, left: leftX, width: 430, textAlign: 'center' }}>
        <div style={{ width: 430, height: 500, borderRadius: 28, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.28)', boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
          {(duel.leftImageUrl || clip.imageDataUrl) ? <Img src={duel.leftImageUrl || clip.imageDataUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        </div>
        <div style={{ fontSize: 118, fontWeight: 900, marginTop: 18 }}>{cntL}{duel.suffix || ''}</div>
        <div style={{ display: 'inline-block', backgroundColor: '#E11D48', padding: '8px 26px', borderRadius: 10, fontSize: 30, fontWeight: 900 }}>{duel.leftName}</div>
      </div>

      {showRight ? (
        <div style={{ position: 'absolute', top: 270, left: 562, width: 430, textAlign: 'center', transform: `scale(${shiftP})` }}>
          <div style={{ width: 430, height: 500, borderRadius: 28, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.28)', backgroundColor: '#1E293B', boxShadow: '0 20px 40px rgba(0,0,0,0.7)' }}>
            {duel.rightImageUrl ? <Img src={duel.rightImageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
          </div>
          <div style={{ fontSize: 118, fontWeight: 900, marginTop: 18 }}>{cntR}{duel.suffix || ''}</div>
          <div style={{ display: 'inline-block', backgroundColor: '#1E293B', padding: '8px 26px', borderRadius: 10, fontSize: 30, fontWeight: 900 }}>{duel.rightName}</div>
        </div>
      ) : null}

      {showRight ? (
        <div style={{ position: 'absolute', top: 1045, left: 88, right: 88, height: 22, borderRadius: 11, backgroundColor: '#1E293B', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.2)' }}>
          <div style={{ width: `${Math.round(ratio * 100 * shiftP)}%`, height: '100%', backgroundColor: '#E11D48' }} />
        </div>
      ) : null}
    </>
  );
};

const ShowcaseOverlay: React.FC<{ stats: MotionStat[]; clip: ClipPayload; frame: number; fps: number; elapsed: number; totalWords: number; speechWin: number }> = ({
  stats, clip, fps, elapsed, totalWords, speechWin,
}) => {
  const hasStats = stats.length > 0;
  return (
    <>
      <div style={{
        position: 'absolute',
        top: hasStats ? 250 : 250,
        left: hasStats ? 52 : 140,
        width: hasStats ? 416 : 800,
        height: hasStats ? 555 : 710,
        borderRadius: 28,
        overflow: 'hidden',
        border: '3px solid rgba(255,255,255,0.25)',
        boxShadow: '0 22px 44px rgba(0,0,0,0.72)',
      }}>
        {clip.imageDataUrl ? <Img src={clip.imageDataUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + elapsed * 0.015})` }} /> : null}
      </div>

      {hasStats ? (
        <div style={{ position: 'absolute', top: 260, left: 492, width: 528, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {stats.map((st, idx) => {
            const trig = idx === 0 ? 0.15 : Math.max(0.2, (st.wordIdx / totalWords) * speechWin - 0.5);
            if (elapsed < trig) return null;
            const s = spring({ frame: Math.round((elapsed - trig) * fps), fps, config: { damping: 13, stiffness: 150 } });
            return (
              <div key={idx} style={{
                transform: `scale(${s})`,
                backgroundColor: 'rgba(11,19,34,0.93)',
                borderLeft: `10px solid ${st.accent}`,
                borderRadius: 20,
                padding: '18px 22px',
                border: `2px solid ${st.accent}`,
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}>
                <div style={{ fontSize: 44 }}>{st.icon}</div>
                <div>
                  <div style={{ fontSize: 40, fontWeight: 900 }}>{`${(st as any).prefix || ''}${st.valueText}${(st as any).suffix || ''}`}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: st.accent }}>{st.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </>
  );
};

const ActuFootBanner: React.FC<{ elapsed: number; logo?: string }> = ({ elapsed, logo }) => {
  if (elapsed < 1.2) return null;
  const sub = elapsed > 2.2;
  return (
    <div style={{
      position: 'absolute',
      top: 1215,
      left: 110,
      right: 110,
      height: 146,
      borderRadius: 73,
      backgroundColor: 'rgba(11,15,24,0.95)',
      border: '2px solid rgba(255,255,255,0.25)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      justifyContent: 'space-between',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {logo ? <Img src={logo} style={{ width: 98, height: 98, borderRadius: 49, border: '4px solid #FF0000' }} /> : null}
        <div>
          <div style={{ fontSize: 32, fontWeight: 900 }}>ACTU FOOT</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#F2A93B' }}>YOUTUBE • LIEN EN BIO 🔗</div>
        </div>
      </div>
      <div style={{
        backgroundColor: sub ? '#27272A' : '#FF0000',
        padding: '16px 28px',
        borderRadius: 36,
        fontSize: 24,
        fontWeight: 900,
      }}>
        {sub ? '✓ ABONNÉ 🔔' : "▶ S'ABONNER 🔔"}
      </div>
    </div>
  );
};

export const SportCadreMotion: React.FC<MotionProps> = ({ clips, fps, actuFootLogoDataUrl }) => {
  let cursor = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0B0F14' }}>
      {clips.map((c, idx) => {
        const durFrames = Math.max(15, Math.round(Math.max(0.5, c.duration || 4) * fps));
        const from = cursor;
        cursor += durFrames;
        return (
          <Sequence key={c.id || idx} from={from} durationInFrames={durFrames}>
            <ClipScene clip={c} actuFootLogoDataUrl={actuFootLogoDataUrl} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
