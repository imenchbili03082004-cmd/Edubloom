import type { ReactNode } from 'react';
import type { Course } from '../../types';

export const C = { navy: '#03254E', burg: '#AC355E', blush: '#E5C2C0', green: '#329F5B', cream: '#F2EDE7', leaf: '#CFE9D9' };

interface P {
  className?: string;
}

function Svg({ viewBox, className, children, sw = 2 }: P & { viewBox: string; children: ReactNode; sw?: number }) {
  return (
    <svg viewBox={viewBox} className={className} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}


export const Sparkle = ({ className }: P) => (
  <Svg viewBox="0 0 24 24" className={className}>
    <path d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" />
  </Svg>
);

export const Squiggle = ({ className }: P) => (
  <Svg viewBox="0 0 120 20" className={className}>
    <path d="M3 12C12 2 20 2 28 10S44 18 52 10S68 2 76 10S92 18 100 10S112 6 117 9" />
  </Svg>
);

export const CurvedArrow = ({ className }: P) => (
  <Svg viewBox="0 0 120 80" className={className}>
    <path d="M6 10C50 0 100 20 108 62" />
    <path d="M96 52L108 64L116 48" />
  </Svg>
);

export const Flower = ({ className }: P) => (
  <Svg viewBox="0 0 40 40" className={className}>
    <circle cx="20" cy="9" r="6" />
    <circle cx="31" cy="17" r="6" />
    <circle cx="27" cy="30" r="6" />
    <circle cx="13" cy="30" r="6" />
    <circle cx="9" cy="17" r="6" />
    <circle cx="20" cy="21" r="4" fill="currentColor" />
  </Svg>
);

export const Loop = ({ className }: P) => (
  <Svg viewBox="0 0 120 40" className={className}>
    <path d="M4 30C20 30 24 6 38 10C52 14 42 34 32 28C22 22 40 6 60 14C80 22 90 30 116 12" />
  </Svg>
);


export const BookMotif = ({ className }: P) => (
  <Svg viewBox="0 0 100 100" className={className}>
    <path d="M12 28C30 20 44 22 50 30C56 22 70 20 88 28V76C70 68 56 70 50 78C44 70 30 68 12 76Z" fill={C.cream} />
    <path d="M50 30V78" />
    <path d="M22 38C32 34 40 36 44 40M22 50C32 46 40 48 44 52" strokeWidth={1.5} />
  </Svg>
);
export const BulbMotif = ({ className }: P) => (
  <Svg viewBox="0 0 100 100" className={className}>
    <path d="M50 14C34 14 24 26 24 40C24 52 32 58 36 66V72H64V66C68 58 76 52 76 40C76 26 66 14 50 14Z" fill={C.cream} />
    <path d="M38 80H62M42 88H58M44 46L50 54L56 46" />
  </Svg>
);
export const PlantMotif = ({ className }: P) => (
  <Svg viewBox="0 0 100 100" className={className}>
    <path d="M50 66C50 52 50 44 50 34" />
    <path d="M50 56C38 56 30 48 30 38C42 38 50 46 50 56Z" fill={C.green} />
    <path d="M50 46C60 46 70 40 70 28C58 28 50 36 50 46Z" fill={C.green} />
    <path d="M34 66H66L61 90H39Z" fill={C.blush} />
  </Svg>
);
export const PencilMotif = ({ className }: P) => (
  <Svg viewBox="0 0 100 100" className={className}>
    <path d="M64 20L80 32L36 84L18 88L22 70Z" fill={C.cream} />
    <path d="M22 70L34 80M56 28L72 40" />
  </Svg>
);
export const CapMotif = ({ className }: P) => (
  <Svg viewBox="0 0 100 100" className={className}>
    <path d="M50 24L92 44L50 64L8 44Z" fill={C.cream} />
    <path d="M26 54V70C36 80 64 80 74 70V54M92 44V66" />
  </Svg>
);
const motifs = [BookMotif, BulbMotif, PlantMotif, PencilMotif, CapMotif];


const blobPaths = [
  'M40 100C30 60 70 25 110 30C155 35 180 70 170 115C160 160 120 180 80 170C50 163 48 130 40 100Z',
  'M30 90C40 50 90 20 135 35C175 48 185 95 165 135C145 175 95 185 60 160C30 138 24 115 30 90Z',
  'M55 40C95 15 155 30 170 80C185 130 150 175 100 180C55 184 20 150 25 105C28 75 35 52 55 40Z',
];
export function Blob({ variant = 0, className }: P & { variant?: number }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={blobPaths[variant % blobPaths.length]} />
    </svg>
  );
}

export function OrganicDivider({ className = '', fill = '#F7F3EE' }: P & { fill?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-10 w-full sm:h-16 ${className}`} aria-hidden="true">
      <path d="M0 40C120 10 240 10 360 36C480 62 600 70 720 48C840 26 960 6 1080 20C1200 34 1320 60 1440 36V80H0Z" fill={fill} />
    </svg>
  );
}


const spark = (x: number, y: number, s: number, fill: string) => (
  <path key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke="none" d="M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z" />
);

export function HeroIllustration({ className }: P) {
  return (
    <svg viewBox="0 0 480 440" className={className} fill="none" stroke={C.navy} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Hand-drawn open book with a sprouting plant and a glowing lightbulb">
      <path d="M70 220C50 130 130 50 240 55C350 60 430 120 425 225C420 330 340 395 235 390C130 385 90 310 70 220Z" fill={C.blush} stroke="none" />
      <path d="M52 340C34 310 64 276 98 290C126 302 122 344 92 354C76 359 58 352 52 340Z" fill={C.leaf} stroke="none" />
      {}
      <g className="animate-float-slow">
        <path d="M370 80C350 80 338 96 338 112C338 126 348 134 352 144V152H388V144C392 134 402 126 402 112C402 96 390 80 370 80Z" fill={C.cream} />
        <path d="M356 160H384M360 168H380M362 120C366 112 374 112 378 120" />
        <g stroke={C.burg}>
          <path d="M370 56V66M404 68L397 76M336 68L343 76M424 108H412M316 108H328" />
        </g>
      </g>
      {}
      <path d="M110 300C165 278 214 284 240 306C266 284 315 278 370 300V352C315 330 266 336 240 358C214 336 165 330 110 352Z" fill={C.cream} />
      <path d="M240 306V358" />
      <path d="M135 314C170 303 200 307 222 320M135 330C170 319 200 323 222 336M258 320C280 307 310 303 345 314M258 336C280 323 310 319 345 330" strokeWidth={1.5} />
      {}
      <g className="animate-sway" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        <path d="M240 306C236 270 246 236 240 200" />
        <path d="M239 262C214 258 198 238 203 216C227 216 241 238 239 262Z" fill={C.green} />
        <path d="M242 238C266 234 284 214 279 192C255 192 241 214 242 238Z" fill={C.green} />
        <g transform="translate(240 188)">
          <circle cx="0" cy="-10" r="7" fill={C.blush} />
          <circle cx="9.5" cy="-3" r="7" fill={C.blush} />
          <circle cx="6" cy="8" r="7" fill={C.blush} />
          <circle cx="-6" cy="8" r="7" fill={C.blush} />
          <circle cx="-9.5" cy="-3" r="7" fill={C.blush} />
          <circle cx="0" cy="0" r="5" fill={C.burg} stroke={C.burg} />
        </g>
      </g>
      {}
      <g stroke={C.burg}>
        <path d="M330 150C312 190 292 200 266 206" className="draw-line" />
        <path d="M276 192L264 207L282 212" />
      </g>
      {}
      <path d="M330 372L398 304L414 320L346 388Z" fill={C.cream} />
      <path d="M330 372L322 396L346 388M390 312L406 328" />
      {}
      <path d="M90 392C105 374 120 374 135 392S165 410 180 392" stroke={C.burg} />
      {spark(96, 118, 1.3, C.burg)}
      {spark(142, 84, 0.8, C.navy)}
      {spark(430, 250, 1, C.burg)}
      {spark(176, 190, 0.7, C.green)}
      <circle cx="120" cy="230" r="3" fill={C.navy} stroke="none" />
      <circle cx="404" cy="190" r="3" fill={C.navy} stroke="none" />
    </svg>
  );
}


export function Reader({ className }: P) {
  return (
    <svg viewBox="0 0 220 240" className={className} fill="none" stroke={C.navy} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="A small illustrated reader with a sprout on their head">
      <path d="M58 232C58 168 80 138 110 138C140 138 162 168 162 232Z" fill={C.blush} />
      <path d="M110 58C110 46 112 40 118 34" />
      <path d="M118 34C128 30 136 36 134 44C126 46 119 42 118 34Z" fill={C.green} />
      <circle cx="110" cy="92" r="34" fill={C.cream} />
      <path d="M78 88C76 56 100 44 120 48C142 52 150 72 142 90C134 74 118 70 104 74C94 77 84 82 78 88Z" fill={C.navy} />
      <path d="M96 98Q101 102 106 98M116 98Q121 102 126 98M102 110Q110 117 118 110" />
      <circle cx="92" cy="108" r="3.5" fill={C.burg} stroke="none" opacity="0.5" />
      <circle cx="130" cy="108" r="3.5" fill={C.burg} stroke="none" opacity="0.5" />
      <path d="M68 170L110 162L152 170V214L110 206L68 214Z" fill="#F5DCE4" />
      <path d="M110 162V206M80 180L100 176M80 192L100 188M120 176L140 180M120 188L140 192" strokeWidth={1.5} />
      <circle cx="70" cy="196" r="7" fill={C.cream} />
      <circle cx="150" cy="196" r="7" fill={C.cream} />
      {spark(24, 40, 1.2, C.burg)}
      {spark(176, 28, 0.9, C.green)}
      <path d="M170 70C180 64 190 70 186 80" stroke={C.burg} />
    </svg>
  );
}


export type EmptyKind = 'books' | 'bell' | 'search' | 'plant';

export function EmptyIllustration({ kind = 'plant', className = 'h-32 w-40' }: { kind?: EmptyKind; className?: string }) {
  const common = { className, fill: 'none', stroke: C.navy, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, viewBox: '0 0 160 130' };
  return (
    <svg {...common}>
      <path d="M22 70C14 40 46 14 84 18C122 22 148 50 140 88C132 120 96 124 66 118C40 112 28 96 22 70Z" fill={C.blush} stroke="none" opacity="0.7" />
      {kind === 'books' && (
        <g>
          <rect x="44" y="88" width="72" height="16" rx="2" fill={C.cream} />
          <rect x="52" y="72" width="60" height="16" rx="2" fill="#F5DCE4" />
          <rect x="46" y="56" width="66" height="16" rx="2" fill={C.cream} />
          <path d="M56 96H72M62 80H76M56 64H70" strokeWidth={1.5} />
          <path d="M96 56C96 44 100 38 106 32" />
          <path d="M106 32C116 30 122 36 120 44C112 46 106 42 106 32Z" fill={C.green} />
        </g>
      )}
      {kind === 'bell' && (
        <g>
          <path d="M80 28C60 28 54 46 54 64C54 78 46 84 42 90H118C114 84 106 78 106 64C106 46 100 28 80 28Z" fill={C.cream} />
          <path d="M72 98C74 106 86 106 88 98M80 20V28" />
          <g stroke={C.burg}>
            <path d="M120 40L128 34M126 54H136M34 44L26 38" />
          </g>
        </g>
      )}
      {kind === 'search' && (
        <g>
          <circle cx="72" cy="62" r="26" fill={C.cream} />
          <path d="M92 82L116 106" strokeWidth={4} stroke={C.burg} />
          <path d="M60 62C62 54 68 50 76 50" strokeWidth={1.5} />
        </g>
      )}
      {kind === 'plant' && (
        <g>
          <path d="M80 92C80 76 80 66 80 52" />
          <path d="M80 80C64 80 54 70 54 58C70 58 80 68 80 80Z" fill={C.green} />
          <path d="M80 66C94 66 106 58 106 44C92 44 80 54 80 66Z" fill={C.green} />
          <path d="M60 92H100L94 116H66Z" fill={C.cream} />
        </g>
      )}
      <path d="M126 24L128 30L134 32L128 34L126 40L124 34L118 32L124 30Z" fill={C.burg} stroke="none" />
    </svg>
  );
}


const tones = [
  { bg: '#F2DEDD', fg: '#AC355E', blob: '#E5C2C0' },
  { bg: '#E9F5EE', fg: '#206B3D', blob: '#CFE9D9' },
  { bg: '#E8E0D6', fg: '#03254E', blob: '#E5C2C0' },
  { bg: '#F8EDEC', fg: '#03254E', blob: '#CFE9D9' },
];

export function CourseArt({ course, className = 'h-36' }: { course: Pick<Course, 'id' | 'category'>; className?: string }) {
  const seed = course.id + course.category.length;
  const tone = tones[seed % tones.length];
  const Motif = motifs[seed % motifs.length];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: tone.bg, color: C.navy }} aria-hidden="true">
      <Blob variant={seed} className="absolute -right-6 -top-8 h-44 w-44 opacity-90" />
      <div className="absolute -right-6 -top-8 h-44 w-44" style={{ color: tone.blob }}>
        <Blob variant={seed} className="h-full w-full" />
      </div>
      <Motif className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2" />
      <Sparkle className="absolute bottom-3 left-4 h-4 w-4" />
      <Squiggle className="absolute bottom-3 right-4 h-4 w-16" />
      <div className="absolute left-4 top-4 h-2 w-2 rounded-full" style={{ background: tone.fg }} />
    </div>
  );
}
