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
  const isClub = /club|adversaire|[ée]quipe|rival\s+club|championnat|ligue|champions|coupe|newcastle|clasico/i.test(`${lblLower} ${String(st.valueText || '').toLowerCase()}`);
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


// v26 Embedded Micro-SFX (base64 WAV, 0 external files needed on GitHub)
const SC_SFX_POP = 'data:audio/wav;base64,UklGRsQKAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YaAKAAAAAJ4A1QGGA6AF9wdlCsQM6g6jENIRUBL/EdAQtg6xC9IHJQPW/QH43PGm65Xl7d/n2sfWv9MC0rHR7NLA1SXaDeBe5+LvYfmKAxwOshjzIn4s+jQSPHVB50QzRjxF70FXPJE0zSpNH2gSgQQQ9oPnW9kdzDvAL7ZVrgapgqbwpl2qv7D2ubvFt9OD45j0YgZVGMopKTraSFJVFV/EZRJpzWjuZIVdwlL3RJE0HSIwDoL5v+Si0Om9Qq1Kn4iUZ40+imSMjpJ6nMypBrqOzLvg1/UbC9IfOTOiRHRTMl9xZ+prf2wyaSpiqFcaSvw57SeWFKoA5uwA2qPIdLn1rJ6jup1/m/ecEqKWqiu2X8Sp1Gfm9PiRC6AdZy5OPc1JaFPSWctcRVxCWPlQsEbUOeYqdxouCbT3sObH1pfIpbxjsyWtIap2qhCuy7RevmjKaNjP5wX4ZAhNGB8nSDRHP7dHQ026TwhPPUuCRCg7hy8hIoMTPATx9DfmpNjDzAfDz7tmt+61crffu//CgswD2AjlB/NoAaAPEh05KZYzwTtpQVpEdkTGQWs8nTS5KiwfbBIKBZT3k+qR3hDUd8shxU7BH8CfwbPFMczK1B/fwOon988DNhDPGyQmxS5TNZM5WDuSOlE3vTEXKrkgBhZ+CqD+5/Lc5+/dlNUdz9XK4MhRyR3MI9En2NjgzOqW9bYAvQsjFn0fYCd1LYAxUTPgMjUwayvIJJEcJhP9CIj+N/SD6tvhntof1ZDRINDW0KbTcNjy3uHm3u+C+VUD8QzeFbwdLyTwKMwroixzK0ooVCPKHAQVVwwtA/f5HvED6Qvif9yp2KfWk9Zo2A7cVeH8567vEvi+AE4JXRGKGIIe/yLPJdYmCCZwIzgflBnFEiQLEQPu+hfz7+vK5fDgm93u2/7bw90l4fbl++vn8mT6DgKTCY8QsBauG00fXyHQIaAg4R21GVYUCA4YB+j/w/gI8gvsFedj4xzhXuAt4XvjKucH7NjxSvgN/8gFMwzzEcAWZxq1HJAd9hzsGpMXEhOrDaIHSAHu+uD0be/c6mbnMOVa5Ofk0eb66TruUPMA+f3+9gSmCr0P/RMyFy8Z4RlAGVYXRRQuEFAL6QVBAKX6WvWp8Mrs7elB6MvnmuiX6qztq/Fh9ov73gAhBgMLRw+1EiQVdBaUFokVXxM2ED8Mqge4Arb91Phj9JTwoO2q68zqDeto7MvuEfIM9oD6Ov/vA2QIXwyoDxMSgxPkEzYTghHiDn0LgQcpA7T+VPpR9tfyH/BG7mftjO2v7r3wnfMf9xb7Rv92A20H8wrbDfkPNRF6EcwQNw/MDLgJHQY6AkP+aPrm9u7zo/Er8JXv6u8i8Sjz3/Uh+bv8dQAoBJUHjgrtDIkOUw9DD1kOoAw5CkUH7wNpAOf8lvmu9k/0nvKz8ZfxTfLF8+/1o/i8+w3/XwKIBVwIrgpjDFoNjg39DLELvAk4B1QENwEX/hL7Xvgg9nf0ffNA873z8fTC9hj50PvA/rUBkQQgB0IJ0wrBC/oLhQthCqkIcgbfAxcBS/6c+zX5N/fD9e30wPQ59Vn2Afgj+pb8Ov/dAWAEnwZ0CMAJegqOCgQK5QhBBy8F1AJVANr9f/tx+c33qvYY9iD2vvbp9475k/va/TUAiwK1BJMGBwj5CF8JMgl4CD0HlAWWA2gBKv///Ab7Xfki+GT3K/eA91r4qvlX+0z9Zv+AAYIDRwW3BroHPwg/CL4HxwZjBa4DxQHH/879+fts+jn5d/gu+GL4DPkn+pz7VP0y/xMB5AKFBNUFxwZJB1UH7AYRBtoEVQOhAdj/E/5y/A77+/lN+RD5Qfnf+eH6Mfy+/Wr/GwG4AigESwUZBn4GegYNBj8FGAS0AicBj//6/Y78X/t8+vf51/kb+sH6wPv//Gz+8P9wAdgCCwT6BJQF0AWsBScFUAQxA+EBcQAF/6n9dvx/+9n6ifqZ+v76uPu7/PL9Rv+iAPIBIQMUBMEEHwUjBdIEMARFAyYC5wCf/1v+OP1F/Jj7Mvsi+2P79fvL/NL9/f41AGgBgwJuAxwEgQSZBGAE3wMdAyICBwHk/7z+sf3P/CX8wPuo+9j7UvwM/fL9/f4UACsBKgIBA6IDAwQcBOsDegPIAu0B7wDo/+H+7v0k/Y78Nfwh/FL8w/xp/T/+Mv8oACMBBgLAAkkDmgOmA3IDBQNfApABqgC7/9H+/v1Q/df8kvyO/Mv8PP3e/aT+g/9lAEABAgKfAg0DQQM5A/gCgwLhAR8BSQB2/6j+9v1p/RD96/z7/ET9wv1j/iL/7P+2AHQBEgKLAtgC7ALMAncC+gFUAZ4A3P8d/3D+4v19/UT9QP1x/c79U/71/qv/XQAPAa0BJgJ3ApsCjwJTAukBYAG+ABAAZv/F/jv+1v2Z/Yn9pf3y/V/+7f6P/zEA0gBkAdkBKgJTAk8CHgLJAVABvgAkAIv/9f54/hf+2v3K/eL9I/6E/gX/k/8kALoAOwGlAfIBFgISAuUBmQErAaoAHACP/w3/nP5H/hP+Bv4f/lv+tP4q/6v/MQCyACcBhAHFAd0B1QGpAWAB9wCBAAAAg/8R/6z+Z/4//jv+W/6Y/vH+Xv/U/00AvgAjAXABoQGtAZ0BbAEfAb4ATQDc/2r/Cf+4/oD+Z/5w/pj+2f4y/5f/BABxANIAJwFgAYABgAFgASsB2gB5ABQAr/9O//n+vP6Y/pT+qP7Z/iL/dv/c/zkAmgDrACcBUAFcAUwBIwHjAJIANQDY/3//Lv/t/sX+uP7A/uX+Iv9q/8P/GABxAL4A+wAnATcBLwEPAdoAlgBFAPD/n/9S/xX/7f7Z/t3++f4u/27/u/8IAFkAogDaAAMBFwETAfsAygCOAEUA/P+v/2r/Mv8J//n++f4R/z7/e/+//wQATQCSAMYA6wD7APcA3gC2AH0APQD4/7P/dv9C/yL/Ef8V/y7/Vv+L/8v/DABNAIUAtgDWAOMA3gDGAJ4AaQAsAPD/r/97/07/Mv8q/zL/Sv9y/6P/4P8YAFEAhQCuAMYAygDCAKoAgQBNABQA4P+r/3v/Vv9C/z7/Sv9m/4//v//0/ygAXQCFAKYAtgC2AKoAigBhADEAAADP/5//e/9e/1L/Vv9m/4P/q//c/wwAPQBlAIoAngCmAJ4AigBtAEEAFADo/7v/k/92/2b/Yv9u/4P/p//P//z/JABNAHEAigCWAJIAhQBtAEkAIAD4/8//q/+L/3v/cv92/4f/o//H//D/FAA9AF0AdQCFAIUAfQBpAEkAKAAAANz/u/+b/4v/f/+D/4//p//H/+z/DAAxAFEAaQB1AHkAcQBhAEkAKAAEAOT/w/+n/5f/j/+P/5v/r//L/+z/CAAoAEUAXQBpAG0AaQBZAEEAJAAEAOj/y/+v/5//l/+b/6P/t//P//D/CAAoAEEAVQBhAGEAXQBNADkAHAAAAOj/y/+3/6f/o/+j/6//w//Y//T/DAAoAD0AUQBZAFkAUQBFACwAFAAAAOT/y/+7/6//q/+v/7v/y//k//z/EAAoAD0ASQBRAFEARQA5ACQADAD4/+D/y/+7/7P/s/+7/8f/2P/w/wAAGAAsAD0ARQBJAEUAPQAsABgAAADw/9z/y/+//w==';
const SC_SFX_WHOOSH = 'data:audio/wav;base64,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';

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

  const _badDuelName = (nm?: string) => {
    const t = String(nm || '').trim().toLowerCase();
    return !t || t.length < 2 || /^(?:adversaire|d[ée]couvrez|inconnu|rival|autre|joueur|club|[ée]quipe|regardez|voici)$/.test(t);
  };
  const duels = (clip.duels || []).filter((d: any) => d && !_badDuelName(d.leftName) && !_badDuelName(d.rightName) && String(d.leftName).toLowerCase() !== String(d.rightName).toLowerCase());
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
      {/* v26 Frame-accurate micro-SFX (whoosh on blueprint reveal, pop on stickers) */}
      {clip.role !== 'cta' && clip.duration >= 1.6 ? (
        <Sequence from={Math.round(1.05 * fps)} durationInFrames={Math.max(6, Math.round(0.28 * fps))}>
          <Audio src={SC_SFX_WHOOSH} volume={0.55} />
        </Sequence>
      ) : null}
      {clip.role !== 'cta' && (clip.stickerMode || 'auto') !== 'off' && Array.isArray(clip.stickers)
        ? (() => {
            const seen = new Set<string>();
            const list: { emoji: string; trigFrame: number }[] = [];
            for (const st of clip.stickers) {
              if (!st || !st.emoji || seen.has(st.emoji)) continue;
              const rawTrig = (st.wordIdx / Math.max(1, totalWords)) * speechWin - 0.10;
              const trigSec = Math.max(1.16, Math.min(Math.max(1.16, clip.duration - 0.65), rawTrig));
              seen.add(st.emoji);
              list.push({ emoji: st.emoji, trigFrame: Math.round(trigSec * fps) });
              if (list.length >= 6) break;
            }
            return list.map((s, i) => (
              <Sequence key={`sfx-pop-${i}`} from={s.trigFrame} durationInFrames={Math.max(4, Math.round(0.14 * fps))}>
                <Audio src={SC_SFX_POP} volume={0.50} />
              </Sequence>
            ));
          })()
        : null}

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
          zIndex: 50,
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
          zIndex: 55,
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
            zIndex: 60,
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

const VALID_FORMATIONS = new Set([
  '4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '3-4-3', '4-1-4-1', '5-3-2', '5-4-1', '4-3-1-2', '4-1-2-1-2', '3-4-2-1'
]);

const detectFormationFromText = (text: string): string | null => {
  const re = /(?:^|[^\d])([345])\s*[-\u2013\s]\s*([1-5])\s*[-\u2013\s]\s*([1-5])(?:\s*[-\u2013\s]\s*([1-3]))?(?=[^\d]|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(text || ''))) !== null) {
    const parts = [m[1], m[2], m[3], m[4]].filter(Boolean);
    const key = parts.join('-');
    if (VALID_FORMATIONS.has(key)) return key;
  }
  return null;
};

const StaticFormationCard: React.FC<{
  formation: string;
  progress: number;
  accent: string;
  topPx: number;
}> = ({ formation, progress, accent, topPx }) => {
  const rows = formation.split('-').map((n) => parseInt(n, 10)).filter((n) => n >= 1 && n <= 5);
  // Rows are listed DEF -> MID -> ATT; draw ATT near top, DEF near bottom, GK at very bottom
  const totalLines = rows.length + 1; // +1 for GK
  const pitchW = 780;
  const pitchH = 380;

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: '50%',
        width: pitchW,
        height: pitchH,
        transform: `translateX(-50%) scale(${0.92 + 0.08 * progress})`,
        opacity: Math.min(1, progress * 1.4),
        borderRadius: 26,
        background: 'linear-gradient(160deg, rgba(12,42,96,0.92) 0%, rgba(6,22,56,0.94) 100%)',
        border: `1.5px solid rgba(148,197,255,0.28)`,
        boxShadow: `0 18px 40px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.12)`,
        overflow: 'hidden',
        zIndex: 29,
      }}
    >
      {/* Crisp Pitch Markings */}
      <svg viewBox="0 0 780 380" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.28 }}>
        <rect x="26" y="20" width="728" height="340" rx="16" fill="none" stroke="#93C5FD" strokeWidth="2.5" />
        <line x1="26" y1="190" x2="754" y2="190" stroke="#93C5FD" strokeWidth="2" />
        <circle cx="390" cy="190" r="52" fill="none" stroke="#93C5FD" strokeWidth="2" />
        <rect x="260" y="302" width="260" height="58" fill="none" stroke="#93C5FD" strokeWidth="2" />
        <rect x="260" y="20" width="260" height="58" fill="none" stroke="#93C5FD" strokeWidth="2" />
      </svg>

      {/* Formation Pill Badge */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 20,
          backgroundColor: accent,
          color: '#071122',
          padding: '6px 18px',
          borderRadius: 999,
          fontSize: 21,
          fontWeight: 900,
          letterSpacing: 1.4,
          boxShadow: `0 4px 16px ${accent}66`,
        }}
      >
        COMPO • {formation}
      </div>

      {/* Player Nodes (ATT top -> DEF -> GK bottom) */}
      {rows.map((count, rIdx) => {
        const revIdx = rows.length - 1 - rIdx; // ATT = 0 (top), DEF = last
        const yPct = 19 + (revIdx / Math.max(1, totalLines - 1)) * 66;
        const roleLbl = revIdx === 0 ? 'ATT' : revIdx === rows.length - 1 ? 'DEF' : 'MIL';
        return Array.from({ length: count }).map((_, pIdx) => {
          const xPct = count === 1 ? 50 : 16 + (pIdx / (count - 1)) * 68;
          return (
            <div
              key={`${rIdx}-${pIdx}`}
              style={{
                position: 'absolute',
                left: `${xPct}%`,
                top: `${yPct}%`,
                transform: 'translate(-50%, -50%)',
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'rgba(11, 20, 38, 0.94)',
                border: `3px solid ${revIdx === 0 ? '#FFE135' : revIdx === rows.length - 1 ? '#38BDF8' : '#22C55E'}`,
                boxShadow: `0 0 18px ${revIdx === 0 ? 'rgba(255,225,53,0.55)' : 'rgba(56,189,248,0.45)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: 0.4,
              }}
            >
              {roleLbl}
            </div>
          );
        });
      })}

      {/* Goalkeeper Node */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '87%',
          transform: 'translate(-50%, -50%)',
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'rgba(11, 20, 38, 0.94)',
          border: '3px solid #F97316',
          boxShadow: '0 0 18px rgba(249,115,22,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 900,
          color: '#FFFFFF',
        }}
      >
        GK
      </div>
    </div>
  );
};

const AnimatedMetricChart: React.FC<{
  elapsed: number;
  startSec: number;
  accent: string;
  label: string;
  topPx: number;
}> = ({ elapsed, startSec, accent, label, topPx }) => {
  const prog = Math.min(1, Math.max(0, (elapsed - startSec) / 1.1));
  if (prog <= 0.01) return null;
  const pts = [
    [32, 132],
    [138, 108],
    [244, 118],
    [350, 74],
    [456, 84],
    [562, 46],
    [668, 56],
    [768, 22],
  ];
  const visibleCount = Math.max(2, Math.round(pts.length * prog));
  let pathD = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < visibleCount; i++) {
    const cx = (pts[i - 1][0] + pts[i][0]) / 2;
    pathD += ` C ${cx} ${pts[i - 1][1]}, ${cx} ${pts[i][1]}, ${pts[i][0]} ${pts[i][1]}`;
  }
  const last = pts[visibleCount - 1];
  const areaD = `${pathD} L ${last[0]} 156 L ${pts[0][0]} 156 Z`;

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: '50%',
        width: 820,
        height: 196,
        transform: `translateX(-50%) scale(${0.94 + 0.06 * Math.min(1, prog * 2)})`,
        opacity: Math.min(1, prog * 2.2),
        borderRadius: 22,
        background: 'linear-gradient(135deg, rgba(15,23,42,0.84), rgba(9,14,28,0.78))',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.14)',
        borderLeft: `4px solid ${accent}`,
        boxShadow: '0 14px 32px rgba(0,0,0,0.44)',
        padding: '14px 20px',
        zIndex: 29,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 16, fontWeight: 800, color: accent, letterSpacing: 1.2, textTransform: 'uppercase' }}>
          📈 {label}
        </span>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.65)' }}>
          DYNAMIQUE
        </span>
      </div>
      <svg viewBox="0 0 800 160" style={{ width: '100%', height: 144, overflow: 'visible' }}>
        <defs>
          <linearGradient id="scChartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="20" y1="50" x2="780" y2="50" stroke="rgba(148,197,255,0.10)" strokeWidth="1" />
        <line x1="20" y1="100" x2="780" y2="100" stroke="rgba(148,197,255,0.10)" strokeWidth="1" />
        <path d={areaD} fill="url(#scChartGrad)" />
        <path d={pathD} fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${accent})` }} />
        <circle cx={last[0]} cy={last[1]} r="8" fill="#FFE135" style={{ filter: 'drop-shadow(0 0 12px #FFE135)' }} />
      </svg>
    </div>
  );
};

const extractQuickNumbers = (text: string): MotionStat[] => {
  const out: MotionStat[] = [];
  const seen = new Set<string>();
  const re = /(\d{1,3}(?:[\s\u00a0]\d{3})+|\d+(?:[.,]\d+)?)\s*(%|€|millions?\s*d['’]euros?|millions?|points?|buts?|passes?|matchs?|victoires?|ans?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(text || ''))) !== null && out.length < 2) {
    const rawNum = m[1].trim();
    const unit = m[2].trim();
    const key = `${rawNum} ${unit}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const numParsed = parseFloat(rawNum.replace(/[\s\u00a0]/g, '').replace(',', '.'));
    out.push({
      label: /€|million/i.test(unit) ? 'FINANCE' : /point/i.test(unit) ? 'CLASSEMENT' : /but/i.test(unit) ? 'BUTS' : /%/.test(unit) ? 'RATIO' : 'CHIFFRE CLÉ',
      valueText: `${rawNum} ${unit}`,
      num: isNaN(numParsed) ? undefined : numParsed,
      suffix: unit.startsWith('%') ? '%' : '',
      accent: /€|million/i.test(unit) ? '#22C55E' : /point/i.test(unit) ? '#38BDF8' : '#FFE135',
      wordIdx: 0,
      thumbKind: 'icon',
      thumbText: /€|million/i.test(unit) ? '€' : /point/i.test(unit) ? 'PTS' : '#',
    });
  }
  return out;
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
  const imgSpring = spring({ frame: Math.round(elapsed * fps), fps, config: { damping: 13, stiffness: 135 } });
  const dir: ClipDirection = clip.direction || {};
  const stickerMode = clip.stickerMode || 'auto';
  const showText = Boolean(clip.stickerShowText);
  const clipSeed = String(clip.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const isCta = clip.role === 'cta';

  // Keep CTA card clean and uncovered
  if (isCta) {
    return (
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: '50%',
          width: 780,
          height: 760,
          borderRadius: 34,
          overflow: 'hidden',
          border: `3px solid ${theme.primary}`,
          boxShadow: `0 28px 60px rgba(0,0,0,0.78), 0 0 36px ${theme.glow}`,
          transform: `translateX(-50%) scale(${0.94 + 0.06 * imgSpring})`,
          backgroundColor: '#0B1220',
          zIndex: 20,
        }}
      >
        <CyclingPhoto
          photos={[clip.imageDataUrl || '', ...(clip.extraImageDataUrls || [])]}
          elapsed={elapsed}
          duration={clip.duration}
          cameraTransform={getCameraTransform(dir.cameraMove, Math.min(1, elapsed / Math.max(0.5, clip.duration)))}
        />
      </div>
    );
  }

  // Fallback contextual stickers only if subtitle genuinely yielded zero rules
  const fallbackPool = [
    { emoji: '🔥', label: 'ACTU', color: '#F97316', wordIdx: 0 },
    { emoji: '⚡', label: 'FOCUS', color: '#38BDF8', wordIdx: Math.max(1, Math.floor(totalWords * 0.45)) },
    { emoji: '⚽', label: 'FOOT', color: '#22C55E', wordIdx: Math.max(2, Math.floor(totalWords * 0.78)) },
  ];
  const allStickers = (clip.stickers && clip.stickers.length > 0)
    ? clip.stickers
    : [fallbackPool[clipSeed % fallbackPool.length], fallbackPool[(clipSeed + 1) % fallbackPool.length]];
  const showStickers = stickerMode !== 'off';

  // Detect static tactical formation (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, etc.)
  const detectedFormation = detectFormationFromText(clip.subtitle || '');

  // Numeric stats & KPIs (from Gemini/parser or quick auto-extraction from subtitle)
  const realNumericStats = (stats || []).filter(
    (s) => typeof s.num === 'number' || /\d/.test(String(s.valueText || ''))
  );
  const kpiStats = realNumericStats.length > 0 ? realNumericStats.slice(0, 2) : extractQuickNumbers(clip.subtitle || '');
  const hasKpis = kpiStats.length > 0 && stickerMode !== 'only';

  // Chart auto-trigger for rankings, points, euros, millions, records, progression
  const wantsChart =
    !detectedFormation &&
    stickerMode !== 'only' &&
    /(?:classement|points?|avance|€|euros?|millions?|progression|record|domination|stat\w*|%)/i.test(clip.subtitle || '');

  // Voice-synced Club / Player Mention Bubbles (filtered + canonical alias dedup)
  const ENTITY_STOPWORDS = new Set([
    'milieu', 'défenseur', 'defenseur', 'attaquant', 'gardien', 'ailier', 'buteur',
    'coach', 'entraîneur', 'entraineur', 'président', 'president', 'équipe', 'equipe',
    'club', 'joueur', 'capitaine', 'pilier', 'leader', 'titre', 'coupe', 'saison',
    'fin', 'avis', 'projet', 'match', 'contrat', 'accord', 'offre', 'prix', 'record',
    'atteindre', 'decouvrir', 'découvrir', 'finaliser', 'renforcer', 'gagner', 'signer',
    'prolonger', 'assurer', 'miser', 'viser', 'prendre', 'penser', 'rester', 'voir',
    'suivre', 'revenir', 'estimer', 'prouver', 'montrer', 'confirmer', 'devenir', 'faire',
    'jouer', 'marquer', 'gérer', 'gerer', 'batir', 'bâtir', 'garder', 'dominer', 'soulever',
  ]);
  const canonEntityKey = (raw: string): string => {
    const t = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, '').trim();
    if (/^(?:fc\s+)?barcelon[ae]|^barca/.test(t)) return 'fc_barcelone';
    if (/^(?:real\s+)?madrid|^real$/.test(t)) return 'real_madrid';
    if (/^(?:paris\s+saint\s+germain|psg)/.test(t)) return 'psg';
    if (/^(?:manchester\s+)?city/.test(t)) return 'man_city';
    return t;
  };
  const entityItems: { name: string; kind: 'club' | 'player'; thumbDataUrl?: string; wordIdx: number; accent: string }[] = [];
  const seenEnt = new Set<string>();
  for (const s of (stats || [])) {
    const isEntity = Boolean(s.thumbDataUrl) || /acteur|joueur|club|[ée]quipe|entra[îi]neur|coach|mise\s+en\s+avant/i.test(s.label || '');
    const nm = String(s.valueText || '').trim();
    const nmLow = nm.toLowerCase();
    const ck = canonEntityKey(nm);
    if (isEntity && nm && !/^\d/.test(nm) && nm.length <= 26 && !ENTITY_STOPWORDS.has(nmLow) && !seenEnt.has(ck)) {
      seenEnt.add(ck);
      const isClub = /\b(?:fc|real|psg|bar[çc]a|barcelone|madrid|city|manchester|arsenal|bayern|juve|juventus|milan|inter|chelsea|liverpool|newcastle|tottenham|benfica|porto|ajax|napoli|roma|sevilla|s[ée]ville|valencia|valence|villarreal|betis|sociedad|atletico|atl[ée]tico|clasico|cl[áa]sico|club|[ée]quipe|lazio|monaco|om|ol|dortmund|liga|ligue|fifa|uefa|coupe|champions|mundo|sport|marca|as|equipe|camp\s*nou|bernabeu|stade|stadium)\b/i.test(`${nm} ${s.label}`);
      entityItems.push({
        name: nm,
        kind: isClub ? 'club' : 'player',
        thumbDataUrl: s.thumbDataUrl,
        wordIdx: s.wordIdx || 0,
        accent: s.accent || (isClub ? '#38BDF8' : '#FFE135'),
      });
    }
  }
  for (const mp of (clip.mentionedPlayers || [])) {
    const nm = String(mp.name || '').trim();
    const nmLow = nm.toLowerCase();
    const ck = canonEntityKey(nm);
    if (nm && !ENTITY_STOPWORDS.has(nmLow) && !seenEnt.has(ck)) {
      seenEnt.add(ck);
      entityItems.push({
        name: nm,
        kind: 'player',
        wordIdx: mp.wordIdx || 0,
        accent: mp.status === 'ABSENT' ? '#F97316' : '#38BDF8',
      });
    }
  }
  // v33: Ensure main player/coach/president portrait appears in rounded-square card in blueprint phase
  if (!entityItems.some((e) => e.kind === 'player') && clip.entityName) {
    const mainNm = String(clip.entityName).trim();
    const mainLow = mainNm.toLowerCase();
    const mainIsClub = /\b(?:fc|real|psg|bar[çc]a|barcelone|madrid|city|manchester|arsenal|bayern|juve|juventus|milan|inter|chelsea|liverpool|newcastle|tottenham|benfica|porto|ajax|napoli|roma|sevilla|s[ée]ville|valencia|valence|villarreal|betis|sociedad|atletico|atl[ée]tico|clasico|cl[áa]sico|club|[ée]quipe|liga|ligue|fifa|uefa|coupe|champions|mundo|sport|marca|camp\s*nou|bernabeu|stade|stadium|actu\s*foot|actualit[ée]|inconnu)\b/i.test(mainNm);
    if (!mainIsClub && mainNm.length >= 3 && mainNm.length <= 28 && !ENTITY_STOPWORDS.has(mainLow)) {
      entityItems.unshift({
        name: mainNm,
        kind: 'player',
        thumbDataUrl: clip.mediaDataUrl,
        wordIdx: 0,
        accent: '#FFE135',
      });
    }
  }

  // v22 2-Phase Hero Spotlight -> Blueprint + Voice-Synced Stickers + Stats + Formation + Chart + Entity Bubbles
  const canReveal = clip.duration >= 1.6;
  const revealRaw = canReveal ? Math.min(1, Math.max(0, (elapsed - 1.05) / 0.40)) : 1;
  const revealP = revealRaw * revealRaw * (3 - 2 * revealRaw);

  const heroBgOpacity = 1 - revealP * 0.84;
  const heroScale = (0.94 + 0.06 * imgSpring) * (1 + revealP * 0.10);
  const heroBlur = revealP * 14;
  const heroFrameW = interpolate(revealP, [0, 1], [840, 1080]);
  const heroFrameH = interpolate(revealP, [0, 1], [780, 1920]);
  const heroFrameTop = interpolate(revealP, [0, 1], [230, 0]);
  const heroFrameRadius = interpolate(revealP, [0, 1], [34, 0]);
  const heroBorderAlpha = Math.max(0, 1 - revealP * 1.4);

  // Voice-synced sticker timing
  const timedStickers = allStickers.map((st, idx) => {
    const rawTrig = (st.wordIdx / Math.max(1, totalWords)) * speechWin - 0.10;
    const minTrig = canReveal ? 1.16 : 0.12;
    const trig = Math.max(minTrig, Math.min(Math.max(minTrig, clip.duration - 0.65), rawTrig));
    return { ...st, trig, idx };
  }).sort((a, b) => a.trig - b.trig);

  // v24 Persistent Explainer Sticker Board: triggered stickers STAY visible (never disappear!)
  const activeList: typeof timedStickers = [];
  const seenStkKey = new Set<string>();
  if (showStickers && revealP > 0.06) {
    for (let i = 0; i < timedStickers.length; i++) {
      const item = timedStickers[i];
      if (elapsed >= item.trig && !seenStkKey.has(item.emoji)) {
        seenStkKey.add(item.emoji);
        activeList.push(item);
        if (activeList.length >= 6) break;
      }
    }
    if (activeList.length === 0 && timedStickers.length > 0 && elapsed >= 1.16) {
      activeList.push(timedStickers[0]);
    }
  }

  // Pick up to 2 voice-synced entities (split persons vs clubs)
  const visibleEntitiesPre = entityItems
    .filter((ent) => {
      const trig = Math.max(1.22, (ent.wordIdx / Math.max(1, totalWords)) * speechWin - 0.15);
      return elapsed >= trig;
    })
    .slice(-2);
  const hasVisiblePerson = visibleEntitiesPre.some((e) => e.kind === 'player');
  const hasVisibleClub = visibleEntitiesPre.some((e) => e.kind === 'club');

  // Dynamic vertical layout so nothing overlaps!
  const hasLowerModule = Boolean(detectedFormation || hasKpis || wantsChart);
  const stickersTop = hasLowerModule ? 256 : (hasVisiblePerson ? 345 : 455);
  const discBase = hasLowerModule
    ? (activeList.length <= 2 ? 122 : (activeList.length <= 4 ? 104 : 92))
    : (hasVisiblePerson ? (activeList.length === 1 ? 148 : 118) : (activeList.length === 1 ? 174 : (activeList.length <= 3 ? 144 : 122)));
  const kpiTop = 430;
  const formationTop = hasKpis ? 565 : 435;
  const chartTop = hasKpis ? 610 : 455;
  // v30: Smart position for rounded-square player/coach/president portraits & club bubbles
  const personSize = hasLowerModule ? 168 : 226;
  const entityTop = hasLowerModule
    ? 865
    : (hasVisiblePerson ? (hasVisibleClub ? 635 : 675) : 760);

  const renderStickerBadge = (
    st: { emoji: string; label: string; color: string },
    size: number,
    tiltDeg: number,
    scaleVal: number,
    opacityVal: number
  ) => (
    <div style={{ transform: `rotate(${tiltDeg}deg) scale(${scaleVal})`, opacity: opacityVal, pointerEvents: 'none' }}>
      {showText ? (
        <div
          style={{
            backgroundColor: 'rgba(11, 20, 38, 0.92)',
            backdropFilter: 'blur(18px)',
            border: `3px solid ${st.color}`,
            borderRadius: 999,
            padding: '12px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            boxShadow: `0 0 28px ${st.color}88, 0 14px 28px rgba(0,0,0,0.48)`,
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
            boxShadow: `0 0 34px ${st.color}88, 0 16px 32px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.22)`,
          }}
        >
          <span style={{ fontSize: Math.round(size * 0.50), lineHeight: 1 }}>{st.emoji}</span>
        </div>
      )}
    </div>
  );

  // Pick up to 2 voice-synced club/player mention bubbles
  const visibleEntities = entityItems
    .filter((ent) => {
      const trig = Math.max(1.22, (ent.wordIdx / Math.max(1, totalWords)) * speechWin - 0.15);
      return elapsed >= trig;
    })
    .slice(-2);

  return (
    <>
      {/* PHASE 2 BACKDROP: Royal-Blue Tactical Blueprint Grid */}
      {revealP > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: revealP * 0.97,
            background: 'radial-gradient(circle at 50% 36%, #0F2D6B 0%, #091A3E 54%, #050D1E 100%)',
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
              height: 820,
              borderRadius: 30,
              border: '1.5px solid rgba(148,197,255,0.18)',
            }}
          />
          {/* v25 Editorial paper/grain texture (subtle, non-strobing) */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.055, pointerEvents: 'none' }}>
            <filter id="scGrain">
              <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#scGrain)" />
          </svg>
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

      {/* PHASE 2A: Voice-Synced Glowing Circular Stickers */}
      {activeList.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            top: stickersTop,
            left: 56,
            right: 56,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: showText ? '18px 22px' : '26px 34px',
            zIndex: 33,
            pointerEvents: 'none',
          }}
        >
          {activeList.map((st, posIdx) => {
            const age = Math.max(0, elapsed - st.trig);
            const popS = spring({ frame: Math.round(age * fps), fps, config: { damping: 9, stiffness: 210 } });
            const steppedT = Math.floor(elapsed * 12) / 12;
            const floatY = Math.sin(steppedT * 4.0 + st.idx * 1.4) * 5.5;
            const tilt = (st.idx % 2 === 0 ? -7 : 7) + Math.sin(elapsed * 2.8 + st.idx) * 1.1;
            return (
              <div key={`${st.idx}-${posIdx}`} style={{ marginTop: floatY }}>
                {renderStickerBadge(st, discBase, tilt, 0.22 + 0.78 * popS, Math.min(1, popS * 1.5))}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* PHASE 2B: Sleek KPI Numbers / Stats Cards */}
      {hasKpis && revealP > 0.1 ? (
        <div
          style={{
            position: 'absolute',
            top: kpiTop,
            left: 72,
            right: 72,
            display: 'grid',
            gridTemplateColumns: kpiStats.length === 1 ? '1fr' : '1fr 1fr',
            gap: 18,
            zIndex: 30,
          }}
        >
          {kpiStats.map((st, idx) => {
            const trig = 1.24 + idx * 0.16;
            if (elapsed < trig) return <div key={idx} />;
            const s = spring({ frame: Math.round((elapsed - trig) * fps), fps, config: { damping: 11, stiffness: 170 } });
            const cntP = Math.min(1, Math.max(0, (elapsed - trig) / 0.50));
            const easeP = 1 - Math.pow(1 - cntP, 3);
            const needsEuro = (/montant|finance|salaire|prix|budget|clause|revenu/i.test(`${st.label || ''}`) || /€|euro/i.test(clip.subtitle || '')) && !/€|\$|£/.test(`${st.valueText}${st.suffix || ''}`) && /^\d/.test(String(st.valueText || '').trim());
            const displayVal =
              typeof st.num === 'number' && !isNaN(st.num) && !/^\d[\d\s]*\s/.test(st.valueText)
                ? `${st.prefix || ''}${formatCounter(st.num * easeP, st.valueText)}${st.suffix || (needsEuro ? ' €' : '')}`
                : `${st.prefix || ''}${st.valueText}${needsEuro ? ' €' : ''}`;
            const accent = st.accent || '#FFE135';
            return (
              <div
                key={idx}
                style={{
                  transform: `translateY(${(1 - s) * 26}px) scale(${0.92 + 0.08 * s})`,
                  opacity: Math.min(1, s * 1.4),
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.88), rgba(9,14,28,0.82))',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 20,
                  padding: '16px 22px',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderLeft: `4.5px solid ${accent}`,
                  boxShadow: '0 14px 30px rgba(0,0,0,0.44)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, color: accent, letterSpacing: 1.2, textTransform: 'uppercase' }}>
                  {st.label}
                </div>
                <div style={{ fontSize: displayVal.length > 12 ? 30 : 38, fontWeight: 900, marginTop: 4, lineHeight: 1.1 }}>
                  {displayVal}
                </div>
                {/* v25 Self-drawing editorial underline annotation (12 frames) */}
                <div
                  style={{
                    height: 3.5,
                    borderRadius: 99,
                    background: accent,
                    marginTop: 8,
                    width: `${Math.round(Math.min(1, Math.max(0, (elapsed - (trig + 0.08)) / 0.40)) * 100)}%`,
                    boxShadow: `0 0 10px ${accent}88`,
                  }}
                />
              </div>
            );
          })}
        </div>
      ) : null}

      {/* PHASE 2C: Static Tactical Formation Diagram (4-3-3, 4-4-2, 4-2-3-1, etc.) */}
      {detectedFormation && revealP > 0.15 ? (
        <StaticFormationCard
          formation={detectedFormation}
          progress={spring({ frame: Math.max(0, Math.round((elapsed - 1.28) * fps)), fps, config: { damping: 12, stiffness: 150 } })}
          accent={theme.primary}
          topPx={formationTop}
        />
      ) : null}

      {/* PHASE 2D: Animated Glassmorphic Chart / Curve */}
      {wantsChart && revealP > 0.15 ? (
        <AnimatedMetricChart
          elapsed={elapsed}
          startSec={1.30}
          accent={/€|million/i.test(clip.subtitle || '') ? '#22C55E' : '#38BDF8'}
          label={/€|million/i.test(clip.subtitle || '') ? 'PROJECTION FINANCIÈRE' : 'COURBE & CLASSEMENT'}
          topPx={chartTop}
        />
      ) : null}

      {/* PHASE 2E (v30): Rounded-Square Portraits for Players/Coach/President + Pill Bubbles for Clubs */}
      {visibleEntities.length > 0 && revealP > 0.12 ? (
        <div
          style={{
            position: 'absolute',
            top: entityTop,
            left: 48,
            right: 48,
            display: 'flex',
            flexWrap: hasLowerModule ? 'nowrap' : 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            zIndex: 34,
          }}
        >
          {visibleEntities.map((ent, idx) => {
            const trig = Math.max(1.22, (ent.wordIdx / Math.max(1, totalWords)) * speechWin - 0.15);
            const s = spring({ frame: Math.max(0, Math.round((elapsed - trig) * fps)), fps, config: { damping: 11, stiffness: 185 } });
            const fakeStat: MotionStat = {
              label: ent.kind === 'club' ? 'CLUB' : 'JOUEUR',
              valueText: ent.name,
              accent: ent.accent,
              wordIdx: ent.wordIdx,
              thumbDataUrl: (ent.kind === 'club' && /champions\s*league/i.test(ent.name)) ? undefined : ent.thumbDataUrl,
              thumbKind: ent.kind === 'club' ? 'crest' : 'player',
            };
            if (ent.kind === 'player') {
              const initials = ent.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || '')
                .join('') || '⚽';
              const isCoachOrPres = /\b(?:coach|entra[îi]neur|pr[ée]sident|laporta|flick|ancelotti|guardiola|arteta|enrique|xavi\s+hern[áa]ndez|deco|al-?khela[ïi]?fi?)\b|^xavi$/i.test(ent.name.trim());
              return (
                <div
                  key={`${ent.name}-${idx}`}
                  style={{
                    position: 'relative',
                    width: personSize,
                    height: personSize,
                    borderRadius: 24,
                    overflow: 'hidden',
                    transform: `translateY(${(1 - s) * 26}px) scale(${0.86 + 0.14 * s})`,
                    opacity: Math.min(1, s * 1.45),
                    background: 'linear-gradient(160deg, #1E3A8A 0%, #0B1426 100%)',
                    border: `2.5px solid ${ent.accent}`,
                    boxShadow: `0 18px 36px rgba(0,0,0,0.55), 0 0 24px ${ent.accent}44`,
                    flexShrink: 0,
                  }}
                >
                  {ent.thumbDataUrl ? (
                    <Img
                      src={ent.thumbDataUrl}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: Math.round(personSize * 0.30),
                        fontWeight: 900,
                        color: '#E2E8F0',
                        letterSpacing: 2,
                      }}
                    >
                      {initials}
                    </div>
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      padding: '22px 10px 10px',
                      background: 'linear-gradient(180deg, rgba(5,13,30,0) 0%, rgba(5,13,30,0.92) 72%)',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 800, color: ent.accent, letterSpacing: 1, textTransform: 'uppercase', lineHeight: 1.1 }}>
                      {isCoachOrPres ? 'DIRIGEANT / COACH' : 'JOUEUR CITÉ'}
                    </div>
                    <div style={{ fontSize: hasLowerModule ? 17 : 20, fontWeight: 900, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                      {ent.name}
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <div
                key={`${ent.name}-${idx}`}
                style={{
                  transform: `translateY(${(1 - s) * 24}px) scale(${0.86 + 0.14 * s})`,
                  opacity: Math.min(1, s * 1.45),
                  background: 'linear-gradient(135deg, rgba(15,23,42,0.92), rgba(9,14,28,0.88))',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 999,
                  padding: '8px 24px 8px 10px',
                  border: `1.5px solid ${ent.accent}`,
                  boxShadow: `0 12px 28px rgba(0,0,0,0.48), 0 0 18px ${ent.accent}44`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  maxWidth: 460,
                }}
              >
                <StatThumb st={fakeStat} size={52} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: ent.accent, letterSpacing: 1, textTransform: 'uppercase' }}>
                    CLUB CITÉ
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ent.name}
                  </div>
                </div>
              </div>
            );
          })}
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
