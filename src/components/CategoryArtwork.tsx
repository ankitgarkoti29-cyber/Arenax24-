import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';
import type { CategoryIconKey } from '../types/tournament';

interface CategoryArtworkProps {
  imageUrl?: string;
  artKey?: string;
  alt: string;
  iconKey?: CategoryIconKey;
  className?: string;
}

function CustomSvgScene({ artKey }: { artKey: string }) {
  switch (artKey) {
    case 'svg_cs_hs':
      // CS HEADSHOT — Crimson & Cobalt Tactical Rooftop Reticle Scene
      return (
        <svg
          viewBox="0 0 640 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Clash Squad Headshot tactical rooftop scope illustration"
        >
          <defs>
            <linearGradient id="cshs-sky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="52%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <radialGradient id="cshs-glow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cshs-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#cshs-sky)" />
          <rect width="640" height="360" fill="url(#cshs-glow)" />
          {/* Distant skyline silhouettes */}
          <path
            d="M0 245 L45 245 L45 165 L110 165 L110 210 L160 210 L160 130 L235 130 L235 205 L290 205 L290 155 L350 155 L350 220 L420 220 L420 120 L495 120 L495 190 L560 190 L560 150 L640 150 L640 360 L0 360 Z"
            fill="#090d16"
            opacity="0.88"
          />
          {/* Tactical rooftop ledge & diagonal beams */}
          <polygon points="0,285 260,235 640,300 640,360 0,360" fill="url(#cshs-steel)" />
          <line x1="0" y1="285" x2="640" y2="300" stroke="#60a5fa" strokeWidth="2" opacity="0.35" />
          {/* Four-bar diagonal hazard stripes */}
          <g opacity="0.22" fill="#f8fafc">
            <polygon points="35,360 85,275 110,275 60,360" />
            <polygon points="105,360 155,275 180,275 130,360" />
          </g>
          {/* Sniper & squad silhouettes flanking reticle */}
          <path d="M98 282 L115 208 L142 198 L162 215 L178 265 L154 275 L146 298 L98 298 Z" fill="#020617" />
          <circle cx="136" cy="184" r="14" fill="#020617" />
          <path d="M510 292 L495 215 L470 205 L446 225 L430 278 L465 288 L475 305 L520 305 Z" fill="#020617" />
          <circle cx="478" cy="189" r="14" fill="#020617" />
          {/* Central optical precision crosshair */}
          <g transform="translate(320, 168)">
            <circle r="96" fill="none" stroke="#93c5fd" strokeWidth="2.5" opacity="0.5" />
            <circle r="76" fill="none" stroke="#f8fafc" strokeWidth="3.5" opacity="0.92" />
            <circle r="48" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="10 8" opacity="0.9" />
            <line x1="-128" y1="0" x2="-34" y2="0" stroke="#f8fafc" strokeWidth="3" />
            <line x1="34" y1="0" x2="128" y2="0" stroke="#f8fafc" strokeWidth="3" />
            <line x1="0" y1="-122" x2="0" y2="-34" stroke="#f8fafc" strokeWidth="3" />
            <line x1="0" y1="34" x2="0" y2="122" stroke="#f8fafc" strokeWidth="3" />
            <circle r="9" fill="#ef4444" />
            <circle r="4" fill="#ffffff" />
            {/* Corner optic brackets */}
            <path d="M-112 -72 L-112 -96 L-88 -96 M112 -72 L112 -96 L88 -96 M-112 72 L-112 96 L-88 96 M112 72 L112 96 L88 96" fill="none" stroke="#60a5fa" strokeWidth="3" />
          </g>
          {/* Floating embers / sparks */}
          <circle cx="218" cy="94" r="3" fill="#fca5a5" opacity="0.85" />
          <circle cx="428" cy="86" r="2.5" fill="#93c5fd" opacity="0.9" />
          <circle cx="385" cy="242" r="3.5" fill="#ef4444" opacity="0.7" />
        </svg>
      );

    case 'svg_lw_special':
      // LONE WOLF SPECIAL — Golden Desert Colosseum & Crowned Arena Emblem
      return (
        <svg
          viewBox="0 0 640 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Lone Wolf Special golden arena illustration"
        >
          <defs>
            <linearGradient id="lws-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="48%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
            <radialGradient id="lws-sun" cx="50%" cy="48%" r="42%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#451a03" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lws-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#lws-bg)" />
          <rect width="640" height="360" fill="url(#lws-sun)" />
          {/* Sun rays */}
          <g fill="#fbbf24" opacity="0.12">
            <polygon points="320,175 0,0 110,0" />
            <polygon points="320,175 210,0 310,0" />
            <polygon points="320,175 390,0 490,0" />
            <polygon points="320,175 560,0 640,40" />
          </g>
          {/* Steel colosseum arches */}
          <path d="M0 290 Q120 120 220 265 L220 360 L0 360 Z" fill="#18181b" opacity="0.9" />
          <path d="M640 290 Q520 120 420 265 L420 360 L640 360 Z" fill="#18181b" opacity="0.9" />
          {/* Arena floor perspective grid */}
          <polygon points="0,305 640,305 640,360 0,360" fill="#09090b" />
          <ellipse cx="320" cy="306" rx="190" ry="26" fill="none" stroke="#f59e0b" strokeWidth="2.5" opacity="0.65" />
          <ellipse cx="320" cy="306" rx="115" ry="14" fill="none" stroke="#fde68a" strokeWidth="1.5" opacity="0.55" />
          {/* Hexagonal special shield & crown emblem */}
          <g transform="translate(320, 165)">
            <polygon points="0,-102 88,-52 88,52 0,102 -88,52 -88,-52" fill="#09090b" stroke="url(#lws-gold)" strokeWidth="6" />
            <polygon points="0,-82 70,-42 70,42 0,82 -70,42 -70,-42" fill="#1c1917" stroke="#fde68a" strokeWidth="1.5" opacity="0.7" />
            {/* Crown silhouette */}
            <path d="M-44 26 L-52 -24 L-20 0 L0 -38 L20 0 L52 -24 L44 26 Z" fill="url(#lws-gold)" />
            <rect x="-44" y="34" width="88" height="10" rx="3" fill="#fde68a" />
          </g>
          {/* Floating angular shards */}
          <polygon points="150,95 170,82 162,106" fill="#fcd34d" opacity="0.65" />
          <polygon points="485,108 508,92 496,120" fill="#fcd34d" opacity="0.6" />
        </svg>
      );

    case 'svg_lw_challenge':
      // LONE WOLF CHALLENGE — Electric Blue Iron Cage Lightning Gauntlet
      return (
        <svg
          viewBox="0 0 640 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Lone Wolf Challenge electric arena gauntlet illustration"
        >
          <defs>
            <linearGradient id="lwc-sky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="50%" stopColor="#0c4a6e" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            <linearGradient id="lwc-bolt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#lwc-sky)" />
          {/* Diagonal industrial mesh lines */}
          <g stroke="#38bdf8" strokeWidth="1" opacity="0.14">
            <line x1="0" y1="0" x2="260" y2="360" />
            <line x1="120" y1="0" x2="380" y2="360" />
            <line x1="240" y1="0" x2="500" y2="360" />
            <line x1="360" y1="0" x2="620" y2="360" />
            <line x1="640" y1="0" x2="380" y2="360" />
            <line x1="520" y1="0" x2="260" y2="360" />
            <line x1="400" y1="0" x2="140" y2="360" />
          </g>
          {/* Steel containers left & right */}
          <polygon points="0,190 165,220 165,360 0,360" fill="#0f172a" />
          <polygon points="640,185 475,215 475,360 640,360" fill="#0f172a" />
          <rect x="20" y="215" width="120" height="12" fill="#1e293b" />
          <rect x="20" y="242" width="120" height="12" fill="#1e293b" />
          <rect x="500" y="212" width="120" height="12" fill="#1e293b" />
          <rect x="500" y="240" width="120" height="12" fill="#1e293b" />
          {/* Central jagged lightning ridge dividing 1v1 sides */}
          <polygon
            points="350,0 265,148 318,148 258,288 378,125 322,125 398,0"
            fill="url(#lwc-bolt)"
          />
          {/* Arena floor glow */}
          <ellipse cx="320" cy="322" rx="220" ry="38" fill="#38bdf8" opacity="0.2" />
          <path d="M0 322 L640 322 L640 360 L0 360 Z" fill="#020617" opacity="0.86" />
          {/* Duel ring */}
          <circle cx="320" cy="176" r="102" fill="none" stroke="#bae6fd" strokeWidth="2.5" opacity="0.4" />
          <circle cx="320" cy="176" r="126" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="18 12" opacity="0.35" />
          {/* Rival visors */}
          <rect x="192" y="164" width="22" height="8" rx="4" fill="#38bdf8" opacity="0.85" />
          <rect x="426" y="164" width="22" height="8" rx="4" fill="#60a5fa" opacity="0.85" />
        </svg>
      );

    case 'svg_cs_special':
      // CLASH SQUAD SPECIAL — Emerald & Graphite Cargo Yard 4-Wing Formation
      return (
        <svg
          viewBox="0 0 640 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Clash Squad Special tactical cargo yard illustration"
        >
          <defs>
            <linearGradient id="css-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="48%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <radialGradient id="css-smoke" cx="50%" cy="68%" r="48%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.48" />
              <stop offset="65%" stopColor="#059669" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="url(#css-bg)" />
          <rect width="640" height="360" fill="url(#css-smoke)" />
          {/* Shipping crate yard blocks */}
          <rect x="-10" y="110" width="160" height="250" fill="#090d16" />
          <rect x="18" y="138" width="18" height="190" fill="#134e4a" opacity="0.55" />
          <rect x="52" y="138" width="18" height="190" fill="#134e4a" opacity="0.55" />
          <rect x="490" y="95" width="160" height="265" fill="#090d16" />
          <rect x="520" y="128" width="18" height="200" fill="#1e3a8a" opacity="0.5" />
          <rect x="556" y="128" width="18" height="200" fill="#1e3a8a" opacity="0.5" />
          {/* Tactical ground smoke */}
          <ellipse cx="220" cy="300" rx="180" ry="62" fill="#10b981" opacity="0.22" />
          <ellipse cx="420" cy="308" rx="190" ry="66" fill="#059669" opacity="0.18" />
          {/* Four-bar squad chevron crest */}
          <g transform="translate(320, 174)">
            <polygon points="0,-96 96,-18 70,12 0,-46 -70,12 -96,-18" fill="#34d399" opacity="0.92" />
            <polygon points="0,-38 96,40 70,70 0,12 -70,70 -96,40" fill="#ecfdf5" opacity="0.95" />
            <polygon points="0,24 68,80 0,118 -68,80" fill="#10b981" opacity="0.88" />
            <polygon points="0,-96 28,-74 0,-52 -28,-74" fill="#ffffff" />
          </g>
          {/* Floating tactical rings */}
          <circle cx="320" cy="174" r="128" fill="none" stroke="#6ee7b7" strokeWidth="1.5" opacity="0.32" />
        </svg>
      );

    case 'svg_cs_headshot_pro':
      // CLASH SQUAD HEADSHOT — Indigo / Royal Blue Diamond Gantry Lock
      return (
        <svg
          viewBox="0 0 640 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Clash Squad Headshot diamond gantry target illustration"
        >
          <defs>
            <linearGradient id="cshp-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="48%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="cshp-blade" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#cshp-bg)" />
          {/* Steel gantry trusses */}
          <polygon points="0,0 135,0 60,360 0,360" fill="#090d16" opacity="0.72" />
          <polygon points="640,0 505,0 580,360 640,360" fill="#090d16" opacity="0.72" />
          <line x1="0" y1="90" x2="640" y2="90" stroke="#bfdbfe" strokeWidth="1" opacity="0.18" />
          <line x1="0" y1="270" x2="640" y2="270" stroke="#bfdbfe" strokeWidth="1" opacity="0.18" />
          {/* Concentric tilted diamond target lock */}
          <g transform="translate(320, 178)">
            <rect x="-86" y="-86" width="172" height="172" transform="rotate(45)" fill="#0f172a" stroke="#93c5fd" strokeWidth="4" opacity="0.88" />
            <rect x="-64" y="-64" width="128" height="128" transform="rotate(45)" fill="none" stroke="url(#cshp-blade)" strokeWidth="2.5" opacity="0.95" />
            <rect x="-38" y="-38" width="76" height="76" transform="rotate(45)" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2" />
            {/* Precision crosshairs */}
            <line x1="-152" y1="0" x2="-48" y2="0" stroke="#ffffff" strokeWidth="3.5" />
            <line x1="48" y1="0" x2="152" y2="0" stroke="#ffffff" strokeWidth="3.5" />
            <line x1="0" y1="-132" x2="0" y2="-48" stroke="#ffffff" strokeWidth="3.5" />
            <line x1="0" y1="48" x2="0" y2="132" stroke="#ffffff" strokeWidth="3.5" />
            {/* Inner lock dot */}
            <polygon points="0,-16 16,0 0,16 -16,0" fill="#ffffff" />
            <circle r="4" fill="#1d4ed8" />
          </g>
          {/* Side accent ticks */}
          <rect x="92" y="172" width="38" height="10" rx="2" fill="#93c5fd" opacity="0.65" />
          <rect x="510" y="172" width="38" height="10" rx="2" fill="#93c5fd" opacity="0.65" />
        </svg>
      );

    default:
      return null;
  }
}

export function CategoryArtwork({
  imageUrl,
  artKey,
  alt,
  iconKey = 'crosshair',
  className = 'w-full h-full',
}: CategoryArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  if (artKey) {
    return <CustomSvgScene artKey={artKey} />;
  }

  return (
    <div
      className={`${className} flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-blue-950 to-zinc-900 text-white`}
      aria-label={alt}
    >
      <div className="p-3 rounded-xl bg-white/10 border border-white/15 mb-2">
        <CategoryIcon iconKey={iconKey} className="w-6 h-6 text-blue-300" />
      </div>
      <span className="font-display font-bold uppercase tracking-wider text-sm text-zinc-200 px-3 text-center">
        {alt}
      </span>
    </div>
  );
}
