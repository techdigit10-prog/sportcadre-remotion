import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface MotionStat {
  wordIdx: number;
  num: number | null;
  valueText: string;
  label: string;
  icon: string;
  accent: string;
  prefix?: string;
  suffix?: string;
  layout?: 'left' | 'right' | 'top';
  wikiQuery?: string;
  thumbDataUrl?: string;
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
  isInt?: boolean;
  suffix?: string;
  metric?: string;
  leftImageUrl?: string;
  rightImageUrl?: string;
}

export interface ClipDirection {
  stylePreset?: 'breaking_news' | 'mercato_radar' | 'clash_duel' | 'stat_lab' | 'tactical_clean' | 'blueprint_tactical';
  entrance?: 'slam' | 'slide_skew' | 'zoom_punch' | 'flip_card' | 'curtain';
  cameraMove?: 'ken_burns_in' | 'ken_burns_out' | 'pan_left' | 'pan_right' | 'pulse_zoom';
  transition?: 'whip_left' | 'flash_cut' | 'wipe_angle' | 'fade_zoom' | 'circle_wipe';
  layoutHint?: 'auto' | 'top_2x2' | 'split_left' | 'split_right';
  primaryColor?: string;
  secondaryColor?: string;
  accentWords?: string[];
  tiltDeg?: number;
}

export interface VoiceCallout {
  text: string;
  wordIdx: number;
  emoji?: string;
}

export interface PitchPlayer {
  name: string;
  line: 'GK' | 'DEF' | 'MID' | 'ATT';
  wordIdx?: number;
  number?: string;
}

export interface TacticalPitchData {
  formation: string;
  title?: string;
  players: PitchPlayer[];
  opponent?: string;
  opponentLogoDataUrl?: string;
  dateLabel?: string;
}

export interface MatchupData {
  teamA: string;
  teamB: string;
  teamALogoDataUrl?: string;
  teamBLogoDataUrl?: string;
  competition?: string;
  dateLabel?: string;
  stadium?: string;
  teamAWordIdx?: number;
  teamBWordIdx?: number;
  dateWordIdx?: number;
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
  extraImageDataUrls?: string[];
  voiceoverDataUrl?: string;
  stats?: MotionStat[];
  duels?: MotionDuel[];
  direction?: ClipDirection;
  pitch?: TacticalPitchData;
  matchup?: MatchupData;
  callouts?: VoiceCallout[];
  mentionedPlayers?: { name: string; status: 'ABSENT' | 'CITÉ'; wordIdx: number }[];
  stickers?: { emoji: string; label: string; color: string; wordIdx: number }[];
  stickerMode?: 'auto' | 'only' | 'off';
  stickerShowText?: boolean;
}

export interface MotionProps {
  clips: ClipPayload[];
  fps: number;
  actuFootLogoDataUrl?: string;
}

const isValidHex = (h?: string) => Boolean(h && /^#[0-9a-fA-F]{6}$/.test(h));
const hexToGlow = (hex: string, alpha = 0.40) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};
const isLightHex = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 165;
};

const getTheme = (category?: string, role?: string, dir?: ClipDirection) => {
  const c = (category || '').toLowerCase();
  let base = { primary: '#B51740', secondary: '#5CC8FF', glow: 'rgba(181,23,64,0.40)', textOnPrimary: '#FFFFFF' };
  if (role === 'cta') base = { primary: '#FF2D55', secondary: '#F2A93B', glow: 'rgba(255,45,85,0.42)', textOnPrimary: '#FFFFFF' };
  else if (c.includes('transfert') || c.includes('mercato')) base = { primary: '#10B981', secondary: '#C9FF3D', glow: 'rgba(16,185,129,0.38)', textOnPrimary: '#061510' };
  else if (c.includes('hook') || c.includes('duel') || c.includes('clash')) base = { primary: '#E11D48', secondary: '#F2A93B', glow: 'rgba(225,29,72,0.42)', textOnPrimary: '#FFFFFF' };
  else if (c.includes('autre') || c.includes('info')) base = { primary: '#F2A93B', secondary: '#5CC8FF', glow: 'rgba(242,169,59,0.36)', textOnPrimary: '#0B0F14' };

  if (dir && isValidHex(dir.primaryColor)) {
    base.primary = dir.primaryColor!;
    base.glow = hexToGlow(dir.primaryColor!, 0.42);
    base.textOnPrimary = isLightHex(dir.primaryColor!) ? '#071018' : '#FFFFFF';
  }
  if (dir && isValidHex(dir.secondaryColor)) {
    base.secondary = dir.secondaryColor!;
  }
  return base;
};

const getEntranceTransform = (entrance: ClipDirection['entrance'], s: number) => {
  switch (entrance) {
    case 'slam':
      return `translateY(${interpolate(s, [0, 1], [-110, 0])}px) scale(${interpolate(s, [0, 0.75, 1], [1.10, 0.96, 1])})`;
    case 'slide_skew':
      return `translateX(${interpolate(s, [0, 1], [120, 0])}px) skewX(${interpolate(s, [0, 1], [-9, 0])}deg)`;
    case 'zoom_punch':
      return `scale(${interpolate(s, [0, 1], [1.22, 1])})`;
    case 'flip_card':
      return `perspective(1200px) rotateY(${interpolate(s, [0, 1], [34, 0])}deg) scale(${0.92 + 0.08 * s})`;
    case 'curtain':
    default:
      return `translateY(${interpolate(s, [0, 1], [36, 0])}px) scale(${0.94 + 0.06 * s})`;
  }
};

const getCameraTransform = (move: ClipDirection['cameraMove'], progress: number) => {
  switch (move) {
    case 'ken_burns_out':
      return `scale(${interpolate(progress, [0, 1], [1.16, 1.02])})`;
    case 'pan_left':
      return `scale(1.12) translateX(${interpolate(progress, [0, 1], [20, -20])}px)`;
    case 'pan_right':
      return `scale(1.12) translateX(${interpolate(progress, [0, 1], [-20, 20])}px)`;
    case 'pulse_zoom':
      return `scale(${1.04 + Math.sin(progress * Math.PI * 2) * 0.035 + progress * 0.04})`;
    case 'ken_burns_in':
    default:
      return `scale(${interpolate(progress, [0, 1], [1.02, 1.12])})`;
  }
};

const formatCounter = (val: number, origStr: string) => {
  const hasComma = origStr.includes(',');
  const hasSpace = /[\s\u00a0]/.test(origStr);
  let out = hasComma ? val.toFixed(2).replace(/0$/, '').replace('.', ',') : String(Math.round(val));
  if (hasSpace && !hasComma) {
    out = String(Math.round(val)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  return out;
};

const StatThumb: React.FC<{ st: MotionStat; size: number }> = ({ st, size }) => {
  if (/premier\s+league/i.test(String(st.valueText || ''))) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          background: 'linear-gradient(135deg, #37003C, #6A0DAD)',
          border: '2px solid #00FF87',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: Math.round(size * 0.56),
          boxShadow: '0 8px 18px rgba(55,0,60,0.6)',
          flexShrink: 0,
        }}
      >
        <span style={{ color: '#FFFFFF', fontWeight: 900, fontSize: Math.round(size * 0.42), letterSpacing: -1 }}>PL</span>
      </div>
    );
  }
  if (st.thumbDataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: 'rgba(255,255,255,0.08)',
          border: `2px solid ${st.accent}`,
          boxShadow: `0 6px 16px rgba(0,0,0,0.45)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Img
          src={st.thumbDataUrl}
          style={{
            width: '100%',
            height: '100%',
            objectFit: /stade|camp nou|bernabeu|montju/i.test(`${st.label} ${st.valueText}`) ? 'cover' : 'contain',
          }}
        />
      </div>
    );
  }
  const lblLower = String(st.label || '').toLowerCase();
  const isClub = /club|adversaire|[ée]quipe|rival\s+club|championnat|ligue/i.test(lblLower);
  const isPerson = /joueur|ailier|buteur|attaquant|milieu|d[ée]fenseur|gardien|coach|entra[îi]neur|acteur|rival|star|capitaine/i.test(lblLower);
  if (isClub || isPerson) {
    const initials = String(st.valueText || '').replace(/[^A-Za-zÀ-ÿ]/g, '').slice(0, 3).toUpperCase() || 'FC';
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          backgroundColor: 'rgba(11,20,38,0.88)',
          border: `1.5px solid ${st.accent}99`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16)`,
        }}
      >
        {isClub ? (
          <svg width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} viewBox="0 0 64 64" fill="none">
            <path d="M32 6L52 14V30C52 43.5 43.4 53.6 32 58C20.6 53.6 12 43.5 12 30V14L32 6Z" fill="rgba(15,45,107,0.9)" stroke={st.accent} strokeWidth="3.5" />
            <path d="M16 18L32 11L48 18" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
            <text x="32" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900" fontFamily="system-ui, sans-serif">{initials}</text>
          </svg>
        ) : (
          <svg width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} viewBox="0 0 64 64" fill="none">
            <path d="M22 12L10 20L15 31L22 27V54H42V27L49 31L54 20L42 12C39 16 35.5 18 32 18C28.5 18 25 16 22 12Z" fill="rgba(15,45,107,0.9)" stroke={st.accent} strokeWidth="3.5" strokeLinejoin="round" />
            <text x="32" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900" fontFamily="system-ui, sans-serif">{initials.slice(0, 2)}</text>
          </svg>
        )}
      </div>
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 16,
        backgroundColor: `${st.accent}22`,
        border: `1.5px solid ${st.accent}66`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.round(size * 0.56),
        flexShrink: 0,
      }}
    >
      {st.icon}
    </div>
  );
};

const TiltedRibbon: React.FC<{
  text: string;
  bg: string;
  color: string;
  tilt?: number;
  fontSize?: number;
  glow?: string;
  maxWidth?: number;
}> = ({ text, bg, color, tilt = -1.8, fontSize = 32, glow, maxWidth = 920 }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      maxWidth,
      transform: `rotate(${tilt}deg)`,
      background: `linear-gradient(135deg, ${bg}, ${bg}dd)`,
      color,
      padding: '12px 30px',
      borderRadius: 14,
      fontSize,
      fontWeight: 900,
      letterSpacing: 1.2,
      lineHeight: 1.2,
      textAlign: 'center',
      border: '2px solid rgba(255,255,255,0.28)',
      boxShadow: `0 14px 32px rgba(0,0,0,0.62)${glow ? `, 0 0 26px ${glow}` : ''}`,
    }}
  >
    {text}
  </div>
);


const parseFormationRows = (formation?: string): number[] => {
  const nums = String(formation || '4-3-3')
    .replace(/[^0-9-]/g, '')
    .split('-')
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 6);
  if (nums.length < 2) return [4, 3, 3];
  // Cap total outfield at 10 for clean pitch balance
  const sum = nums.reduce((a, b) => a + b, 0);
  if (sum > 10) return [4, 3, 3];
  return nums; // [DEF, MID, (AM), ATT]
};

const CyclingPhoto: React.FC<{
  photos: string[];
  elapsed: number;
  duration: number;
  cameraTransform: string;
}> = ({ photos, elapsed, duration, cameraTransform }) => {
  const valid = photos.filter((p) => typeof p === 'string' && p.trim().length > 24);
  if (!valid.length) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #0D2B6B 0%, #071940 55%, #0F172A 100%)',
        }}
      />
    );
  }
  if (valid.length === 1) {
    return (
      <Img
        src={valid[0]}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 18%',
          transform: cameraTransform,
        }}
      />
    );
  }
  const seg = Math.max(0.8, duration / valid.length);
  const idx = Math.min(valid.length - 1, Math.floor(Math.max(0, elapsed) / seg));
  const localT = Math.max(0, elapsed - idx * seg);
  const fade = idx > 0 ? Math.min(1, localT / 0.28) : 1;
  const prevSrc = idx > 0 ? valid[idx - 1] : valid[idx];
  return (
    <>
      {idx > 0 && fade < 1 ? (
        <Img
          src={prevSrc}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 18%',
            transform: cameraTransform,
          }}
        />
      ) : null}
      <Img
        src={valid[idx]}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 18%',
          opacity: fade,
          transform: cameraTransform,
        }}
      />
    </>
  );
};


const AnimatedCurveGraph: React.FC<{
  elapsed: number;
  duration: number;
  accent?: string;
}> = ({ elapsed, duration, accent = '#38bdf8' }) => {
  const pts = [0.22, 0.42, 0.36, 0.64, 0.58, 0.86, 0.78, 0.96];
  const progress = Math.min(1, Math.max(0.05, elapsed / Math.max(1.2, duration * 0.45)));
  const w = 860;
  const h = 150;
  const path = pts
    .map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - v * h;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  const totalLen = 1200;
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 1265,
        padding: '16px 20px',
        borderRadius: 20,
        backgroundColor: 'rgba(15, 23, 42, 0.62)',
        border: '1px solid rgba(148, 163, 184, 0.30)',
        backdropFilter: 'blur(16px)',
        pointerEvents: 'none',
        zIndex: 45,
      }}
    >
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
        <path
          d={path}
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - progress)}
          style={{ filter: `drop-shadow(0 0 10px ${accent})` }}
        />
      </svg>
    </div>
  );
};

const MotionStickers: React.FC<{
  stickers: { emoji: string; label: string; color: string; wordIdx: number }[];
  subtitle: string;
  elapsed: number;
  duration: number;
  fps: number;
  mode?: 'auto' | 'only' | 'off';
  showText?: boolean;
}> = ({ stickers, subtitle, elapsed, duration, fps, mode = 'auto', showText = false }) => {
  if (mode === 'off' || !stickers || !stickers.length) return null;
  const totalWords = Math.max(1, String(subtitle || '').trim().split(/\s+/).filter(Boolean).length);
  const speechWin = Math.max(0.6, duration - 0.25);

  const renderBadge = (
    st: { emoji: string; label: string; color: string },
    size: number,
    tiltDeg: number,
    scaleVal: number,
    opacityVal: number,
    extraStyle?: React.CSSProperties
  ) => (
    <div
      style={{
        transform: `rotate(${tiltDeg}deg) scale(${scaleVal})`,
        opacity: opacityVal,
        pointerEvents: 'none',
        ...extraStyle,
      }}
    >
      {showText ? (
        <div
          style={{
            backgroundColor: 'rgba(11, 20, 38, 0.90)',
            backdropFilter: 'blur(18px)',
            border: `2.5px solid ${st.color}`,
            borderRadius: 999,
            padding: '10px 22px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            boxShadow: `0 0 22px ${st.color}66, 0 12px 26px rgba(0,0,0,0.45)`,
          }}
        >
          <span style={{ fontSize: 30 }}>{st.emoji}</span>
          <span>{st.label}</span>
        </div>
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            backgroundColor: 'rgba(11, 20, 38, 0.90)',
            backdropFilter: 'blur(18px)',
            border: `3.5px solid ${st.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 28px ${st.color}77, 0 14px 28px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.20)`,
          }}
        >
          <span style={{ fontSize: Math.round(size * 0.50), lineHeight: 1 }}>{st.emoji}</span>
        </div>
      )}
    </div>
  );

  // Sticker-only mode: royal-blue tactical grid blueprint backdrop (1001618751/1001618752 style)
  if (mode === 'only') {
    const vis = stickers.slice(0, 3);
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 36%, #0F2D6B 0%, #091A3E 54%, #050D1E 100%)',
          zIndex: 55,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(148,197,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,197,255,0.08) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 210,
            left: 62,
            right: 62,
            height: 760,
            border: '1.5px solid rgba(148,197,255,0.16)',
            borderRadius: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 44,
          }}
        >
          {vis.map((st, i) => {
            const trig = Math.max(0.18, (st.wordIdx / totalWords) * speechWin - 0.15);
            if (elapsed < trig) return null;
            const s = spring({ frame: Math.round((elapsed - trig) * fps), fps, config: { damping: 9, stiffness: 200 } });
            const floatY = Math.sin(elapsed * 4.2 + i * 1.4) * 8;
            const tilt = (i % 2 === 0 ? -7 : 7) + Math.sin(elapsed * 2.8 + i) * 1.1;
            return (
              <div key={i} style={{ marginTop: floatY }}>
                {renderBadge(st, 152, tilt, 0.25 + 0.75 * s, Math.min(1, s * 1.5))}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Auto mix mode: sleek glowing circular side sticker with slight tilt
  let active: { emoji: string; label: string; color: string; wordIdx: number; idx: number } | null = null;
  let activeAge = 0;
  for (let i = 0; i < stickers.length; i++) {
    const trig = Math.max(0.25, (stickers[i].wordIdx / totalWords) * speechWin - 0.15);
    if (elapsed >= trig && elapsed <= trig + 3.0) {
      active = { ...stickers[i], idx: i };
      activeAge = elapsed - trig;
    }
  }
  if (!active) return null;
  const s = spring({ frame: Math.round(activeAge * fps), fps, config: { damping: 9, stiffness: 210 } });
  const exitFade = activeAge > 2.55 ? Math.max(0, 1 - (activeAge - 2.55) / 0.45) : 1;
  const floatY = Math.sin(elapsed * 4.8 + active.idx) * 6;
  const isLeft = active.idx % 2 === 0;
  const tilt = (isLeft ? -7 : 7) + Math.sin(elapsed * 3.0) * 1.1;
  return renderBadge(active, 114, tilt, 0.2 + 0.8 * s, Math.min(1, s * 1.4) * exitFade, {
    position: 'absolute',
    top: 1030 + floatY,
    left: isLeft ? 58 : undefined,
    right: isLeft ? undefined : 58,
    zIndex: 60,
  });
};

const MentionedPlayersStrip: React.FC<{
  players: { name: string; status: 'ABSENT' | 'CITÉ'; wordIdx: number }[];
  subtitle: string;
  elapsed: number;
  duration: number;
  fps: number;
  topPx: number;
}> = ({ players, subtitle, elapsed, duration, fps, topPx }) => {
  if (!players || !players.length) return null;
  const totalWords = Math.max(1, subtitle.trim().split(/\s+/).filter(Boolean).length);
  const speechWin = Math.max(0.4, duration - 0.18);
  const anyAbsent = players.some(p => p.status === 'ABSENT');
  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        zIndex: 45,
      }}
    >
      <div
        style={{
          fontSize: 20,
          fontWeight: 900,
          letterSpacing: 1.6,
          textTransform: 'uppercase',
          color: anyAbsent ? '#FCA5A5' : '#FFE135',
          textShadow: '0 2px 8px rgba(0,0,0,0.85)',
        }}
      >
        {anyAbsent ? '🚫 JOUEURS ABSENTS' : '👥 JOUEURS CITÉS'}
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        {players.slice(0, 6).map((pl, i) => {
          const trig = Math.max(0.1, (pl.wordIdx / totalWords) * speechWin - 0.35);
          if (elapsed < trig) return null;
          const lf = Math.max(0, Math.round((elapsed - trig) * fps));
          const pop = spring({ frame: lf, fps, config: { damping: 11, stiffness: 190 } });
          const isAbs = pl.status === 'ABSENT';
          return (
            <div
              key={`${pl.name}-${i}`}
              style={{
                transform: `scale(${0.75 + 0.25 * pop}) translateY(${(1 - pop) * 18}px)`,
                opacity: Math.min(1, pop * 1.3),
                background: isAbs
                  ? 'linear-gradient(135deg, #991B1B, #DC2626)'
                  : 'linear-gradient(135deg, #0F172A, #1E3A8A)',
                border: `3px solid ${isAbs ? '#FCA5A5' : '#FFE135'}`,
                borderRadius: 999,
                padding: '12px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 12px 26px rgba(0,0,0,0.65)',
              }}
            >
              <span style={{ fontSize: 22 }}>{isAbs ? '🚫' : '⚽'}</span>
              <span
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                }}
              >
                {pl.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TacticalPitchOverlay: React.FC<{
  pitch: TacticalPitchData;
  fps: number;
  elapsed: number;
  totalWords: number;
  speechWin: number;
  theme: ReturnType<typeof getTheme>;
}> = ({ pitch, fps, elapsed, totalWords, speechWin, theme }) => {
  const enter = spring({ frame: Math.round(elapsed * fps), fps, config: { damping: 14, stiffness: 130 } });
  const rawPlayers = (pitch.players || []).filter(
    (p) =>
      !/^(?:[ée]voit|pr[ée]voit|d?[ée]cembre|janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/i.test(
        String(p.name || '').trim()
      )
  );

  // Parse formation rows from back (DEF) to front (ATT)
  const formRows = parseFormationRows(pitch.formation);
  const numRows = formRows.length;
  // Build slot coordinates (GK at bottom, ATT at top)
  type Slot = { line: 'GK' | 'DEF' | 'MID' | 'ATT'; x: number; y: number; num: string; player?: PitchPlayer };
  const slots: Slot[] = [];
  // GK slot
  slots.push({ line: 'GK', x: 50, y: 88, num: '1' });
  const rowCounts: { line: 'DEF' | 'MID' | 'ATT'; count: number; y: number }[] = [];
  if (numRows === 3) {
    rowCounts.push({ line: 'DEF', count: formRows[0], y: 69 });
    rowCounts.push({ line: 'MID', count: formRows[1], y: 45 });
    rowCounts.push({ line: 'ATT', count: formRows[2], y: 21 });
  } else if (numRows === 4) {
    rowCounts.push({ line: 'DEF', count: formRows[0], y: 72 });
    rowCounts.push({ line: 'MID', count: formRows[1], y: 54 });
    rowCounts.push({ line: 'MID', count: formRows[2], y: 36 });
    rowCounts.push({ line: 'ATT', count: formRows[3], y: 19 });
  } else {
    formRows.forEach((c, idx) => {
      const y = 70 - (idx / Math.max(1, numRows - 1)) * 49;
      const line = idx === 0 ? 'DEF' : idx === numRows - 1 ? 'ATT' : 'MID';
      rowCounts.push({ line, count: c, y });
    });
  }

  let shirtNum = 2;
  for (const rc of rowCounts) {
    for (let i = 0; i < rc.count; i++) {
      const x = rc.count === 1 ? 50 : 16 + (i / (rc.count - 1)) * 68;
      slots.push({ line: rc.line, x, y: rc.y, num: String(shirtNum++) });
    }
  }

  // Assign only players REALLY cited by the voiceover to matching line slots (no invented names!)
  const usedSlots = new Set<number>();
  for (const pl of rawPlayers) {
    const lineKey = pl.line || 'MID';
    // Prefer unused slot of same line (starting near center so 1-3 players sit symmetrically)
    const candidates = slots
      .map((s, idx) => ({ s, idx }))
      .filter((o) => !usedSlots.has(o.idx) && o.s.line === lineKey);
    const pool = candidates.length
      ? candidates
      : slots.map((s, idx) => ({ s, idx })).filter((o) => !usedSlots.has(o.idx) && o.s.line !== 'GK');
    if (!pool.length) continue;
    pool.sort((a, b) => Math.abs(a.s.x - 50) - Math.abs(b.s.x - 50));
    const chosen = pool[0];
    chosen.s.player = pl;
    usedSlots.add(chosen.idx);
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 232,
        left: 52,
        right: 52,
        height: 826,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        transform: `scale(${0.92 + 0.08 * enter})`,
        opacity: Math.min(1, enter * 1.15),
      }}
    >
      {/* Top Broadcast Header: Formation + Opponent + Date (nothing skipped!) */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 22px',
          borderRadius: 20,
          background: 'rgba(8,14,26,0.92)',
          border: `2px solid ${theme.secondary}`,
          boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              padding: '6px 16px',
              borderRadius: 12,
              background: theme.primary,
              color: theme.textOnPrimary,
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: 1.5,
            }}
          >
            {pitch.formation || '4-3-3'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: 0.8 }}>
              {pitch.title || 'COMPOSITION'}
            </div>
            {pitch.dateLabel ? (
              <div style={{ fontSize: 16, fontWeight: 800, color: '#F2A93B', textTransform: 'uppercase' }}>
                📅 {pitch.dateLabel}
              </div>
            ) : null}
          </div>
        </div>
        {pitch.opponent ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18, fontWeight: 900, color: '#F2A93B' }}>VS</span>
            {pitch.opponentLogoDataUrl ? (
              <Img src={pitch.opponentLogoDataUrl} style={{ width: 42, height: 42, objectFit: 'contain' }} />
            ) : null}
            <span style={{ fontSize: 19, fontWeight: 900, color: '#E2E8F0', textTransform: 'uppercase' }}>
              {pitch.opponent}
            </span>
          </div>
        ) : null}
      </div>

      {/* Animated Broadcast Football Pitch (11 Full Formation Nodes) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          flex: 1,
          borderRadius: 28,
          overflow: 'hidden',
          border: '3px solid rgba(255,255,255,0.45)',
          background:
            'repeating-linear-gradient(180deg, #0B5630 0px, #0B5630 68px, #0F6A3B 68px, #0F6A3B 136px)',
          boxShadow: '0 26px 64px rgba(0,0,0,0.75), inset 0 0 90px rgba(0,0,0,0.38)',
        }}
      >
        {/* Subtle Tactical Spotlight */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 68%)',
          }}
        />
        {/* SVG Pitch Markings */}
        <svg viewBox="0 0 960 680" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <rect x="28" y="24" width="904" height="632" rx="10" fill="none" stroke="rgba(255,255,255,0.58)" strokeWidth="4" />
          <line x1="28" y1="340" x2="932" y2="340" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
          <circle cx="480" cy="340" r="88" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
          <circle cx="480" cy="340" r="7" fill="rgba(255,255,255,0.78)" />
          <rect x="260" y="24" width="440" height="122" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
          <rect x="355" y="24" width="250" height="46" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
          <rect x="260" y="534" width="440" height="122" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
          <rect x="355" y="610" width="250" height="46" fill="none" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" />
        </svg>

        {/* Render ALL 11 Basic Formation Nodes; highlight & label ONLY voiceover-cited players */}
        {slots.map((slot, idx) => {
          const baseDelay = 0.04 + idx * 0.035;
          const basePop = spring({ frame: Math.max(0, Math.round((elapsed - baseDelay) * fps)), fps, config: { damping: 14, stiffness: 160 } });
          const pl = slot.player;
          const trig =
            pl && typeof pl.wordIdx === 'number'
              ? Math.max(0.10, (pl.wordIdx / totalWords) * speechWin - 0.35)
              : 9999;
          const isLit = Boolean(pl && elapsed >= trig);
          const litPop = isLit
            ? spring({ frame: Math.max(0, Math.round((elapsed - trig) * fps)), fps, config: { damping: 10, stiffness: 185 } })
            : 0;
          const size = isLit ? 76 : 52;
          const initials = pl
            ? pl.name.split(/\s+/).filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
            : '';

          return (
            <div
              key={`slot-${idx}`}
              style={{
                position: 'absolute',
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                transform: `translate(-50%, -50%) scale(${basePop * (isLit ? 1 + 0.08 * litPop : 1)})`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                zIndex: isLit ? 20 : 5,
              }}
            >
              {/* Pulse ring when player is spoken by voiceover */}
              {isLit ? (
                <div
                  style={{
                    position: 'absolute',
                    top: size / 2,
                    left: '50%',
                    width: size + 28 * litPop,
                    height: size + 28 * litPop,
                    transform: 'translate(-50%, -50%)',
                    borderRadius: '50%',
                    border: `3px solid ${theme.secondary}`,
                    opacity: Math.max(0, 0.85 - 0.55 * litPop),
                    pointerEvents: 'none',
                  }}
                />
              ) : null}
              <div
                style={{
                  width: size,
                  height: size,
                  borderRadius: '50%',
                  background: isLit
                    ? `radial-gradient(circle at 30% 30%, #F2A93B, ${theme.primary})`
                    : slot.line === 'GK'
                      ? 'rgba(250,204,21,0.38)'
                      : 'rgba(255,255,255,0.22)',
                  border: isLit
                    ? '4px solid #FFFFFF'
                    : slot.line === 'GK'
                      ? '2.5px solid rgba(250,204,21,0.85)'
                      : '2px solid rgba(255,255,255,0.68)',
                  boxShadow: isLit
                    ? `0 12px 28px rgba(0,0,0,0.75), 0 0 28px rgba(242,169,59,0.78)`
                    : '0 6px 14px rgba(0,0,0,0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontSize: isLit ? 26 : 19,
                  fontWeight: 900,
                }}
              >
                {isLit ? (pl?.number || initials) : slot.num}
              </div>
              {isLit && pl ? (
                <div
                  style={{
                    padding: '5px 12px',
                    borderRadius: 10,
                    background: 'rgba(6,10,18,0.94)',
                    border: `2px solid #F2A93B`,
                    fontSize: 20,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 8px 18px rgba(0,0,0,0.68)',
                  }}
                >
                  {pl.name}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MatchupBannerOverlay: React.FC<{
  matchup: MatchupData;
  clip: ClipPayload;
  fps: number;
  elapsed: number;
  totalWords: number;
  speechWin: number;
  theme: ReturnType<typeof getTheme>;
}> = ({ matchup, clip, fps, elapsed, totalWords, speechWin, theme }) => {
  const trigA = typeof matchup.teamAWordIdx === 'number' ? Math.max(0.05, (matchup.teamAWordIdx / totalWords) * speechWin - 0.35) : 0.08;
  const trigB = typeof matchup.teamBWordIdx === 'number' ? Math.max(0.18, (matchup.teamBWordIdx / totalWords) * speechWin - 0.35) : 0.32;
  const trigDate = typeof matchup.dateWordIdx === 'number' ? Math.max(0.35, (matchup.dateWordIdx / totalWords) * speechWin - 0.35) : 0.55;

  const sA = spring({ frame: Math.max(0, Math.round((elapsed - trigA) * fps)), fps, config: { damping: 12, stiffness: 150 } });
  const sB = spring({ frame: Math.max(0, Math.round((elapsed - trigB) * fps)), fps, config: { damping: 12, stiffness: 150 } });
  const sVs = spring({ frame: Math.max(0, Math.round((elapsed - trigB + 0.08) * fps)), fps, config: { damping: 10, stiffness: 180 } });
  const sFoot = spring({ frame: Math.max(0, Math.round((elapsed - trigDate) * fps)), fps, config: { damping: 14, stiffness: 140 } });

  const TeamCard = (name: string, logo: string | undefined, accent: string, s: number, fromX: number) => (
    <div
      style={{
        width: 390,
        height: 450,
        borderRadius: 32,
        background: 'rgba(10,16,28,0.88)',
        border: `3px solid ${accent}`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.75), 0 0 36px ${hexToGlow(accent, 0.35)}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
        gap: 24,
        transform: `translateX(${(1 - s) * fromX}px) scale(${0.9 + 0.1 * s})`,
      }}
    >
      <div
        style={{
          width: 220,
          height: 220,
          borderRadius: 28,
          background: 'rgba(255,255,255,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 18,
          overflow: 'hidden',
        }}
      >
        {logo ? (
          <Img src={logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : (
          <div style={{ fontSize: 64, fontWeight: 900, color: accent }}>
            {name.slice(0, 3).toUpperCase()}
          </div>
        )}
      </div>
      <div
        style={{
          fontSize: name.length > 14 ? 30 : 36,
          fontWeight: 900,
          color: '#FFFFFF',
          textAlign: 'center',
          textTransform: 'uppercase',
          letterSpacing: 1.2,
          lineHeight: 1.15,
        }}
      >
        {name}
      </div>
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 252,
        left: 50,
        right: 50,
        height: 760,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
      }}
    >
      {/* Competition Pill */}
      {matchup.competition ? (
        <div
          style={{
            padding: '12px 32px',
            borderRadius: 99,
            background: theme.primary,
            color: theme.textOnPrimary,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            boxShadow: `0 12px 30px ${theme.glow}`,
            transform: `rotate(-1.8deg) scale(${sA})`,
          }}
        >
          🏆 {matchup.competition}
        </div>
      ) : null}

      {/* Two Clubs Face-to-Face */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, width: '100%' }}>
        {TeamCard(matchup.teamA, matchup.teamALogoDataUrl || clip.imageDataUrl, '#E11D48', sA, -120)}
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #F2A93B, #E11D48)',
            border: '5px solid #FFFFFF',
            boxShadow: '0 0 40px rgba(242,169,59,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 42,
            fontWeight: 900,
            color: '#FFFFFF',
            transform: `scale(${sVs}) rotate(${(1 - sVs) * -180}deg)`,
            zIndex: 10,
            flexShrink: 0,
          }}
        >
          VS
        </div>
        {TeamCard(matchup.teamB, matchup.teamBLogoDataUrl, '#38BDF8', sB, 120)}
      </div>

      {/* Date / Stadium Footer */}
      {matchup.dateLabel || matchup.stadium ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '16px 34px',
            borderRadius: 20,
            background: 'rgba(10,16,28,0.9)',
            border: '2px solid rgba(242,169,59,0.65)',
            boxShadow: '0 14px 32px rgba(0,0,0,0.65)',
            transform: `translateY(${(1 - sFoot) * 32}px) scale(${sFoot})`,
            opacity: sFoot,
          }}
        >
          {matchup.dateLabel ? (
            <div style={{ fontSize: 28, fontWeight: 900, color: '#F2A93B', textTransform: 'uppercase' }}>
              📅 {matchup.dateLabel}
            </div>
          ) : null}
          {matchup.stadium ? (
            <div style={{ fontSize: 26, fontWeight: 800, color: '#E2E8F0', textTransform: 'uppercase' }}>
              🏟️ {matchup.stadium}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const ClipScene: React.FC<{ clip: ClipPayload; actuFootLogoDataUrl?: string }> = ({
  clip,
  actuFootLogoDataUrl,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const elapsed = frame / fps;
  const words = (clip.subtitle || '').trim().split(/\s+/).filter(Boolean);
  const totalWords = Math.max(1, words.length);
  const speechWin = Math.max(0.4, clip.duration - 0.18);
  const activeWord = Math.min(totalWords - 1, Math.floor((elapsed / speechWin) * totalWords));

  const duels = clip.duels || [];
  const stats = clip.stats || [];
  const duel = duels[0];
  const dir: ClipDirection = clip.direction || {};
  const accentSet = new Set((dir.accentWords || []).map((x) => String(x || '').toLowerCase().replace(/[^a-zà-ÿ0-9]/gi, '')).filter(Boolean));
  const theme = getTheme(clip.category, clip.role, dir);

  const sceneProgress = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  const enterSpring = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const exitFade = interpolate(frame, [Math.max(0, durationInFrames - 7), durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flashOpacity =
    dir.transition === 'flash_cut'
      ? interpolate(frame, [0, 3, 9], [0.85, 0.48, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const whipX =
    dir.transition === 'whip_left'
      ? interpolate(frame, [0, 12], [140, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 0;
  const sceneZoom =
    dir.transition === 'fade_zoom'
      ? interpolate(frame, [0, 14], [1.13, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : dir.transition === 'flash_cut'
        ? interpolate(frame, [0, 10], [1.06, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : 1;
  const wipeClip =
    dir.transition === 'wipe_angle' && frame < 13
      ? `polygon(0 0, ${interpolate(frame, [0, 13], [10, 130])}% 0, ${interpolate(frame, [0, 13], [-25, 105])}% 100%, 0 100%)`
      : undefined;
  const bgScale = interpolate(sceneProgress, [0, 1], [1.14, 1.24]);
  const bgShiftX = interpolate(sceneProgress, [0, 1], [-14, 14]);
  const sheenPos = interpolate(frame % (fps * 3.0), [0, fps * 1.0], [-140, 220], {
    extrapolateRight: 'clamp',
  });

  const isCtaYt = clip.role === 'cta' && /lien\s+en\s+bio|youtube|actu\s+foot/i.test(clip.subtitle || '');
  const labelText = duel
    ? (duel.metric || 'DUEL').toUpperCase()
    : clip.role === 'cta'
      ? 'TON AVIS ?'
      : (clip.category || 'ACTU').toUpperCase();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070B12',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        color: '#FFFFFF',
        overflow: 'hidden',
        opacity: exitFade,
        transform: `translateX(${whipX}px) scale(${sceneZoom})`,
        clipPath: wipeClip,
      }}
    >
      {clip.voiceoverDataUrl ? <Audio src={clip.voiceoverDataUrl} /> : null}

      {/* 1. Blurred Parallax Photo Backdrop */}
      {clip.imageDataUrl ? (
        <Img
          src={clip.imageDataUrl}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'blur(44px) brightness(0.30) saturate(1.38)',
            transform: `scale(${bgScale}) translateX(${bgShiftX}px)`,
          }}
        />
      ) : null}

      {/* 2. Subtle Broadcast Grid & Ambient Glow Orb */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            dir.stylePreset === 'breaking_news'
              ? 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 14px, transparent 14px, transparent 36px)'
              : dir.stylePreset === 'mercato_radar'
                ? 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.05) 0, rgba(255,255,255,0.05) 1px, transparent 1px, transparent 90px)'
                : dir.stylePreset === 'clash_duel'
                  ? `linear-gradient(125deg, ${theme.glow} 0%, transparent 45%, rgba(56,189,248,0.18) 100%)`
                  : 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: dir.stylePreset === 'stat_lab' ? '44px 44px' : '64px 64px',
          opacity: dir.stylePreset === 'clash_duel' ? 0.85 : 0.55,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -180,
          left: '50%',
          width: 900,
          height: 520,
          transform: 'translateX(-50%)',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.glow} 0%, rgba(0,0,0,0) 70%)`,
          filter: 'blur(20px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(5,8,14,0.62) 0%, rgba(5,8,14,0.20) 42%, rgba(5,8,14,0.72) 78%, rgba(4,6,11,0.95) 100%)',
        }}
      />

      {flashOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FFFFFF',
            opacity: flashOpacity,
            pointerEvents: 'none',
            zIndex: 99,
          }}
        />
      ) : null}

      {/* 2b. Wilo-style Tactical Blueprint Overlay (subtle pitch lines & dashed arrows) */}
      {true ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 32%, #1E4FBD 0%, #0C256D 54%, #050D29 100%)',
            opacity: 0.42,
            pointerEvents: 'none',
          }}
        >
          <svg viewBox="0 0 1080 1920" style={{ width: '100%', height: '100%', opacity: 0.20 }}>
            <rect x="70" y="130" width="940" height="1060" rx="20" fill="none" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="70" y1="660" x2="1010" y2="660" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="540" cy="660" r="145" fill="none" stroke="#FFFFFF" strokeWidth="4" />
            <path d="M 220 980 Q 480 820 790 520" fill="none" stroke="#FFE135" strokeWidth="5" strokeDasharray="16 14" />
            <polygon points="790,520 760,528 776,554" fill="#FFE135" />
            <circle cx="220" cy="980" r="24" fill="none" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M 800 940 L 850 990 M 850 940 L 800 990" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
            <path d="M 240 310 L 290 360 M 290 310 L 240 360" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>
      ) : null}

      {/* 2c. Viral Yellow Circle Wipe Transition (Mobile Parity) */}
      {dir.transition === 'circle_wipe' && frame < 14 ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '45%',
            width: interpolate(frame, [0, 14], [2400, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            height: interpolate(frame, [0, 14], [2400, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: '20px solid #FFFFFF',
            backgroundColor: '#FFE135',
            boxShadow: '0 0 80px rgba(255,225,53,0.65)',
            opacity: interpolate(frame, [0, 10, 14], [0.98, 0.92, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            pointerEvents: 'none',
            zIndex: 98,
          }}
        />
      ) : null}
      {/* 2d. Diagonal Slash Accent on wipe_angle (Mobile Parity) */}
      {dir.transition === 'wipe_angle' && frame < 13 ? (
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            bottom: '-10%',
            width: 340,
            left: `${interpolate(frame, [0, 13], [-32, 115], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%`,
            transform: 'skewX(-18deg)',
            background: 'linear-gradient(90deg, rgba(11,31,71,0) 0%, #071226 42%, #FFE135 52%, rgba(255,225,53,0) 100%)',
            opacity: interpolate(frame, [0, 10, 13], [0.95, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            pointerEvents: 'none',
            zIndex: 97,
          }}
        />
      ) : null}

      {/* 3. Top Progress Track */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 56,
          right: 56,
          height: 6,
          borderRadius: 99,
          backgroundColor: 'rgba(255,255,255,0.16)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.round(sceneProgress * 100)}%`,
            height: '100%',
            borderRadius: 99,
            background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
          }}
        />
      </div>

      {/* 4. Top Broadcast Tilted Ribbon */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: `translateX(-50%) translateY(${(1 - enterSpring) * -40}px) scale(${enterSpring})`,
        }}
      >
        <TiltedRibbon
          text={`● ${labelText}`}
          bg={theme.primary}
          color={theme.textOnPrimary}
          tilt={typeof dir.tiltDeg === 'number' ? dir.tiltDeg : -2.1}
          fontSize={32}
          glow={theme.glow}
        />
      </div>

      {/* 4b. Wilo-style Voiceover-Synced White Callout Reaction Pill */}
      {(() => {
        const list = clip.callouts || [];
        if (!list.length) return null;
        let current = list[0];
        for (const item of list) {
          const trig = (item.wordIdx / totalWords) * speechWin - 0.15;
          if (elapsed >= trig) current = item;
        }
        const trigCur = Math.max(0, (current.wordIdx / totalWords) * speechWin - 0.15);
        const pop = spring({
          frame: Math.max(0, Math.round((elapsed - trigCur) * fps)),
          fps,
          config: { damping: 11, stiffness: 195 },
        });
        return (
          <div
            style={{
              position: 'absolute',
              top: 162,
              left: 44,
              right: 44,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 45,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                maxWidth: 960,
                padding: '13px 30px',
                borderRadius: 99,
                backgroundColor: '#FFFFFF',
                color: '#0A1328',
                fontSize: current.text.length > 28 ? 26 : 31,
                fontWeight: 900,
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                textAlign: 'center',
                boxShadow: '0 14px 32px rgba(0,0,0,0.48), 0 0 0 4px rgba(255,225,53,0.45)',
                transform: `scale(${0.86 + 0.14 * pop}) translateY(${(1 - pop) * -14}px) rotate(-1.2deg)`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {current.emoji ? <span style={{ fontSize: 30 }}>{current.emoji}</span> : null}
              <span>{String(current.text || '').replace(/\s+(?:DE|DU|DES|LA|LE|LES|PAR|EN|POUR|AVEC|À|AU|AUX|UN|UNE|ET|OU|SE|QUI)$/i, '')}</span>
            </div>
          </div>
        );
      })()}

      {/* 5. Main Stage: Pitch Lineup vs Matchup Banner vs Duel Split vs Showcase */}
      {clip.pitch && clip.pitch.formation ? (
        <TacticalPitchOverlay
          pitch={clip.pitch}
          fps={fps}
          elapsed={elapsed}
          totalWords={totalWords}
          speechWin={speechWin}
          theme={theme}
        />
      ) : clip.matchup && clip.matchup.teamA && clip.matchup.teamB ? (
        <MatchupBannerOverlay
          matchup={clip.matchup}
          clip={clip}
          fps={fps}
          elapsed={elapsed}
          totalWords={totalWords}
          speechWin={speechWin}
          theme={theme}
        />
      ) : duel ? (
        <DuelOverlay
          duel={duel}
          clip={clip}
          fps={fps}
          elapsed={elapsed}
          totalWords={totalWords}
          speechWin={speechWin}
        />
      ) : (
        <ShowcaseOverlay
          stats={stats}
          clip={clip}
          fps={fps}
          elapsed={elapsed}
          totalWords={totalWords}
          speechWin={speechWin}
          theme={theme}
          sheenPos={sheenPos}
        />
      )}

      {/* 6. Animated CTA Banner (Actu Foot YouTube) */}
      {isCtaYt ? <ActuFootBanner elapsed={elapsed} fps={fps} logo={actuFootLogoDataUrl} /> : null}

      {/* 7. Subtle Signature */}
      <div
        style={{
          position: 'absolute',
          bottom: 300,
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 3,
          color: 'rgba(255,255,255,0.34)',
          textTransform: 'uppercase',
        }}
      >
        @LEBARCA24H
      </div>

      {/* 8. Viral Kinetic Broadcast Subtitles (Universal Safe Zone: TikTok / Reels / Shorts) */}
      {words.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            bottom: 375,
            left: 52,
            right: 52,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              maxWidth: 960,
              padding: '8px 12px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px 14px',
              textAlign: 'center',
            }}
          >
            {words.slice(Math.max(0, activeWord - 2), activeWord + 3).map((w, idx) => {
              const realIdx = Math.max(0, activeWord - 2) + idx;
              const isCur = realIdx === activeWord;
              const isAcc = accentSet.has(w.toLowerCase().replace(/[^a-zà-ÿ0-9]/gi, ''));
              return (
                <span
                  key={realIdx}
                  style={{
                    fontSize: isCur ? 58 : 50,
                    fontWeight: 900,
                    lineHeight: 1.15,
                    letterSpacing: isCur ? 0.8 : 0.3,
                    textTransform: 'uppercase',
                    color: isCur ? '#070B12' : (isAcc ? theme.secondary : '#FFFFFF'),
                    backgroundColor: isCur ? '#FFE135' : 'transparent',
                    padding: isCur ? '6px 18px' : '2px 4px',
                    borderRadius: isCur ? 16 : 0,
                    transform: isCur ? 'scale(1.06) rotate(-1.6deg)' : 'scale(1)',
                    boxShadow: isCur ? '0 10px 26px rgba(255,225,53,0.50), 0 4px 12px rgba(0,0,0,0.65)' : 'none',
                    WebkitTextStroke: isCur ? '0px transparent' : '3px rgba(0,0,0,0.92)',
                    paintOrder: 'stroke fill',
                    textShadow: isCur
                      ? 'none'
                      : '0 6px 18px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.95)',
                    display: 'inline-block',
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const DuelOverlay: React.FC<{
  duel: MotionDuel;
  clip: ClipPayload;
  fps: number;
  elapsed: number;
  totalWords: number;
  speechWin: number;
}> = ({ duel, clip, fps, elapsed, totalWords, speechWin }) => {
  const triggerR = Math.max(0.35, (duel.rightWordIdx / totalWords) * speechWin - 0.18);
  const showRight = elapsed >= triggerR;
  const shiftP = showRight
    ? spring({ frame: Math.round((elapsed - triggerR) * fps), fps, config: { damping: 12, stiffness: 135 } })
    : 0;
  const leftX = interpolate(shiftP, [0, 1], [321, 62]);
  const cntL = Math.round(duel.valA * Math.min(1, elapsed / 0.55));
  const cntR = showRight ? Math.round(duel.valB * Math.min(1, (elapsed - triggerR) / 0.45)) : 0;
  const ratio = duel.valA / Math.max(1, duel.valA + duel.valB);
  const strL = `${cntL}${duel.suffix || ''}`;
  const strR = `${cntR}${duel.suffix || ''}`;
  const sizeFor = (s: string) => (s.length > 7 ? 68 : s.length > 5 ? 88 : 110);

  return (
    <>
      <div style={{ position: 'absolute', top: 245, left: leftX, width: 438, textAlign: 'center' }}>
        <div
          style={{
            width: 438,
            height: 520,
            borderRadius: 30,
            overflow: 'hidden',
            border: '3px solid rgba(225,29,72,0.88)',
            boxShadow: '0 24px 48px rgba(0,0,0,0.75), 0 0 28px rgba(225,29,72,0.34)',
            backgroundColor: '#111827',
          }}
        >
          {duel.leftImageUrl || clip.imageDataUrl ? (
            <Img
              src={duel.leftImageUrl || clip.imageDataUrl}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + elapsed * 0.01})` }}
            />
          ) : null}
        </div>
        <div style={{ fontSize: sizeFor(strL), fontWeight: 900, marginTop: 18, whiteSpace: 'nowrap', textShadow: '0 8px 24px rgba(0,0,0,0.8)' }}>
          {strL}
        </div>
        <div style={{ marginTop: 6 }}>
          <TiltedRibbon text={duel.leftName} bg="#E11D48" color="#FFFFFF" tilt={-2.2} fontSize={27} maxWidth={420} />
        </div>
      </div>

      {showRight ? (
        <div style={{ position: 'absolute', top: 245, left: 580, width: 438, textAlign: 'center', transform: `scale(${shiftP})` }}>
          <div
            style={{
              width: 438,
              height: 520,
              borderRadius: 30,
              overflow: 'hidden',
              border: '3px solid rgba(92,200,255,0.85)',
              backgroundColor: '#0F172A',
              boxShadow: '0 24px 48px rgba(0,0,0,0.75), 0 0 28px rgba(92,200,255,0.30)',
            }}
          >
            {duel.rightImageUrl ? (
              <Img
                src={duel.rightImageUrl}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + Math.max(0, elapsed - triggerR) * 0.01})` }}
              />
            ) : null}
          </div>
          <div style={{ fontSize: sizeFor(strR), fontWeight: 900, marginTop: 18, whiteSpace: 'nowrap', textShadow: '0 8px 24px rgba(0,0,0,0.8)' }}>
            {strR}
          </div>
          <div style={{ marginTop: 6 }}>
            <TiltedRibbon text={duel.rightName} bg="#1E293B" color="#FFFFFF" tilt={2.2} fontSize={27} maxWidth={420} />
          </div>
        </div>
      ) : null}

      {showRight ? (
        <div
          style={{
            position: 'absolute',
            top: 465,
            left: '50%',
            transform: `translate(-50%, -50%) scale(${shiftP}) rotate(${(1 - shiftP) * -60}deg)`,
            width: 98,
            height: 98,
            borderRadius: 49,
            background: 'linear-gradient(135deg, #F2A93B, #E11D48)',
            border: '4px solid #FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            fontWeight: 900,
            color: '#FFFFFF',
            boxShadow: '0 12px 30px rgba(0,0,0,0.8), 0 0 24px rgba(242,169,59,0.55)',
            zIndex: 10,
          }}
        >
          VS
        </div>
      ) : null}

      {showRight ? (
        <div
          style={{
            position: 'absolute',
            top: 1060,
            left: 62,
            right: 62,
            height: 26,
            borderRadius: 99,
            backgroundColor: '#1E293B',
            overflow: 'hidden',
            border: '2px solid rgba(255,255,255,0.24)',
            boxShadow: '0 10px 26px rgba(0,0,0,0.55)',
            display: 'flex',
          }}
        >
          <div style={{ width: `${Math.round(ratio * 100 * shiftP)}%`, height: '100%', background: 'linear-gradient(90deg, #E11D48, #F2A93B)' }} />
          <div style={{ flex: 1, height: '100%', background: 'linear-gradient(90deg, #0EA5E9, #2563EB)', opacity: 0.78 }} />
        </div>
      ) : null}
    </>
  );
};

const getStatCardMotion = (variant: number, s: number, fromLeft: boolean, idleOffset = 0): string => {
  const dirSign = fromLeft ? -1 : 1;
  const inv = 1 - s;
  const idle = Math.abs(inv) < 0.02 ? idleOffset : 0;
  switch (Math.abs(variant) % 6) {
    case 0: // Directional whip with micro-skew
      return `translateX(${inv * dirSign * 98}px) translateY(${idle}px) skewX(${inv * dirSign * 7}deg) scale(${0.92 + 0.08 * s})`;
    case 1: // Playful pop bounce with slight tilt
      return `translateY(${idle}px) scale(${0.58 + 0.42 * s}) rotate(${inv * dirSign * -6}deg)`;
    case 2: // Drop slam from above
      return `translateY(${inv * -52 + idle}px) scale(${1.08 - 0.08 * s})`;
    case 3: // 3D card flip
      return `perspective(900px) rotateY(${inv * dirSign * 68}deg) translateY(${idle}px) scale(${0.94 + 0.06 * s})`;
    case 4: // Elastic rise from below
      return `translateY(${inv * 58 + idle}px) scale(${0.88 + 0.12 * s})`;
    default: // Corner swing in
      return `translate(${inv * dirSign * 56}px, ${inv * 30 + idle}px) rotate(${inv * dirSign * 7}deg) scale(${0.9 + 0.1 * s})`;
  }
};

const ShowcaseOverlay: React.FC<{
  stats: MotionStat[];
  clip: ClipPayload;
  fps: number;
  elapsed: number;
  totalWords: number;
  speechWin: number;
  theme: ReturnType<typeof getTheme>;
  sheenPos: number;
}> = ({ stats, clip, fps, elapsed, totalWords, speechWin, theme, sheenPos }) => {
  const hasStats = stats.length > 0;
  const imgSpring = spring({ frame: Math.round(elapsed * fps), fps, config: { damping: 13, stiffness: 135 } });
  const dir: ClipDirection = clip.direction || {};
  const stickerMode = clip.stickerMode || 'auto';
  const showText = Boolean(clip.stickerShowText);
  const clipSeed = String(clip.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  // Fallback contextual stickers so every card can display glowing circular stickers (v19 blueprint style)
  const fallbackPool = [
    { emoji: '🔥', label: 'ACTU', color: '#F97316', wordIdx: 0 },
    { emoji: '✨', label: 'FOCUS', color: '#FACC15', wordIdx: 0 },
    { emoji: '⚡', label: 'IMPACT', color: '#38BDF8', wordIdx: 0 },
    { emoji: '⚽', label: 'FOOT', color: '#22C55E', wordIdx: 0 },
  ];
  const rawStickers = (clip.stickers && clip.stickers.length > 0)
    ? clip.stickers
    : [fallbackPool[clipSeed % fallbackPool.length], fallbackPool[(clipSeed + 1) % fallbackPool.length]];
  const showStickers = stickerMode !== 'off';
  const showBubbles = hasStats && stickerMode !== 'only';
  const visStickers = rawStickers.slice(0, showBubbles ? 2 : 3);

  // v19 2-Phase Reveal:
  // Phase 1 (0.00s -> 1.15s): Hero image/video displayed prominently front-and-center.
  // Transition (1.15s -> 1.65s): Hero smoothly blurs & blends into the royal-blue tactical blueprint background.
  // Phase 2 (1.35s -> end): Glowing circular stickers + sleek glassmorphic stat bubbles reveal cleanly.
  const canReveal = clip.duration >= 1.8 && (showStickers || showBubbles);
  const revealRaw = canReveal ? Math.min(1, Math.max(0, (elapsed - 1.15) / 0.50)) : (showStickers || showBubbles ? 1 : 0);
  const revealP = revealRaw * revealRaw * (3 - 2 * revealRaw); // smoothstep

  // Keep hero media blended into the background during Phase 2
  const heroBgOpacity = 1 - revealP * 0.84; // 1.0 -> 0.16 subtle backdrop imprint
  const heroScale = (0.94 + 0.06 * imgSpring) * (1 + revealP * 0.10);
  const heroBlur = revealP * 14;
  const heroFrameW = interpolate(revealP, [0, 1], [840, 1080]);
  const heroFrameH = interpolate(revealP, [0, 1], [780, 1920]);
  const heroFrameTop = interpolate(revealP, [0, 1], [230, 0]);
  const heroFrameRadius = interpolate(revealP, [0, 1], [34, 0]);
  const heroBorderAlpha = Math.max(0, 1 - revealP * 1.4);

  const visibleStats = showBubbles ? stats.slice(0, 3) : [];
  const stickersTop = visibleStats.length === 0 ? 450 : (visibleStats.length === 1 ? 390 : (visibleStats.length === 2 ? 320 : 275));
  const statsTop = visibleStats.length === 1 ? 610 : (visibleStats.length === 2 ? 525 : 465);

  const renderStickerBadge = (
    st: { emoji: string; label: string; color: string },
    size: number,
    tiltDeg: number,
    scaleVal: number,
    opacityVal: number
  ) => (
    <div
      style={{
        transform: `rotate(${tiltDeg}deg) scale(${scaleVal})`,
        opacity: opacityVal,
        pointerEvents: 'none',
      }}
    >
      {showText ? (
        <div
          style={{
            backgroundColor: 'rgba(11, 20, 38, 0.92)',
            backdropFilter: 'blur(18px)',
            border: `2.5px solid ${st.color}`,
            borderRadius: 999,
            padding: '12px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            boxShadow: `0 0 26px ${st.color}77, 0 14px 28px rgba(0,0,0,0.48)`,
          }}
        >
          <span style={{ fontSize: 32 }}>{st.emoji}</span>
          <span>{st.label}</span>
        </div>
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            backgroundColor: 'rgba(11, 20, 38, 0.92)',
            backdropFilter: 'blur(18px)',
            border: `3.5px solid ${st.color}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 32px ${st.color}88, 0 16px 32px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.22)`,
          }}
        >
          <span style={{ fontSize: Math.round(size * 0.50), lineHeight: 1 }}>{st.emoji}</span>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* PHASE 2 BACKDROP: Royal-Blue Tactical Blueprint Grid (1001618751 / 1001618752 style) */}
      {revealP > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: revealP * 0.92,
            background: 'radial-gradient(circle at 50% 34%, #0F2D6B 0%, #091A3E 54%, #050D1E 100%)',
            pointerEvents: 'none',
            zIndex: 8,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(to right, rgba(148,197,255,0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,197,255,0.085) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 210,
              left: 56,
              right: 56,
              height: 830,
              borderRadius: 30,
              border: '1.5px solid rgba(148,197,255,0.16)',
            }}
          />
        </div>
      ) : null}

      {/* PHASE 1 HERO MEDIA -> BLENDS INTO BACKGROUND IN PHASE 2 */}
      <div
        style={{
          position: 'absolute',
          top: heroFrameTop,
          left: '50%',
          width: heroFrameW,
          height: heroFrameH,
          borderRadius: heroFrameRadius,
          overflow: 'hidden',
          border: `3px solid ${heroBorderAlpha > 0.02 ? theme.secondary : 'transparent'}`,
          boxShadow: heroBorderAlpha > 0.02 ? `0 28px 60px rgba(0,0,0,0.78), 0 0 36px ${theme.glow}` : 'none',
          opacity: heroBgOpacity,
          filter: heroBlur > 0.2 ? `blur(${heroBlur.toFixed(1)}px) saturate(1.15)` : 'none',
          transform: `translateX(-50%) scale(${heroScale})`,
          backgroundColor: '#0B1220',
          zIndex: revealP > 0.35 ? 10 : 22,
          pointerEvents: 'none',
        }}
      >
        <CyclingPhoto
          photos={[clip.imageDataUrl || '', ...(clip.extraImageDataUrls || [])]}
          elapsed={elapsed}
          duration={clip.duration}
          cameraTransform={getCameraTransform(dir.cameraMove, Math.min(1, elapsed / Math.max(0.5, clip.duration)))}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 56%, rgba(5,8,14,0.88) 100%)',
            opacity: Math.max(0, 1 - revealP * 1.2),
          }}
        />
        {heroBorderAlpha > 0.05 ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 110,
              left: `${sheenPos}%`,
              transform: 'skewX(-22deg)',
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 100%)',
              opacity: heroBorderAlpha,
            }}
          />
        ) : null}
        {/* Single entityName badge (shown ONLY during Phase 1 so it is never duplicated) */}
        {clip.entityName && heroBorderAlpha > 0.04 ? (
          <div
            style={{
              position: 'absolute',
              bottom: 28,
              left: 28,
              right: 28,
              textAlign: 'center',
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.4,
              color: '#FFFFFF',
              textTransform: 'uppercase',
              textShadow: '0 4px 16px rgba(0,0,0,0.92)',
              opacity: heroBorderAlpha,
            }}
          >
            {clip.entityName}
          </div>
        ) : null}
      </div>

      {/* PHASE 2: Centered Glowing Circular Stickers Row */}
      {showStickers && revealP > 0.05 ? (
        <div
          style={{
            position: 'absolute',
            top: stickersTop,
            left: 56,
            right: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: showText ? 26 : 38,
            zIndex: 32,
            pointerEvents: 'none',
          }}
        >
          {visStickers.map((st, i) => {
            const stStart = 1.32 + i * 0.14;
            const localFrame = Math.max(0, Math.round((elapsed - stStart) * fps));
            const s = elapsed >= stStart ? spring({ frame: localFrame, fps, config: { damping: 9, stiffness: 205 } }) : 0;
            const floatY = Math.sin(elapsed * 4.0 + i * 1.4) * 6;
            const tilt = (i % 2 === 0 ? -7 : 7) + Math.sin(elapsed * 2.7 + i) * 1.1;
            const discSize = visibleStats.length === 0 ? 156 : 138;
            return (
              <div key={i} style={{ marginTop: floatY }}>
                {renderStickerBadge(st, discSize, tilt, 0.22 + 0.78 * s, Math.min(1, s * 1.45))}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* PHASE 2: Centered Sleek Glassmorphic Stat Bubbles */}
      {showBubbles && revealP > 0.08 ? (
        <div
          style={{
            position: 'absolute',
            top: statsTop,
            left: 72,
            right: 72,
            display: 'flex',
            flexDirection: 'column',
            gap: visibleStats.length >= 3 ? 16 : 22,
            zIndex: 30,
          }}
        >
          {visibleStats.map((st, idx) => {
            const stStart = 1.42 + idx * 0.16;
            if (elapsed < stStart) return null;
            const localFrame = Math.round((elapsed - stStart) * fps);
            const s = spring({ frame: localFrame, fps, config: { damping: 11, stiffness: 165 } });
            const cntP = Math.min(1, Math.max(0, (elapsed - stStart) / 0.45));
            const easeP = 1 - Math.pow(1 - cntP, 3);
            const displayVal =
              typeof st.num === 'number' && !isNaN(st.num)
                ? `${st.prefix || ''}${formatCounter(st.num * easeP, st.valueText)}${st.suffix || ''}`
                : `${st.prefix || ''}${st.valueText}${st.suffix || ''}`;
            const cardIdle = Math.sin(elapsed * 2.4 + idx * 1.2) * 2.0;
            const cardTransform = getStatCardMotion(clipSeed + idx * 2, s, idx % 2 === 0, cardIdle);
            const isPct = (st.suffix || '').includes('%') && typeof st.num === 'number';
            const ringR = 30;
            const ringCirc = 2 * Math.PI * ringR;
            const pctVal = isPct ? Math.min(100, Math.max(0, (st.num || 0) * easeP)) : 0;

            return (
              <div
                key={idx}
                style={{
                  transform: cardTransform,
                  opacity: Math.min(1, s * 1.35),
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.84), rgba(9,14,28,0.78))',
                  backdropFilter: 'blur(22px)',
                  borderRadius: 20,
                  padding: visibleStats.length >= 3 ? '16px 24px' : '22px 26px',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderLeft: `4.5px solid ${st.accent}`,
                  boxShadow: '0 14px 30px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
                  <StatThumb st={st} size={visibleStats.length >= 3 ? 64 : 74} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 800,
                        color: st.accent,
                        letterSpacing: 1.2,
                        textTransform: 'uppercase',
                      }}
                    >
                      {st.label}
                    </div>
                    <div
                      style={{
                        fontSize: displayVal.length > 14 ? 30 : (visibleStats.length >= 3 ? 36 : 42),
                        fontWeight: 900,
                        lineHeight: 1.12,
                        marginTop: 4,
                        letterSpacing: -0.4,
                      }}
                    >
                      {displayVal}
                    </div>
                  </div>
                </div>
                {isPct ? (
                  <svg width={74} height={74} style={{ flexShrink: 0 }}>
                    <circle cx={37} cy={37} r={ringR} stroke="rgba(255,255,255,0.14)" strokeWidth={7} fill="none" />
                    <circle
                      cx={37}
                      cy={37}
                      r={ringR}
                      stroke={st.accent}
                      strokeWidth={7}
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - pctVal / 100)}
                      transform="rotate(-90 37 37)"
                    />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Voice-synced Named Players strip when multiple players cited */}
      {clip.mentionedPlayers && clip.mentionedPlayers.length >= 2 && revealP > 0.2 ? (
        <MentionedPlayersStrip
          players={clip.mentionedPlayers}
          subtitle={clip.subtitle}
          elapsed={elapsed}
          duration={clip.duration}
          fps={fps}
          topPx={950}
        />
      ) : null}

      {/* Headline Ribbon when no stat bubbles */}
      {!showBubbles && clip.headline && revealP > 0.2 ? (
        <div
          style={{
            position: 'absolute',
            top: 905,
            left: 58,
            right: 58,
            display: 'flex',
            justifyContent: 'center',
            opacity: Math.min(1, (revealP - 0.2) * 1.6),
            transform: `translateY(${(1 - revealP) * 28}px)`,
            zIndex: 28,
          }}
        >
          <TiltedRibbon
            text={clip.headline.toUpperCase()}
            bg={theme.primary}
            color={theme.textOnPrimary}
            tilt={typeof dir.tiltDeg === 'number' ? dir.tiltDeg : -1.6}
            fontSize={30}
            glow={theme.glow}
            maxWidth={940}
          />
        </div>
      ) : null}
    </>
  );
};

const ActuFootBanner: React.FC<{ elapsed: number; fps: number; logo?: string }> = ({
  elapsed,
  fps,
  logo,
}) => {
  if (elapsed < 1.1) return null;
  const enter = spring({ frame: Math.round((elapsed - 1.1) * fps), fps, config: { damping: 12, stiffness: 145 } });
  const sub = elapsed > 2.2;
  const btnScale = elapsed > 2.1 && elapsed < 2.35 ? 0.91 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 1185,
        left: 74,
        right: 74,
        height: 150,
        borderRadius: 75,
        background: 'linear-gradient(135deg, rgba(15,23,42,0.96), rgba(9,13,22,0.96))',
        border: '2px solid rgba(255,255,255,0.28)',
        boxShadow: '0 22px 48px rgba(0,0,0,0.72), 0 0 32px rgba(255,0,0,0.24)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        justifyContent: 'space-between',
        transform: `scale(${enter})`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {logo ? (
          <Img
            src={logo}
            style={{
              width: 102,
              height: 102,
              borderRadius: 51,
              border: '4px solid #FF0000',
              boxShadow: '0 0 22px rgba(255,0,0,0.5)',
            }}
          />
        ) : null}
        <div>
          <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 1 }}>ACTU FOOT</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#F2A93B', letterSpacing: 0.8 }}>
            YOUTUBE • LIEN EN BIO 🔗
          </div>
        </div>
      </div>
      <div
        style={{
          background: sub ? '#27272A' : 'linear-gradient(135deg, #FF0000, #CC0000)',
          border: sub ? '2px solid rgba(255,255,255,0.2)' : '2px solid rgba(255,255,255,0.35)',
          padding: '16px 30px',
          borderRadius: 38,
          fontSize: 24,
          fontWeight: 900,
          transform: `scale(${btnScale})`,
          boxShadow: sub ? 'none' : '0 8px 24px rgba(255,0,0,0.45)',
        }}
      >
        {sub ? '✓ ABONNÉ 🔔' : "▶ S'ABONNER 🔔"}
      </div>
    </div>
  );
};

export const SportCadreMotion: React.FC<MotionProps> = ({ clips, fps, actuFootLogoDataUrl }) => {
  let cursor = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#070B12' }}>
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
