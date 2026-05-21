"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Leva, useControls } from "leva";

// ── Image paths ────────────────────────────────────────────────────────────────
// project-11 is a .jpg; all others are .png
const IMAGES = Array.from({ length: 25 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  const ext = i === 10 ? "jpg" : "png";
  return `/images/project-${n}.${ext}`;
});

// ── Per-project metadata ───────────────────────────────────────────────────────
// Order matches the CSV "File Name (Image)" column — entry N → project-0N.png.
// A video project opens in the 16:9 lightbox instead of the circular maximize.
// `src` accepts a full share URL or a bare id for vimeo/youtube; a direct file
// URL (.mp4/.webm/.mov) for "file".
type ProjectMedia =
  | { kind: "vimeo"; src: string }
  | { kind: "youtube"; src: string }
  | { kind: "file"; src: string };

type ProjectData = {
  title: string;
  artist: string;
  year?: string;
  role?: string; // Theo's headline role
  credits?: string; // contribution details / track listing
  release?: string; // production / label credit
  press?: string;
  source?: string; // press attribution
  placement?: string; // editorial playlist placement
  link?: string;
  media?: ProjectMedia; // present → video project (opens in lightbox)
};

const IMAGE_DATA: ProjectData[] = [
  {
    title: "Dolór",
    artist: "Malick Koly",
    year: "2023",
    role: "Songwriter",
    credits: "Acoustic Guitar, Stereo/Atmos Mix Assist",
    release: "Produced by Steve Jordan",
    press:
      "With an intricate sonic tapestry woven together by poignant lyricism, the captivating track is accompanied by a dreamy music video that elevates the visceral musicality with its reflection on growth and healing.",
    source: "Ear Milk",
    link: "https://open.spotify.com/album/0AS7hVMJAdWOWh1xDB8LuS",
  },
  {
    title: "DECEIVER",
    artist: "Jhung",
    year: "2026",
    role: "Producer",
    credits: "Production, Engineering, 12-String Guitar, Guitar",
    release: "Produced, Written & Performed by Jhung Kim",
    link: "https://open.spotify.com/album/3fCzoPi7tBIaJSWnaoFSRR",
  },
  {
    title: "TWENTY3",
    artist: "Jackson August",
    year: "2024",
    role: "Producer",
    credits:
      "Production, Electric & Acoustic Guitars, Synths, Vocal Recording Engineer",
    release: "Written & Produced by Jackson August",
    placement: "Featured on Spotify Editorial Playlists",
    link: "https://open.spotify.com/album/6p0Za1dBCCOho3AtUgtJ8U",
  },
  {
    title: "IT'S OVER",
    artist: "Jackson August (feat. Yoshi T.)",
    year: "2023",
    role: "Producer",
    credits: "Electric Guitars, Synths, Vocal Recording Engineer",
    release: "Written & Produced by Jackson August",
    press:
      "'ITS OVER' opens with the sound of tape being rewound before engulfing the listener with surfy guitar riffs and echoey vocals singing the insanely catchy hook. Yoshi's presence and soothing vocals on the track bring a warm, rich texture to the chaotic yet sleek instrumentation, complementing the sonic world Jackson August has so carefully crafted.",
    source: "Ones To Watch",
    placement: "Featured on Spotify Editorial Playlists",
    link: "https://open.spotify.com/track/5sIPhxUbunhlJtp8jbqoTw",
  },
  {
    title: "Do You Still Think About Me?",
    artist: "NONEWFRIENDS",
    role: "Producer",
    credits: "Executive Producer (tracks 1–4)",
    placement: "Featured on Spotify Editorial Playlists",
  },
  {
    title: "talk sweet, strike gold",
    artist: "Father Koi",
    year: "2025",
    role: "Producer",
    credits: "Guitar (tracks 2 & 3)",
    release: "Mastered by Sarah Register",
    press:
      "Expansive in its sound yet intimate in its lyrical content, with layered soundbites and soundscapes that all fit together in a way that's exciting, unexpected, and deeply satisfying.",
    source: "Lily Crandall",
    placement: "Featured on Spotify Editorial Playlists",
    link: "https://open.spotify.com/album/3OUKcviejn8rHjLTm0FeWE",
  },
  {
    title: "Lovesong",
    artist: "Father Koi",
    year: "2025",
    role: "Producer",
    credits: "Guitar, Recording Engineer, Vocal Producer",
    release: "Mastered by Sarah Register",
    placement: "Featured on Spotify Editorial Playlists",
  },
  {
    title: "FAMOUS",
    artist: "Laura Elliot, Jackson August",
    role: "Songwriter",
    link: "https://open.spotify.com/track/3YHdwWlFLf0KdsXSIZUzFI",
  },
  {
    title: "HiM8",
    artist: "Malick Koly",
    year: "2025",
    role: "Producer",
    credits:
      "Acoustic Guitar, Recording Engineer, Vocal Recording Engineer, Tape Operator",
    release: "Warner Music France",
    press:
      "I love a captivating song. I can't quite put my finger on how to define that, but some songs just demand your attention, and not in an aggressive way. It's more like… You can't help but bear witness. It's like, folkgaze in a way. It just takes up all the space in your head as it builds. Just incredible art here.",
    source: "Vice",
    placement: "Featured on Apple Music Editorial Playlists",
    link: "https://open.spotify.com/track/75zf2W8afLNkvS75BRKCcw",
  },
  {
    title: "Toxic Nothing",
    artist: "Malick Koly",
    year: "2026",
    role: "Producer",
    credits: "Electric Guitar",
    release: "Warner Music France",
    placement: "Featured on Apple Music Editorial Playlists",
    link: "https://open.spotify.com/track/4DHi7334Ra7FX9iMdcjU9P",
  },
  {
    title: "BZZaR",
    artist: "Malick Koly",
    year: "2026",
    role: "Producer",
    credits: "Electric Guitar (tracks 1 & 2)",
    release: "Warner Music France",
    link: "https://open.spotify.com/track/62JGRncUk4l82SLfPPNgsJ",
  },
  {
    title: "I Feel So Free",
    artist: "Madonna",
    year: "2026",
    role: "Assistant Engineer",
    release: "Madonna, Stuart Price, Arca",
    link: "https://open.spotify.com/track/04o2ES37jkiK5Qy8PR5XLk",
  },
  {
    title: "New Perspective",
    artist: "Steve Smith & Vital Information",
    year: "2025",
    role: "Assistant Engineer",
    release: "Mixed by Kosta Kamcev",
    link: "https://open.spotify.com/album/44mwQOI0Rn9H1Ug7YO9snk",
  },
  {
    title: "Swing Forever",
    artist: "Spanish Harlem Orchestra",
    year: "2024",
    role: "Assistant Engineer",
    release: "Feat. Gilberto Santa Rosa",
    link: "https://open.spotify.com/track/3JLHeObMckykKk5JSyYEVt",
  },
  {
    title: "Salsa Navidad",
    artist: "Spanish Harlem Orchestra",
    year: "2025",
    role: "Assistant Engineer",
    link: "https://open.spotify.com/album/4KfWmSDceezEppcWVKZCR2",
  },
  {
    title: "The End",
    artist: "Jisatzu",
    year: "2025",
    role: "Mixing / Mastering Engineer",
    release: "Produced, Written & Performed by Quintin Zoto",
    press:
      "Sonically expansive and emotionally layered. Blending rock guitars, jazz chords, analog drum machines, and synth-laced textures, the track evokes the best of '80s nostalgia while sounding completely of the now. Mixed analogue by Theo Rogers using vintage outboard gear, the song maintains an organic and tactile warmth rarely found in modern productions.",
    source: "Music Crowns UK",
    link: "https://open.spotify.com/track/7qluDoM9BwR7lyBtGBQhAd",
  },
  {
    title: "Full Moon",
    artist: "Stony Kill",
    year: "2025",
    role: "Recording Engineer",
    link: "https://open.spotify.com/track/53b84FYchw30oE0Ce6NyMN",
  },
  {
    title: "Heaven For Now",
    artist: "Malick Koly (feat. Ron Carter & Vernon Reid)",
    year: "2023",
    role: "Guitar",
    credits: "Electric Guitar, Stereo/Atmos Mix Assist",
    release: "Produced by Steve Jordan",
    link: "https://www.youtube.com/watch?v=vcB8RAXMmKA",
  },
  {
    title: "Professional Void",
    artist: "Astronauts, etc.",
    year: "2025",
    role: "Recording Engineer",
    credits: "Track 6",
    link: "https://music.apple.com/us/album/attractor/1802280853?i=1802280859",
  },
  {
    title: "Visions Of You",
    artist: "CJ Sooy",
    year: "2026",
    role: "Producer",
    credits:
      "Production, Recording Engineer, Arranger, Piano, Bass Guitar, Bass Synthesizer",
    release: "Mixed by Grammy Winner Justin Miller",
    link: "https://open.spotify.com/track/1OB1443ZHC7r2NYjiwuLqC",
  },
  {
    title: "Stormy",
    artist: "CJ Sooy",
    year: "2026",
    role: "Producer",
    credits: "Production, Recording Engineer, Piano, Bass Guitar",
    release: "Mixed by Grammy Winner Justin Miller",
    link: "https://open.spotify.com/track/15oS0FMd8tfBI7fqjGwYE0",
  },
  {
    title: "Oblivion",
    artist: "Maya Ruth",
    year: "2024",
    role: "Recording Engineer",
    release: "Produced by Maya Ruth & Jason Altshuler",
    link: "https://open.spotify.com/track/2v4WKfpY6PxroVys6J09Jp",
  },
  {
    title: "Park Song",
    artist: "Maya Ruth",
    year: "2025",
    role: "Recording Engineer",
    release: "Produced by Maya Ruth & Jason Altshuler",
    link: "https://open.spotify.com/album/2Ni3DtueZUJXFG7B6rieTe",
  },
  {
    title: "New Years",
    artist: "Father Koi",
    year: "2022",
    role: "Songwriter",
    credits: "Guitar",
    link: "https://open.spotify.com/track/7k5V4eLIE4Xa5S7eepW2Co",
  },
  {
    title: "Hello Best Friend",
    artist: "Reilly Rose",
    year: "2026",
    role: "Recording Engineer",
    release: "Produced by Armont L'hreoux",
    link: "https://open.spotify.com/album/6A7hhP5hBzHwolCGbG3hOc",
  },
];

const CATEGORIES = ["Production", "Engineering", "Post Production"] as const;

type Category = (typeof CATEGORIES)[number];

type Project = ProjectData & {
  src: string;
  index: number;
  category: Category;
};

const PROJECT_CATEGORIES: Category[] = [
  "Production", // 1  Dolór
  "Production", // 2  DECEIVER
  "Production", // 3  TWENTY3
  "Production", // 4  IT'S OVER
  "Production", // 5  Do You Still Think About Me?
  "Production", // 6  talk sweet, strike gold
  "Production", // 7  Lovesong
  "Production", // 8  FAMOUS
  "Production", // 9  HiM8
  "Production", // 10 Toxic Nothing
  "Production", // 11 BZZaR
  "Engineering", // 12 I Feel So Free
  "Engineering", // 13 New Perspective
  "Engineering", // 14 Swing Forever
  "Engineering", // 15 Salsa Navidad
  "Engineering", // 16 The End
  "Engineering", // 17 Full Moon
  "Engineering", // 18 Heaven For Now
  "Engineering", // 19 Professional Void
  "Production", // 20 Visions Of You
  "Production", // 21 Stormy
  "Engineering", // 22 Oblivion
  "Engineering", // 23 Park Song
  "Production", // 24 New Years
  "Engineering", // 25 Hello Best Friend
];

// ── Video projects ─────────────────────────────────────────────────────────────
// Appended after the 25 album-art projects, so the ring grows past 25. Each
// entry is self-contained: `src` is the poster image shown on the ring disc,
// `media` is the embed that opens in the 16:9 lightbox when the disc is clicked.
//
// To add more: drop a poster image at /images/project-NN.png and copy the shape
// below. `media.kind` is one of:
//   "youtube" — src: a youtube.com/watch, youtu.be, or embed URL (or bare id)
//   "vimeo"   — src: a vimeo.com URL (incl. private /hash URLs) or bare id
//   "file"    — src: a direct video file URL (.mp4 / .webm / .mov)
type VideoEntry = ProjectData & { src: string; category: Category };

const VIDEO_PROJECTS: VideoEntry[] = [
  {
    // Placeholder poster — Vimeo blocked thumbnail access for this video.
    // Drop a real still at /images/project-26.png to replace.
    src: "/images/project-26.png",
    category: "Post Production",
    title: "Sincerely, Sha Hef",
    artist: "Sha Hef",
    role: "Post Production Mixer",
    media: {
      kind: "vimeo",
      src: "https://vimeo.com/1067696659",
    },
  },
  {
    src: "/images/project-27.png", // Vimeo thumbnail (1280×720)
    category: "Post Production",
    title: "Drive It Like You Stole It",
    artist: "Breanna Lynn",
    year: "2026",
    role: "Sound Designer, Post Production Mixer, Composer",
    media: {
      kind: "vimeo",
      src: "https://vimeo.com/1171896325",
    },
  },
];

const PROJECTS: Project[] = [
  ...IMAGES.map((src, i) => ({
    ...IMAGE_DATA[i],
    src,
    category: PROJECT_CATEGORIES[i],
  })),
  ...VIDEO_PROJECTS,
].map((project, index) => ({ ...project, index }));

const CATEGORY_COUNTS = PROJECTS.reduce<Record<Category, number>>(
  (counts, project) => {
    counts[project.category] += 1;
    return counts;
  },
  {
    Production: 0,
    Engineering: 0,
    "Post Production": 0,
  }
);

// ── Video embed helpers ────────────────────────────────────────────────────────
// Accept a full share URL or a bare id and return an autoplaying embed URL.
function youtubeEmbedUrl(input: string): string {
  const id =
    input.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{6,})/
    )?.[1] ?? input;
  return `https://www.youtube.com/embed/${id}?rel=0&autoplay=1`;
}

function vimeoEmbedUrl(input: string): string {
  const m = input.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  const id = m?.[1] ?? input.replace(/[^\d]/g, "");
  const params = new URLSearchParams({
    autoplay: "1",
    title: "0",
    byline: "0",
    portrait: "0",
  });
  if (m?.[2]) params.set("h", m[2]);
  return `https://player.vimeo.com/video/${id}?${params.toString()}`;
}


const LABEL =
  "text-[36px] leading-none tracking-[0.0em] font-medium text-neutral-800 select-none whitespace-nowrap";

const FILTER_LABEL =
  "pointer-events-auto m-0 block appearance-none border-0 bg-transparent p-0 text-[60px] leading-none tracking-[0.0em] font-medium whitespace-nowrap transition-colors duration-200";

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="flex items-center gap-2 text-[9px] tracking-[0.22em] uppercase text-neutral-400">
      <span className="w-10 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="thin-slider flex-1"
      />
      <span className="w-8 shrink-0 text-right tabular-nums text-neutral-500">
        {format ? format(value) : value}
      </span>
    </label>
  );
}

type MobilePillOption = {
  key: string;
  ariaLabel: string;
  content: React.ReactNode;
};

function MobilePill({
  options,
  activeKey,
  onSelect,
  textual = false,
}: {
  options: MobilePillOption[];
  activeKey: string;
  onSelect: (key: string) => void;
  textual?: boolean;
}) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.key === activeKey)
  );
  const count = options.length;
  const knobWidthPct = 100 / count;
  // iOS-26-ish liquid-glass pill.
  return (
    <div
      className="relative flex items-center isolate"
      style={{
        padding: 4,
        borderRadius: 9999,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0.35))",
        backdropFilter: "blur(22px) saturate(160%)",
        WebkitBackdropFilter: "blur(22px) saturate(160%)",
        boxShadow:
          "0 1px 0 rgba(255,255,255,0.7) inset, 0 0 0 1px rgba(255,255,255,0.45) inset, 0 8px 24px -8px rgba(0,0,0,0.18), 0 2px 6px -1px rgba(0,0,0,0.08)",
      }}
    >
      {/* Sliding knob */}
      <div
        aria-hidden="true"
        className="absolute top-1 bottom-1 rounded-full pointer-events-none"
        style={{
          left: 4,
          width: `calc((100% - 8px) * ${1 / count})`,
          transform: `translateX(calc((100% + 0px) * ${activeIndex}))`,
          transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0.75))",
          boxShadow:
            "0 1px 0 rgba(255,255,255,0.9) inset, 0 0 0 1px rgba(0,0,0,0.04) inset, 0 4px 10px -2px rgba(0,0,0,0.18), 0 1px 2px rgba(0,0,0,0.06)",
        }}
      />
      {options.map((opt, i) => {
        const isActive = i === activeIndex;
        return (
          <button
            key={opt.key}
            type="button"
            aria-label={opt.ariaLabel}
            aria-pressed={isActive}
            onClick={() => onSelect(opt.key)}
            className={`relative z-10 flex items-center justify-center ${
              textual
                ? "px-6 h-10 text-[11px] tracking-[0.28em] uppercase"
                : "w-12 h-10"
            } ${
              isActive ? "text-neutral-900" : "text-neutral-500"
            } transition-colors duration-200`}
            style={{
              minWidth: textual ? 96 : 48,
              width: `${knobWidthPct}%`,
              fontFamily: textual ? "var(--font-title-family)" : undefined,
              fontWeight: 500,
            }}
          >
            {opt.content}
          </button>
        );
      })}
    </div>
  );
}

export default function Home() {
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const overlayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const angleRef = useRef(0);
  // Decoupled from Leva speed — GSAP tweens this to 0 on hover and back on leave
  const effectiveSpeed = useRef({ val: 0.25 });
  // Always tracks the latest Leva speed value for use inside callbacks
  const speedRef = useRef(0.25);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // True during the maximize/unmaximize tween — blocks hover from mutating state mid-animation
  const isAnimatingRef = useRef(false);
  // Per-project angular offset around the ring. Tweened on category change
  // so filtered-in items smoothly lerp to their new evenly-spaced positions.
  const offsetsRef = useRef<number[]>(
    PROJECTS.map((_, i) => (i / PROJECTS.length) * Math.PI * 2)
  );
  // Tracks which projects are currently in the active category, kept in sync
  // with `activeCategory` via the category-transition effect.
  const inCategoryRef = useRef<boolean[]>(PROJECTS.map(() => true));
  // When false, the ring ticker stops writing x/y so the list-mode layout
  // tween can own position. Angle still advances only when effectiveSpeed > 0.
  const ringControlRef = useRef(true);
  // List-mode scroll state — updated by wheel, consumed by listApplyRef.
  const listScrollRef = useRef(0);
  const listTargetRef = useRef(0);
  const listVelocityRef = useRef(0);
  const listMaxScrollRef = useRef(0);
  const listApplyRef = useRef<((scroll: number, animate: boolean) => void) | null>(null);
  // Current grid slot of each image (x, y, scale) in viewport-center coords.
  // Populated every frame by the list apply() so the maximize/unmaximize
  // handlers can tween to/from the right position in list mode.
  const listSlotsRef = useRef<Array<{ x: number; y: number; scale: number } | null>>(
    PROJECTS.map(() => null)
  );
  // Boot intro: scales the ring radius from ~0 → 1 on first mount. Starts at
  // a tiny non-zero value so angular offsets still separate the images and
  // preserve their ring ordering during the outward sweep.
  const bootScaleRef = useRef({ val: 0.001 });
  const [introVisible, setIntroVisible] = useState(false);
  const [imagesVisible, setImagesVisible] = useState(false);
  const [imagesReady, setImagesReady] = useState(false);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [maximizedIndex, setMaximizedIndex] = useState<number | null>(null);
  // Index of the video project currently open in the 16:9 lightbox.
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  // Viewport-relative layout of the currently maximized image so the ESC
  // button can anchor to its upper-left corner without re-deriving it.
  const [maximizedLayout, setMaximizedLayout] = useState<{
    size: number;
    left: number;
    top: number;
  } | null>(null);
  // ESC button fades in after maximize completes, fades out before minimize starts
  const [escVisible, setEscVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [viewMode, setViewMode] = useState<"ring" | "list">("ring");
  const [radius, setRadius] = useState(210);
  const [imageSize, setImageSize] = useState(206);
  const [speed, setSpeed] = useState(0.21);
  const [isLevaVisible, setIsLevaVisible] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);
  const [copiedVisible, setCopiedVisible] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Track mobile viewport (≤640px). On mobile we shrink the ring, hide
  // corner UI, and replace it with two liquid-glass pill sliders.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Resize ring + images responsively on mobile
  useEffect(() => {
    if (isMobile) {
      setRadius(120);
      setImageSize(92);
    } else {
      setRadius(210);
      setImageSize(206);
    }
  }, [isMobile]);
  const shadow = useControls("Drop shadow", {
    x: { value: -4, min: -40, max: 40, step: 1 },
    y: { value: 1, min: -40, max: 40, step: 1 },
    blur: { value: 3, min: 0, max: 80, step: 1 },
    alpha: { value: 0.03, min: 0, max: 1, step: 0.01 },
  });
  // Synchronous mirrors so callbacks and the ticker see the latest value
  const hoveredIndexRef = useRef<number | null>(null);
  const maximizedIndexRef = useRef<number | null>(null);
  // Per-image radial offset: hovered image slides outward from ring center
  // while staying in its natural z-index slot.
  const hoverOffsetsRef = useRef<{ val: number }[]>(PROJECTS.map(() => ({ val: 0 })));

  // Keep speedRef in sync; also sync effectiveSpeed when neither hovered nor maximized
  useEffect(() => {
    speedRef.current = speed;
    if (hoveredIndexRef.current === null && maximizedIndexRef.current === null) {
      effectiveSpeed.current.val = speed;
    }
  }, [speed]);

  // Ticker reads effectiveSpeed ref every frame — no need to re-create on speed change
  useEffect(() => {
    const tick = (_: number, dt: number) => {
      // During the boot intro, hold the rotation still so images expand
      // radially from the center in proper ring order. After the intro
      // completes, speed eases back in via the gsap tween below.
      angleRef.current += effectiveSpeed.current.val * (dt / 1000);

      if (!ringControlRef.current) return;

      for (let i = 0; i < PROJECTS.length; i++) {
        const el = imageRefs.current[i];
        if (!el) continue;

        // A maximized image is controlled by its own tween, not the ring layout
        if (maximizedIndexRef.current === i) continue;

        const theta = angleRef.current + offsetsRef.current[i];
        const r = radius * bootScaleRef.current.val + (hoverOffsetsRef.current[i]?.val ?? 0);
        gsap.set(el, {
          x: Math.cos(theta) * r,
          y: Math.sin(theta) * r,
        });
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [radius]);

  // View-mode transition: lerp images from the ring into a centered grid (list
  // mode) and back. While list mode owns the layout, the ring ticker's
  // position writes are suppressed via `ringControlRef`.
  useEffect(() => {
    // Also re-run on resize so the grid recenters.
    const run = () => {
      const visibleList =
        activeCategory === null
          ? PROJECTS
          : PROJECTS.filter((p) => p.category === activeCategory);

      if (viewMode === "list") {
        ringControlRef.current = false;
        gsap.killTweensOf(effectiveSpeed.current);
        effectiveSpeed.current.val = 0;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobileView = vw <= 640;
        const cols = isMobileView ? 2 : 3;
        const maxGridWidth = isMobileView ? vw - 24 : Math.min(vw - 64, 900);
        const colStride = maxGridWidth / cols;
        const listImageSize = isMobileView
          ? Math.min(colStride - 60, 96)
          : Math.min(colStride - 24, 240);
        const rowStride = listImageSize + (isMobileView ? 76 : 96);
        const rows = Math.ceil(visibleList.length / cols);
        const gridHeight = rows * rowStride - 72;
        // Anchor the grid's top near the nav; scroll will reveal the rest.
        const topPad = vh * 0.28;
        const bottomPad = 48;
        const availableH = vh - topPad - bottomPad;
        const gridTopPx = topPad;
        const maxScroll = Math.max(0, gridHeight - availableH);
        listMaxScrollRef.current = maxScroll;

        // Fade line: where the top row starts dissolving as it scrolls up.
        const fadeLineY = topPad - vh / 2; // viewport-center coords
        const baseFadeHeight = 90;
        // Velocity (px/sec) at which the fade zone reaches its max width.
        const velFadeCap = 2400;
        // Extra fade width added at max velocity — larger = slower fade.
        const velFadeBoost = 260;

        const scale = listImageSize / imageSize;

        const apply = (scroll: number, animate: boolean) => {
          const vel = Math.min(
            Math.abs(listVelocityRef.current),
            velFadeCap
          );
          const fadeHeight =
            baseFadeHeight + (vel / velFadeCap) * velFadeBoost;
          // While an image is maximized, the maximize handler owns all
          // opacity + transform writes for every card — skip this pass.
          const isMaximized = maximizedIndexRef.current !== null;
          PROJECTS.forEach((project, idx) => {
            const el = imageRefs.current[idx];
            if (!el) return;
            const vi = visibleList.findIndex((v) => v.index === idx);
            inCategoryRef.current[idx] = vi !== -1;
            if (vi === -1) {
              listSlotsRef.current[idx] = null;
              if (isMaximized) return;
              if (animate) {
                gsap.to(el, {
                  opacity: 0,
                  duration: 0.4,
                  ease: "power2.out",
                  overwrite: "auto",
                });
              } else {
                gsap.set(el, { opacity: 0 });
              }
              return;
            }
            const row = Math.floor(vi / cols);
            const col = vi % cols;
            const centerCol = (cols - 1) / 2;
            const x = (col - centerCol) * colStride;
            const baseCenterY =
              gridTopPx + row * rowStride + listImageSize / 2 - vh / 2;
            const y = baseCenterY - scroll;
            // Fade out as the image's top edge crosses fadeLineY going up.
            const topEdge = y - listImageSize / 2;
            let op = 1;
            if (topEdge < fadeLineY) {
              op = Math.max(0, 1 - (fadeLineY - topEdge) / fadeHeight);
            }
            // Record the slot for maximize handlers even while maximized.
            listSlotsRef.current[idx] = { x, y, scale };
            // While a card is maximized, leave all opacity + position to
            // the maximize tweens so siblings can stay faded to 0.
            if (isMaximized) return;
            if (animate) {
              gsap.to(el, {
                x,
                y,
                scale,
                opacity: op,
                duration: 0.9,
                ease: "power3.inOut",
                overwrite: "auto",
              });
            } else {
              gsap.set(el, { x, y, scale, opacity: op });
            }
          });
        };

        listApplyRef.current = apply;
        // Clamp existing scroll to new bounds (keeps position on resize)
        listScrollRef.current = Math.min(
          Math.max(listScrollRef.current, 0),
          maxScroll
        );
        listTargetRef.current = listScrollRef.current;
        apply(listScrollRef.current, true);
      } else {
        // Returning to ring: recompute each card's ring slot (category may
        // have changed while in list mode), tween to it, then hand control
        // back to the ticker.
        listApplyRef.current = null;
        listScrollRef.current = 0;
        listTargetRef.current = 0;
        const angle = angleRef.current;
        const r = radius * bootScaleRef.current.val;
        const vCount = visibleList.length;

        const tweens: gsap.core.Tween[] = [];
        PROJECTS.forEach((project, idx) => {
          const el = imageRefs.current[idx];
          if (!el) return;
          const vi = visibleList.findIndex((v) => v.index === idx);
          const isIn = vi !== -1;
          inCategoryRef.current[idx] = isIn;

          if (!isIn) {
            tweens.push(
              gsap.to(el, {
                opacity: 0,
                scale: 1,
                duration: 0.9,
                ease: "power3.inOut",
                overwrite: "auto",
              })
            );
            return;
          }

          const target = vCount > 0 ? (vi / vCount) * Math.PI * 2 : 0;
          offsetsRef.current[idx] = target;
          const theta = angle + target;
          tweens.push(
            gsap.to(el, {
              x: Math.cos(theta) * r,
              y: Math.sin(theta) * r,
              scale: 1,
              opacity: 1,
              duration: 0.9,
              ease: "power3.inOut",
              overwrite: "auto",
            })
          );
        });

        // After the tween completes, let the ticker resume and ease speed back.
        const last = tweens[0];
        if (last) {
          last.eventCallback("onComplete", () => {
            ringControlRef.current = true;
            gsap.to(effectiveSpeed.current, {
              val: speedRef.current,
              duration: 0.6,
              ease: "power2.out",
            });
          });
        } else {
          ringControlRef.current = true;
        }
      }
    };

    run();
    window.addEventListener("resize", run);
    return () => window.removeEventListener("resize", run);
  }, [viewMode, activeCategory, imageSize, radius]);

  // Mobile: touch-drag to spin the ring. Drag rotates around the ring center
  // with 1:1 angular mapping; release seeds an angular-velocity inertia that
  // eases back to the ambient speed.
  useEffect(() => {
    if (!isMobile) return;
    if (viewMode !== "ring") return;

    let startX = 0;
    let startY = 0;
    let lastAngle = 0;
    let lastTime = 0;
    let angularVel = 0;
    let dragging = false;

    const centerX = () => window.innerWidth / 2;
    // Ring origin is translated up 4vh on mobile (see wrapper transform).
    const centerY = () => window.innerHeight / 2 - window.innerHeight * 0.04;
    const angleFrom = (x: number, y: number) =>
      Math.atan2(y - centerY(), x - centerX());

    const onStart = (e: TouchEvent) => {
      if (maximizedIndexRef.current !== null) return;
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      lastAngle = angleFrom(t.clientX, t.clientY);
      lastTime = performance.now();
      angularVel = 0;
      dragging = false;
    };

    const onMove = (e: TouchEvent) => {
      if (maximizedIndexRef.current !== null) return;
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 8) return;
        dragging = true;
        // Take over rotation from the idle auto-spin.
        gsap.killTweensOf(effectiveSpeed.current);
        effectiveSpeed.current.val = 0;
      }
      e.preventDefault();
      const a = angleFrom(t.clientX, t.clientY);
      let da = a - lastAngle;
      if (da > Math.PI) da -= Math.PI * 2;
      else if (da < -Math.PI) da += Math.PI * 2;
      angleRef.current += da;
      const now = performance.now();
      const dtSec = Math.max(0.001, (now - lastTime) / 1000);
      angularVel = da / dtSec;
      lastAngle = a;
      lastTime = now;
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      // Cap so a violent flick doesn't spin wildly, then ease back to ambient.
      const capped = Math.max(-3, Math.min(3, angularVel));
      effectiveSpeed.current.val = capped;
      gsap.to(effectiveSpeed.current, {
        val: speedRef.current,
        duration: 1.4,
        ease: "power2.out",
      });
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [isMobile, viewMode]);

  // Smooth inertial scroll for list mode: each wheel event adds to a velocity
  // impulse; the ticker integrates velocity into position with friction. This
  // avoids the "detented" chase-to-target feel of step-changed targets.
  useEffect(() => {
    if (viewMode !== "list") return;

    const onWheel = (e: WheelEvent) => {
      const apply = listApplyRef.current;
      if (!apply) return;
      const max = listMaxScrollRef.current;
      if (max <= 0) return;
      e.preventDefault();
      const impulse = Math.max(-400, Math.min(400, e.deltaY * 2.5));
      listVelocityRef.current += impulse;
      const cap = 900;
      if (listVelocityRef.current > cap) listVelocityRef.current = cap;
      if (listVelocityRef.current < -cap) listVelocityRef.current = -cap;
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    // Touch support: drag to scroll + fling inertia.
    let lastTouchY: number | null = null;
    let lastTouchT = 0;
    let touchVel = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (listMaxScrollRef.current <= 0) return;
      if (e.touches.length === 0) return;
      lastTouchY = e.touches[0].clientY;
      lastTouchT = performance.now();
      touchVel = 0;
      // Kill any in-flight inertia so the finger grabs the list instantly.
      listVelocityRef.current = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const apply = listApplyRef.current;
      if (!apply) return;
      const max = listMaxScrollRef.current;
      if (max <= 0) return;
      if (lastTouchY === null || e.touches.length === 0) return;
      e.preventDefault();
      const y = e.touches[0].clientY;
      const now = performance.now();
      // Dampen the raw finger delta so scrolling feels slower and more
      // controlled on touch devices.
      const rawDy = lastTouchY - y;
      const touchScale = 0.45;
      const dy = rawDy * touchScale;
      const dtMs = Math.max(1, now - lastTouchT);
      touchVel = (dy / dtMs) * 1000; // px/s
      lastTouchY = y;
      lastTouchT = now;

      let next = listScrollRef.current + dy;
      if (next < 0) next = 0;
      else if (next > max) next = max;
      listScrollRef.current = next;
      listTargetRef.current = next;
      // Expose velocity for the fade-width effect while dragging.
      const velCap = 450;
      listVelocityRef.current = Math.max(-velCap, Math.min(velCap, touchVel));
      apply(next, false);
    };
    const onTouchEnd = () => {
      if (lastTouchY === null) return;
      lastTouchY = null;
      // Hand off to the integrator with the measured fling velocity.
      const velCap = 450;
      listVelocityRef.current = Math.max(-velCap, Math.min(velCap, touchVel));
      touchVel = 0;
    };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    const tick = (_: number, dt: number) => {
      const apply = listApplyRef.current;
      if (!apply) return;
      const max = listMaxScrollRef.current;
      const dtSec = dt / 1000;

      // Friction decay of velocity — longer tau = slower, smoother glide.
      const frictionTau = 1100;
      listVelocityRef.current *= Math.exp(-dt / frictionTau);

      const vel = listVelocityRef.current;
      if (Math.abs(vel) < 0.3) {
        // Near-idle: zero out velocity and bail unless we still need a paint
        if (listVelocityRef.current !== 0) {
          listVelocityRef.current = 0;
          apply(listScrollRef.current, false);
        }
        return;
      }

      let next = listScrollRef.current + vel * dtSec;
      // Clamp to bounds; if we hit an edge, kill velocity so it doesn't drift.
      if (next <= 0) {
        next = 0;
        listVelocityRef.current = 0;
      } else if (next >= max) {
        next = max;
        listVelocityRef.current = 0;
      }

      listScrollRef.current = next;
      listTargetRef.current = next;
      apply(next, false);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [viewMode]);

  // Category transition: fade out leavers, lerp stayers to new even spacing,
  // snap newcomers into their new slot and fade them in.
  useEffect(() => {
    // While list mode owns the layout, the list-transition effect handles
    // category changes via its own re-run on `activeCategory`.
    if (viewMode === "list") return;
    const visibleList =
      activeCategory === null
        ? PROJECTS
        : PROJECTS.filter((p) => p.category === activeCategory);
    const vCount = visibleList.length;

    PROJECTS.forEach((project, idx) => {
      const el = imageRefs.current[idx];
      const vi = visibleList.findIndex((v) => v.index === idx);
      const isIn = vi !== -1;
      const wasIn = inCategoryRef.current[idx];
      inCategoryRef.current[idx] = isIn;

      if (!el) return;

      if (!isIn) {
        gsap.to(el, {
          opacity: 0,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
        return;
      }

      const target = vCount > 0 ? (vi / vCount) * Math.PI * 2 : 0;

      // Lerp the angular offset along the shortest path — applies to both
      // stayers and newcomers so filter→filter transitions also glide.
      const cur = offsetsRef.current[idx];
      let shortestTarget = target;
      while (shortestTarget - cur > Math.PI) shortestTarget -= Math.PI * 2;
      while (shortestTarget - cur < -Math.PI) shortestTarget += Math.PI * 2;
      const proxy = { val: cur };
      gsap.to(proxy, {
        val: shortestTarget,
        duration: 0.7,
        ease: "power3.inOut",
        overwrite: true,
        onUpdate: () => {
          offsetsRef.current[idx] = proxy.val;
        },
      });
      gsap.to(el, {
        opacity: 1,
        duration: wasIn ? 0.4 : 0.6,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }, [activeCategory]);

  const clearLeaveTimer = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const handleCategoryToggle = useCallback((category: Category) => {
    clearLeaveTimer();

    // Unmaximize immediately if active so the transition is clean.
    if (maximizedIndexRef.current !== null) {
      const maxIdx = maximizedIndexRef.current;
      const el = imageRefs.current[maxIdx];
      if (el) gsap.set(el, { scale: 1 });
      maximizedIndexRef.current = null;
      setMaximizedIndex(null);
      setMaximizedLayout(null);
      setEscVisible(false);
    }

    hoveredIndexRef.current = null;
    setHoveredIndex(null);
    isAnimatingRef.current = false;

    hoverOffsetsRef.current.forEach((off) => {
      gsap.to(off, { val: 0, duration: 0.3, ease: "power2.out", overwrite: true });
    });

    gsap.to(effectiveSpeed.current, {
      val: speedRef.current,
      duration: 0.25,
      ease: "power2.out",
      overwrite: true,
    });

    setActiveCategory((current) => (current === category ? null : category));
  }, [clearLeaveTimer]);

  const handleMouseEnter = useCallback((i: number) => {
    if (isAnimatingRef.current) return;
    if (maximizedIndexRef.current !== null) return;
    if (!ringControlRef.current) return;
    clearLeaveTimer();
    if (hoveredIndexRef.current === i) return;

    hoveredIndexRef.current = i;
    setHoveredIndex(i);

    // Slide the hovered image outward from the ring center; snap siblings back.
    const outward = imageSize * 0.22;
    hoverOffsetsRef.current.forEach((off, j) => {
      gsap.to(off, {
        val: j === i ? outward : 0,
        duration: 0.45,
        ease: "power3.out",
        overwrite: true,
      });
    });

    gsap.to(effectiveSpeed.current, {
      val: 0,
      duration: 0.2,
      ease: "power2.out",
      overwrite: true,
    });
    imageRefs.current.forEach((el, j) => {
      if (!el) return;
      const isIn = inCategoryRef.current[j];
      gsap.to(el, {
        opacity: isIn ? 1 : 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
    overlayRefs.current.forEach((ov, j) => {
      if (!ov) return;
      const isIn = inCategoryRef.current[j];
      gsap.to(ov, {
        opacity: isIn && j !== i ? 0.3 : 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    });
  }, [clearLeaveTimer]);

  const handleMouseLeave = useCallback(() => {
    if (maximizedIndexRef.current !== null) return;
    if (isAnimatingRef.current) return;
    if (!ringControlRef.current) return;
    // Debounce: if cursor re-enters this image, the panel, or a sibling image
    // before the timer fires, handleMouseEnter cancels it.
    clearLeaveTimer();
    leaveTimerRef.current = setTimeout(() => {
      leaveTimerRef.current = null;
      if (maximizedIndexRef.current !== null) return;

      hoveredIndexRef.current = null;
      setHoveredIndex(null);

      hoverOffsetsRef.current.forEach((off) => {
        gsap.to(off, {
          val: 0,
          duration: 0.5,
          ease: "power2.out",
          overwrite: true,
        });
      });

      gsap.to(effectiveSpeed.current, {
        val: speedRef.current,
        duration: 0.35,
        ease: "power2.in",
        overwrite: true,
      });
      imageRefs.current.forEach((el, j) => {
        if (!el) return;
        const isIn = inCategoryRef.current[j];
        gsap.to(el, {
          opacity: isIn ? 1 : 0,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
      overlayRefs.current.forEach((ov) => {
        if (!ov) return;
        gsap.to(ov, {
          opacity: 0,
          duration: 0.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    }, 120);
  }, [clearLeaveTimer]);

  const triggerUnmaximize = useCallback(() => {
    const i = maximizedIndexRef.current;
    if (i === null) return;
    const el = imageRefs.current[i];
    if (!el) return;

    // Pick the return target based on current mode: ring slot or grid slot.
    const inList = !ringControlRef.current;
    let targetX: number;
    let targetY: number;
    let targetScale = 1;
    if (inList) {
      const slot = listSlotsRef.current[i];
      if (slot) {
        targetX = slot.x;
        targetY = slot.y;
        targetScale = slot.scale;
      } else {
        // Fallback: stay in place.
        targetX = 0;
        targetY = 0;
      }
    } else {
      const theta = angleRef.current + offsetsRef.current[i];
      targetX = Math.cos(theta) * radius;
      targetY = Math.sin(theta) * radius;
    }

    // Fade ESC out first; wait for the CSS transition before starting the image tween
    setEscVisible(false);
    isAnimatingRef.current = true;
    clearLeaveTimer();

    setTimeout(() => {
      gsap.to(el, {
        x: targetX,
        y: targetY,
        scale: targetScale,
        duration: 0.6,
        ease: "power2.inOut",
        overwrite: "auto",
        onComplete: () => {
          // Now that the image is back in place, fade siblings back in.
          imageRefs.current.forEach((child, j) => {
            if (child && j !== i) {
              const isIn = inCategoryRef.current[j];
              gsap.to(child, {
                opacity: isIn ? 1 : 0,
                duration: 0.5,
                ease: "power2.out",
                overwrite: "auto",
              });
            }
          });

          maximizedIndexRef.current = null;
          setMaximizedIndex(null);
          setMaximizedLayout(null);
          hoveredIndexRef.current = null;
          setHoveredIndex(null);
          isAnimatingRef.current = false;
          // Reset radial hover offsets and sibling overlay tints so the
          // ring returns to its idle state even if the cursor was still
          // over the image during dismissal.
          hoverOffsetsRef.current.forEach((off) => {
            gsap.to(off, { val: 0, duration: 0.35, ease: "power2.out", overwrite: true });
          });
          overlayRefs.current.forEach((ov) => {
            if (!ov) return;
            gsap.to(ov, { opacity: 0, duration: 0.35, ease: "power2.out", overwrite: "auto" });
          });
          if (!inList) {
            gsap.to(effectiveSpeed.current, {
              val: speedRef.current,
              duration: 0.35,
              ease: "power2.in",
              overwrite: true,
            });
          }
        },
      });
    }, 200);
  }, [clearLeaveTimer, radius]);

  const handleImageClick = useCallback((i: number) => {
    const el = imageRefs.current[i];
    if (!el) return;

    // Second click on a maximized image returns it to normal
    if (maximizedIndexRef.current === i) {
      triggerUnmaximize();
      return;
    }

    if (maximizedIndexRef.current !== null) return;
    // Ring mode requires a hover to avoid accidental maximize on rotation.
    // List mode is click-anywhere-on-the-image.
    if (ringControlRef.current && hoveredIndexRef.current !== i) return;
    // Don't allow maximizing filtered-out (hidden) cards.
    if (!inCategoryRef.current[i]) return;

    // Video projects open in the 16:9 lightbox instead of the circular maximize.
    if (PROJECTS[i].media) {
      clearLeaveTimer();
      setLightboxIndex(i);
      return;
    }

    // Maximize target: on mobile, nearly fill viewport width with 10px
    // margins, shifted toward the top so the text panel + ESC have room.
    // On desktop, fit to viewport with a left-aligned layout.
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw <= 640;
    const maxSize = mobile
      ? Math.min(vw - 80, vh * 0.42)
      : Math.min(vh * 0.55, vw * 0.32);
    const leftPadding = mobile
      ? (vw - maxSize) / 2
      : Math.max(56, Math.min(vw * 0.06, 96));
    const targetScale = maxSize / imageSize;
    // Card is centered on the ring origin (viewport center). Shift so the
    // scaled image sits at `leftPadding` from the viewport left.
    const targetX = leftPadding - vw / 2 + maxSize / 2;
    // On mobile: sit near top of viewport so text panel below is visible.
    // Ring container is already translated up 4vh — compensate.
    const mobileTop = 72; // px from viewport top
    const targetY = mobile
      ? mobileTop - (vh - maxSize) / 2 + vh * 0.04
      : 0;

    maximizedIndexRef.current = i;
    setMaximizedIndex(i);
    setMaximizedLayout({
      size: maxSize,
      left: leftPadding,
      top: mobile ? mobileTop : (vh - maxSize) / 2,
    });
    isAnimatingRef.current = true;
    clearLeaveTimer();

    // Fade all other ring images to 0 while this one maximizes
    imageRefs.current.forEach((child, j) => {
      if (child && j !== i) {
        gsap.to(child, {
          opacity: 0,
          duration: 0.5,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    });

    gsap.to(el, {
      x: targetX,
      y: targetY,
      scale: targetScale,
      duration: 0.7,
      ease: "power2.inOut",
      overwrite: "auto",
      onComplete: () => {
        isAnimatingRef.current = false;
        setEscVisible(true);
      },
    });
  }, [imageSize, triggerUnmaximize, clearLeaveTimer]);

  // Clean up any pending timers on unmount
  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  // Escape key dismisses the maximized image
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxIndex !== null) setLightboxIndex(null);
        else if (contactVisible) setContactVisible(false);
        else if (aboutVisible) setAboutVisible(false);
        else triggerUnmaximize();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [triggerUnmaximize, contactVisible, aboutVisible, lightboxIndex]);

  // `L` toggles the Leva control panel. `C` opens the contact overlay
  // (or closes it if already open / dismisses maximize first).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "l" || e.key === "L") {
        setIsLevaVisible((v) => !v);
      } else if (e.key === "c" || e.key === "C") {
        setContactVisible((v) => {
          const next = !v;
          if (next) copyEmailToClipboard();
          return next;
        });
      } else if (e.key === "a" || e.key === "A") {
        setAboutVisible((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const copyEmailToClipboard = useCallback(() => {
    const email = "mgmt@theorogers.com";
    const show = () => {
      setCopiedVisible(true);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopiedVisible(false), 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(show).catch(() => {
        // Fallback for non-secure contexts
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch {}
        document.body.removeChild(ta);
        show();
      });
    } else {
      show();
    }
  }, []);

  // Preload all ring images + CD overlay in the background. Flip
  // `imagesReady` only once they've all finished loading.
  useEffect(() => {
    let cancelled = false;
    const urls = [...PROJECTS.map((p) => p.src), "/images/CD.png?v=3"];
    Promise.all(
      urls.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new window.Image();
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          })
      )
    ).then(() => {
      if (!cancelled) setImagesReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Intro sequence (runs once images have finished loading):
  //   1. Fade text in
  //   2. Fade images in
  //   3. Pause
  //   4. Lerp radius 0 → full, then spin back up
  useEffect(() => {
    if (!imagesReady) return;

    gsap.killTweensOf(effectiveSpeed.current);
    effectiveSpeed.current.val = 0;

    const textTimer = setTimeout(() => setIntroVisible(true), 150);
    const imagesTimer = setTimeout(() => setImagesVisible(true), 700);

    const radiusTween = gsap.to(bootScaleRef.current, {
      val: 1,
      duration: 2.0,
      delay: 1.8,
      ease: "power3.inOut",
      onComplete: () => {
        gsap.to(effectiveSpeed.current, {
          val: speedRef.current,
          duration: 0.8,
          ease: "power2.out",
        });
      },
    });

    return () => {
      clearTimeout(textTimer);
      clearTimeout(imagesTimer);
      radiusTween.kill();
    };
  }, [imagesReady]);

  return (
    <>
      <Leva hidden={!isLevaVisible} />
      <main className="relative w-screen h-screen bg-white overflow-hidden">
        {/* ── Corner labels (desktop only) ── */}
        <div
          className="pointer-events-none absolute inset-0 z-10 px-[clamp(4px,0.5vw,10px)] py-[clamp(4px,0.5vw,8px)]"
          style={{
            opacity: introVisible && !isMobile ? 1 : 0,
            pointerEvents: isMobile ? "none" : undefined,
            visibility: isMobile ? "hidden" : "visible",
            transition: "opacity 1200ms ease",
          }}
        >
          <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr_auto]">
            <span
              className={`${LABEL} col-start-1 row-start-1 justify-self-start self-start`}
              style={{ fontFamily: "var(--font-title-family)" }}
            >
              Theo Rogers
            </span>

            <div className="pointer-events-auto col-start-2 row-start-1 flex flex-col items-end gap-0 justify-self-end self-start text-right">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryToggle(category)}
                    className={`${FILTER_LABEL} ${isActive ? "text-neutral-800" : "text-neutral-300 hover:text-neutral-500"}`}
                    style={{ fontFamily: "var(--font-title-family)" }}
                  >
                    {category}{" "}
                    <span style={{ fontFamily: "var(--font-geist-sans)" }}>
                      ({CATEGORY_COUNTS[category]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="col-start-1 row-start-3 justify-self-start self-end pointer-events-auto flex items-center gap-2">
              <span
                className={`${LABEL} cursor-pointer`}
                style={{ fontFamily: "var(--font-title-family)" }}
                onClick={() => setAboutVisible(true)}
              >
                About
              </span>
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-[3px] border border-neutral-400 text-[7px] tracking-normal text-neutral-500"
                style={{ fontFamily: "var(--font-title-family)" }}
                title="Press A"
              >
                A
              </span>
            </div>

            <div className="col-start-2 row-start-3 justify-self-end self-end pointer-events-auto flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-[3px] border border-neutral-400 text-[7px] tracking-normal text-neutral-500"
                style={{ fontFamily: "var(--font-title-family)" }}
                title="Press C"
              >
                C
              </span>
              <span
                className={`${LABEL} cursor-pointer`}
                style={{ fontFamily: "var(--font-title-family)" }}
                onClick={() => setContactVisible(true)}
              >
                Contact
              </span>
            </div>
          </div>
        </div>

        {/* ── View mode toggle — left middle (desktop only) ── */}
        <div
          className="pointer-events-auto fixed left-[clamp(8px,1vw,16px)] top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3"
          style={{ display: isMobile ? "none" : undefined }}
        >
          <button
            type="button"
            aria-label="Ring view"
            aria-pressed={viewMode === "ring"}
            onClick={() => setViewMode("ring")}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 ${
              viewMode === "ring" ? "text-neutral-800" : "text-neutral-300 hover:text-neutral-500"
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
                const cx = 10 + Math.cos(angle) * 7;
                const cy = 10 + Math.sin(angle) * 7;
                return <circle key={i} cx={cx} cy={cy} r={1.4} fill="currentColor" />;
              })}
            </svg>
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 ${
              viewMode === "list" ? "text-neutral-800" : "text-neutral-300 hover:text-neutral-500"
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <line x1="4" y1="6" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="4" y1="10" x2="16" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="4" y1="14" x2="16" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* ── Ring sliders — anchored above the Contact label (desktop only) ── */}
        <div
          className="pointer-events-auto absolute right-[clamp(4px,0.5vw,10px)] z-20 w-[220px]"
          style={{
            bottom: "calc(clamp(4px,0.5vw,8px) + 60px + 16px)",
            display: isMobile ? "none" : undefined,
          }}
        >
          <div className="flex flex-col gap-2.5">
            <SliderRow label="Radius" value={radius} min={80} max={550} step={1} onChange={setRadius} />
            <SliderRow label="Image" value={imageSize} min={40} max={300} step={1} onChange={setImageSize} />
            <SliderRow label="Speed" value={speed} min={0} max={1.5} step={0.01} onChange={setSpeed} format={(v) => v.toFixed(2)} />
          </div>
        </div>

        {/* ── ESC button — overlays the upper-left corner of the maximized image ── */}
        {maximizedLayout && (
          <button
            type="button"
            onClick={triggerUnmaximize}
            style={{
              position: "fixed",
              top: isMobile ? 16 : maximizedLayout.top - 4,
              left: isMobile ? 16 : maximizedLayout.left - 52,
              zIndex: 1001,
              opacity: escVisible ? 1 : 0,
              pointerEvents: escVisible ? "auto" : "none",
              transition: "opacity 200ms ease",
            }}
            className="rounded-md bg-white/90 backdrop-blur-sm border border-neutral-300 px-3 py-1.5 text-[10px] tracking-[0.25em] uppercase text-neutral-700 hover:bg-white hover:text-neutral-900"
          >
            ESC
          </button>
        )}

        {/* Mobile-only: text panel below the maximized image */}
        {isMobile && maximizedLayout && maximizedIndex !== null && (() => {
          const p = PROJECTS[maximizedIndex];
          return (
            <div
              style={{
                position: "fixed",
                top: maximizedLayout.top + maximizedLayout.size + 48,
                left: 20,
                right: 20,
                zIndex: 1001,
                opacity: escVisible ? 1 : 0,
                pointerEvents: escVisible ? "auto" : "none",
                transition: "opacity 200ms ease",
              }}
            >
              {p.title && (
                <p className="text-[12px] tracking-[0.01em] font-medium leading-tight text-neutral-800 mb-0.5">
                  {p.title}
                </p>
              )}
              {(p.artist || p.year) && (
                <p className="text-[8px] tracking-[0.18em] uppercase text-neutral-500 mb-2">
                  {p.artist}
                  {p.artist && p.year ? " · " : ""}
                  {p.year}
                </p>
              )}
              {p.role && (
                <p className="text-[7px] tracking-[0.22em] uppercase leading-none text-neutral-500 mb-1">
                  {p.role}
                </p>
              )}
              {p.credits && (
                <p className="text-[8px] leading-relaxed text-neutral-500 mb-1.5">
                  {p.credits}
                </p>
              )}
              {p.press && (
                <p className="text-[9px] text-neutral-600 italic leading-relaxed mb-1.5">
                  &ldquo;{p.press}&rdquo;
                </p>
              )}
              {p.source && (
                <p className="text-[7px] tracking-[0.2em] uppercase text-neutral-500 mb-0.5">
                  — {p.source}
                </p>
              )}
              {p.release && (
                <p className="text-[7px] leading-relaxed text-neutral-400 mb-0.5">
                  {p.release}
                </p>
              )}
              {p.placement && (
                <p className="text-[6px] tracking-[0.2em] uppercase text-neutral-400">
                  {p.placement}
                </p>
              )}
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-[8px] tracking-[0.3em] uppercase text-neutral-500 hover:text-neutral-900"
                >
                  Listen ↗
                </a>
              )}
            </div>
          );
        })()}

        {/* ── Ring origin — centered on viewport. Also hosts the list-mode
         *   layout: images lerp from ring slots into a centered grid. ── */}
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `translate(-50%, calc(-50% + ${isMobile ? "-4vh" : "0px"}))`,
            opacity: imagesVisible && !aboutVisible ? 1 : 0,
            pointerEvents: aboutVisible ? "none" : "auto",
            transition: "opacity 500ms ease",
          }}
        >
          {PROJECTS.map((project) => {
            const { artist, credits, index, link, placement, press, release, role, source, src, title, year } = project;
            const isHovered = hoveredIndex === index;
            const isMaximized = maximizedIndex === index;
            const isInCategory = activeCategory === null || project.category === activeCategory;
            // Hovered cards stay in their natural z-index slot; the outward
            // radial slide (hoverOffsetsRef) provides the visual emphasis.
            const zIndex = isMaximized ? 1000 : index + 1;
            return (
              <div
                key={index}
                ref={(el) => { imageRefs.current[index] = el; }}
                className="absolute"
                style={{
                  width: imageSize,
                  height: imageSize,
                  marginLeft: -imageSize / 2,
                  marginTop: -imageSize / 2,
                  zIndex,
                  overflow: "visible",
                  pointerEvents: isInCategory ? "auto" : "none",
                  filter: isMobile ? undefined : `drop-shadow(${shadow.x}px ${shadow.y}px ${shadow.blur}px rgba(0,0,0,${shadow.alpha}))`,
                }}
              >
                {/* Image interaction + visual. Cursor enters this element to
                 * begin hover. Leaving to the text panel (no gap) keeps hover
                 * via the panel's own enter handler. */}
                <div
                  className="absolute inset-0 cursor-pointer rounded-full overflow-hidden"
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleImageClick(index)}
                >
                  <Image
                    src={src}
                    alt={`work ${index + 1}`}
                    fill
                    sizes="800px"
                    quality={95}
                    className="object-cover pointer-events-none"
                    draggable={false}
                  />
                  {/* CD overlay — procedurally placed on every ring image */}
                  <Image
                    src="/images/CD.png?v=3"
                    alt=""
                    fill
                    sizes="800px"
                    quality={95}
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none object-contain"
                  />
                  {/* White tint overlay — fades in on non-hovered siblings */}
                  <div
                    ref={(el) => { overlayRefs.current[index] = el; }}
                    className="pointer-events-none absolute inset-0 bg-white"
                    style={{ opacity: 0 }}
                    aria-hidden="true"
                  />
                  {/* Play badge — marks a video project */}
                  {project.media && (
                    <div
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <div
                        className="flex items-center justify-center rounded-full bg-black/45 backdrop-blur-[2px]"
                        style={{ width: "30%", height: "30%" }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="white"
                          style={{ width: "42%", height: "42%", marginLeft: "8%" }}
                        >
                          <path d="M5 3.5v17l14-8.5z" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>

                {/* Text panel — butts directly against the image's right edge
                 * so moving cursor between image and panel doesn't cross a
                 * dead zone. Interactive only while hovered. */}
                <div
                  className="absolute top-0 left-full w-[208px] pl-2 pr-3 pb-6"
                  style={{
                    opacity: isHovered && !isMobile ? 1 : 0,
                    pointerEvents: isHovered && !isMobile ? "auto" : "none",
                    transition: "opacity 300ms ease",
                    display: isMobile ? "none" : undefined,
                  }}
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={handleMouseLeave}
                >
                  {title && (
                    <p className="text-[6px] tracking-[0.01em] font-medium leading-tight text-neutral-700 mb-0.5">
                      {title}
                    </p>
                  )}
                  {(artist || year) && (
                    <p className="text-[4px] tracking-[0.18em] uppercase text-neutral-400 mb-1">
                      {artist}
                      {artist && year ? " · " : ""}
                      {year}
                    </p>
                  )}
                  {role && (
                    <p className="text-[4px] tracking-[0.22em] uppercase leading-none text-neutral-400 mb-0.5">
                      {role}
                    </p>
                  )}
                  {credits && (
                    <p className="text-[4px] leading-relaxed text-neutral-400 mb-1">
                      {credits}
                    </p>
                  )}
                  {press && (
                    <p className="text-[5px] text-neutral-500 italic leading-relaxed mb-1">
                      &ldquo;{press}&rdquo;
                    </p>
                  )}
                  {source && (
                    <p className="text-[4px] tracking-[0.2em] uppercase text-neutral-400 mb-0.5">
                      — {source}
                    </p>
                  )}
                  {release && (
                    <p className="text-[4px] leading-relaxed text-neutral-300 mb-0.5">
                      {release}
                    </p>
                  )}
                  {placement && (
                    <p className="text-[3.5px] tracking-[0.2em] uppercase text-neutral-300">
                      {placement}
                    </p>
                  )}
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-1.5 text-[4px] tracking-[0.3em] uppercase text-neutral-400 hover:text-neutral-800 transition-colors duration-200"
                    >
                      Listen ↗
                    </a>
                  )}
                </div>

                {/* List-mode caption — sits below the image disc. Only visible
                 * in list mode, and only for in-category projects. */}
                <div
                  className="absolute left-0 text-left pointer-events-none"
                  style={{
                    top: "100%",
                    width: "max(100%, 140px)",
                    marginTop: 10,
                    opacity: viewMode === "list" && isInCategory && !isMaximized ? 1 : 0,
                    transition: "opacity 500ms ease",
                  }}
                >
                  <p className={`${isMobile ? "text-[7px]" : "text-[8px]"} tracking-[0.02em] text-neutral-700 leading-tight`}>
                    {title}
                  </p>
                  {artist && (
                    <p className={`${isMobile ? "text-[5px]" : "text-[6px]"} tracking-[0.18em] uppercase text-neutral-400 mt-0.5`}>
                      {artist}
                      {year ? ` · ${year}` : ""}
                    </p>
                  )}
                  {role && (
                    <p className={`${isMobile ? "text-[4.5px]" : "text-[5px]"} tracking-[0.2em] uppercase text-neutral-400 mt-0.5`}>
                      {role}
                    </p>
                  )}
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`pointer-events-auto inline-block mt-1 ${isMobile ? "text-[5px]" : "text-[5px]"} tracking-[0.3em] uppercase text-neutral-400 hover:text-neutral-800 transition-colors duration-200`}
                    >
                      Listen ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Wheel scroll is handled via a window listener in list mode — no
         * DOM overlay is needed (an overlay would block clicks on images). */}

        {/* ── About overlay ── */}
        <div
          className="absolute inset-0 z-30 overflow-y-auto flex items-start sm:items-center justify-center px-[clamp(24px,6vw,96px)] py-[clamp(72px,12vh,120px)]"
          style={{
            opacity: aboutVisible ? 1 : 0,
            pointerEvents: aboutVisible ? "auto" : "none",
            transition: "opacity 500ms ease",
            backgroundColor: "rgba(255,255,255,1)",
            WebkitOverflowScrolling: "touch",
            overscrollBehavior: "contain",
          }}
          onClick={() => setAboutVisible(false)}
        >
          {/* ESC / close button */}
          <button
            type="button"
            aria-label="Close"
            onClick={(e) => {
              e.stopPropagation();
              setAboutVisible(false);
            }}
            className="fixed left-[clamp(12px,2vw,24px)] top-[clamp(12px,2vw,24px)] flex items-center gap-1.5 text-neutral-500 hover:text-black z-10"
            style={{ fontFamily: "var(--font-title-family)" }}
          >
            <span
              aria-hidden="true"
              className="flex h-4 w-6 items-center justify-center rounded-[3px] border border-neutral-400 text-[7px] tracking-normal"
            >
              ESC
            </span>
            <span className="text-[9px] tracking-[0.3em] uppercase">Close</span>
          </button>
          <div
            className="max-w-[640px] text-neutral-800 text-[13px] leading-[1.7] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p>
              Theo learned the art of analog recording as a longtime assistant
              to <em>Kosta Kamcev</em> (Dune, Lenny White, Gloria Gaynor).
            </p>
            <p>
              His recording and production credits include Madonna, Elmiene,
              Jhung, Jackson August, and many more.
            </p>
            <p>
              Theo contributed to the PBS documentary{" "}
              <em>Finding the Right Notes</em>, and his work as a composer has
              been recognized by ASCAP and acclaimed songwriter{" "}
              <em>Charles Fox</em> (&ldquo;Killing Me Softly&rdquo;).
            </p>
            <p>
              An accomplished guitarist, currently a member of{" "}
              <a
                href="https://en.wikipedia.org/wiki/Malick_Koly"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-black"
              >
                Malick Koly
              </a>
              &rsquo;s band, and the Brooklyn-based group <em>Provider</em>—he
              has performed all over the country with artists{" "}
              <a
                href="https://www.instagram.com/shubamusic/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-black"
              >
                Shuba
              </a>
              ,{" "}
              <a
                href="https://www.youtube.com/watch?v=T93PZPQN_P8"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-black"
              >
                Taliagoddess
              </a>
              ,{" "}
              <a
                href="https://open.spotify.com/artist/6FR2ARlfDqNU7BMBaWjGZP"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-black"
              >
                Dafna
              </a>
              ,{" "}
              <a
                href="https://open.spotify.com/artist/73QtCj6d6vlI7qkLDDJJx8"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-black"
              >
                Middle Part
              </a>
              , and has appeared at venues <em>Brooklyn Steel</em> and{" "}
              <em>Music Hall of Williamsburg</em>.
            </p>
            <p>
              In addition to his work in the studio and on stage, Theo has
              served as technical director for benefit concerts in New York
              and Brooklyn, raising thousands of dollars for Doctors Without
              Borders and True Colors United.
            </p>
          </div>
        </div>

        {/* ── Contact overlay ── */}
        <div
          className="absolute inset-0 z-30 flex items-center justify-center"
          style={{
            opacity: contactVisible ? 1 : 0,
            pointerEvents: contactVisible ? "auto" : "none",
            transition: "opacity 400ms ease",
            backgroundColor: "rgba(255,255,255,0.92)",
          }}
          onClick={() => setContactVisible(false)}
        >
          <div
            className="flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <a
              href="mailto:mgmt@theorogers.com"
              onClick={() => copyEmailToClipboard()}
              className="px-6 py-3 rounded-full border border-black text-[12px] tracking-[0.3em] uppercase text-black hover:bg-black hover:text-white transition-colors duration-200"
              style={{ fontFamily: "var(--font-title-family)" }}
            >
              mgmt@theorogers.com
            </a>
          </div>
        </div>

        {/* ── Mobile pill sliders (liquid-glass, iOS 26-ish) ── */}
        {isMobile && (
          <>
            {/* Top pill: ring / list toggle */}
            <div
              className="pointer-events-auto absolute left-1/2 -translate-x-1/2 z-30"
              style={{
                top: "calc(env(safe-area-inset-top, 0px) + 14px)",
                opacity: introVisible ? 1 : 0,
                transition: "opacity 600ms ease",
              }}
            >
              <MobilePill
                options={[
                  {
                    key: "ring",
                    ariaLabel: "Ring view",
                    content: (
                      <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        {Array.from({ length: 8 }).map((_, i) => {
                          const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
                          const cx = 10 + Math.cos(angle) * 6.5;
                          const cy = 10 + Math.sin(angle) * 6.5;
                          return <circle key={i} cx={cx} cy={cy} r={1.5} fill="currentColor" />;
                        })}
                      </svg>
                    ),
                  },
                  {
                    key: "list",
                    ariaLabel: "List view",
                    content: (
                      <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <line x1="4" y1="6" x2="16" y2="6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        <line x1="4" y1="10" x2="16" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        <line x1="4" y1="14" x2="16" y2="14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    ),
                  },
                ]}
                activeKey={viewMode}
                onSelect={(k) => setViewMode(k as "ring" | "list")}
              />
            </div>

            {/* Bottom pill: Work / About */}
            <div
              className="pointer-events-auto absolute left-1/2 -translate-x-1/2 z-30"
              style={{
                bottom: "calc(env(safe-area-inset-bottom, 0px) + 110px)",
                opacity: introVisible ? 1 : 0,
                transition: "opacity 600ms ease",
              }}
            >
              <MobilePill
                options={[
                  { key: "work", ariaLabel: "Work", content: <span>Work</span> },
                  { key: "about", ariaLabel: "About", content: <span>About</span> },
                ]}
                activeKey={aboutVisible ? "about" : "work"}
                onSelect={(k) => setAboutVisible(k === "about")}
                textual
              />
            </div>
          </>
        )}

        {/* ── Video lightbox — 16:9 player for video projects ── */}
        {lightboxIndex !== null && PROJECTS[lightboxIndex]?.media && (() => {
          const p = PROJECTS[lightboxIndex];
          const media = p.media!;
          return (
            <div
              className="fixed inset-0 z-[1100] flex flex-col items-center justify-center px-[clamp(16px,4vw,64px)]"
              style={{ backgroundColor: "rgba(0,0,0,0.94)" }}
              onClick={() => setLightboxIndex(null)}
            >
              {/* ESC / close button */}
              <button
                type="button"
                aria-label="Close"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(null);
                }}
                className="fixed left-[clamp(12px,2vw,24px)] top-[clamp(12px,2vw,24px)] flex items-center gap-1.5 text-neutral-300 hover:text-white"
                style={{ fontFamily: "var(--font-title-family)" }}
              >
                <span
                  aria-hidden="true"
                  className="flex h-4 w-6 items-center justify-center rounded-[3px] border border-neutral-500 text-[7px] tracking-normal"
                >
                  ESC
                </span>
                <span className="text-[9px] tracking-[0.3em] uppercase">Close</span>
              </button>

              <div
                className="relative w-[min(92vw,calc(78vh*16/9))] overflow-hidden rounded-[4px] bg-black shadow-2xl"
                style={{ aspectRatio: "16 / 9" }}
                onClick={(e) => e.stopPropagation()}
              >
                {media.kind === "file" ? (
                  // eslint-disable-next-line jsx-a11y/media-has-caption
                  <video
                    src={media.src}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full"
                  />
                ) : (
                  <iframe
                    src={
                      media.kind === "vimeo"
                        ? vimeoEmbedUrl(media.src)
                        : youtubeEmbedUrl(media.src)
                    }
                    title={p.title}
                    className="h-full w-full"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                  />
                )}
              </div>

              {/* Caption */}
              <div
                className="mt-4 w-[min(92vw,calc(78vh*16/9))] text-left"
                onClick={(e) => e.stopPropagation()}
              >
                <p
                  className="text-[15px] font-medium leading-tight text-white"
                  style={{ fontFamily: "var(--font-title-family)" }}
                >
                  {p.title}
                </p>
                <p className="mt-1 text-[10px] tracking-[0.18em] uppercase text-neutral-400">
                  {p.artist}
                  {p.artist && p.year ? " · " : ""}
                  {p.year}
                  {p.role ? `  —  ${p.role}` : ""}
                </p>
              </div>
            </div>
          );
        })()}

        {/* ── Copied toast ── */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-40"
          style={{
            bottom: 32,
            opacity: copiedVisible ? 1 : 0,
            transform: `translate(-50%, ${copiedVisible ? 0 : 8}px)`,
            transition: "opacity 220ms ease, transform 220ms ease",
          }}
          aria-live="polite"
        >
          <div
            className="px-3 py-1.5 bg-black text-white text-[10px] tracking-[0.25em] uppercase rounded-sm"
            style={{ fontFamily: "var(--font-title-family)" }}
          >
            Copied!
          </div>
        </div>
      </main>
    </>
  );
}
