// ── Project content ─────────────────────────────────────────────────────────
// Single source of truth for the portfolio "entries". Each record is fully
// self-contained (its own image, category, and metadata) so this list mirrors
// exactly what a CMS query would return — porting later means replacing the
// PROJECTS export below with an async fetch, with no shape changes elsewhere.

export const CATEGORIES = [
  "Production",
  "Engineering",
  "Post Production",
] as const;

export type Category = (typeof CATEGORIES)[number];

// A video project opens in the 16:9 lightbox instead of the circular maximize.
// `src` accepts a full share URL or a bare id for vimeo/youtube; a direct file
// URL (.mp4/.webm/.mov) for "file".
export type ProjectMedia =
  | { kind: "vimeo"; src: string }
  | { kind: "youtube"; src: string }
  | { kind: "file"; src: string };

// Content shape of a single entry — what a CMS document would hold.
export type ProjectRecord = {
  src: string; // poster / album-art image path shown on the ring disc
  category: Category;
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

// Runtime shape — `index` is the project's position on the ring, derived below.
export type Project = ProjectRecord & { index: number };

// Album-art + video entries in ring order. To add a video project, drop a
// poster at /images/project-NN.png and set `media`:
//   "youtube" — src: a youtube.com/watch, youtu.be, or embed URL (or bare id)
//   "vimeo"   — src: a vimeo.com URL (incl. private /hash URLs) or bare id
//   "file"    — src: a direct video file URL (.mp4 / .webm / .mov)
const PROJECT_RECORDS: ProjectRecord[] = [
  {
    src: "/images/project-01.png",
    category: "Production",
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
    src: "/images/project-02.png",
    category: "Production",
    title: "DECEIVER",
    artist: "Jhung",
    year: "2026",
    role: "Producer",
    credits: "Production, Engineering, 12-String Guitar, Guitar",
    release: "Produced, Written & Performed by Jhung Kim",
    link: "https://open.spotify.com/album/3fCzoPi7tBIaJSWnaoFSRR",
  },
  {
    src: "/images/project-03.png",
    category: "Production",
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
    src: "/images/project-04.png",
    category: "Production",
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
    src: "/images/project-05.png",
    category: "Production",
    title: "Do You Still Think About Me?",
    artist: "NONEWFRIENDS",
    role: "Producer",
    credits: "Executive Producer (tracks 1–4)",
    placement: "Featured on Spotify Editorial Playlists",
  },
  {
    src: "/images/project-06.png",
    category: "Production",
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
    src: "/images/project-07.png",
    category: "Production",
    title: "Lovesong",
    artist: "Father Koi",
    year: "2025",
    role: "Producer",
    credits: "Guitar, Recording Engineer, Vocal Producer",
    release: "Mastered by Sarah Register",
    placement: "Featured on Spotify Editorial Playlists",
  },
  {
    src: "/images/project-08.png",
    category: "Production",
    title: "FAMOUS",
    artist: "Laura Elliot, Jackson August",
    role: "Songwriter",
    link: "https://open.spotify.com/track/3YHdwWlFLf0KdsXSIZUzFI",
  },
  {
    src: "/images/project-09.png",
    category: "Production",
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
    src: "/images/project-10.png",
    category: "Production",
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
    // project-11 is a .jpg; all other album-art posters are .png
    src: "/images/project-11.jpg",
    category: "Production",
    title: "BZZaR",
    artist: "Malick Koly",
    year: "2026",
    role: "Producer",
    credits: "Electric Guitar (tracks 1 & 2)",
    release: "Warner Music France",
    link: "https://open.spotify.com/track/62JGRncUk4l82SLfPPNgsJ",
  },
  {
    src: "/images/project-12.png",
    category: "Engineering",
    title: "I Feel So Free",
    artist: "Madonna",
    year: "2026",
    role: "Assistant Engineer",
    release: "Madonna, Stuart Price, Arca",
    link: "https://open.spotify.com/track/04o2ES37jkiK5Qy8PR5XLk",
  },
  {
    src: "/images/project-13.png",
    category: "Engineering",
    title: "New Perspective",
    artist: "Steve Smith & Vital Information",
    year: "2025",
    role: "Assistant Engineer",
    release: "Mixed by Kosta Kamcev",
    link: "https://open.spotify.com/album/44mwQOI0Rn9H1Ug7YO9snk",
  },
  {
    src: "/images/project-14.png",
    category: "Engineering",
    title: "Swing Forever",
    artist: "Spanish Harlem Orchestra",
    year: "2024",
    role: "Assistant Engineer",
    release: "Feat. Gilberto Santa Rosa",
    link: "https://open.spotify.com/track/3JLHeObMckykKk5JSyYEVt",
  },
  {
    src: "/images/project-15.png",
    category: "Engineering",
    title: "Salsa Navidad",
    artist: "Spanish Harlem Orchestra",
    year: "2025",
    role: "Assistant Engineer",
    link: "https://open.spotify.com/album/4KfWmSDceezEppcWVKZCR2",
  },
  {
    src: "/images/project-16.png",
    category: "Engineering",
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
    src: "/images/project-17.png",
    category: "Engineering",
    title: "Full Moon",
    artist: "Stony Kill",
    year: "2025",
    role: "Recording Engineer",
    link: "https://open.spotify.com/track/53b84FYchw30oE0Ce6NyMN",
  },
  {
    src: "/images/project-18.png",
    category: "Engineering",
    title: "Heaven For Now",
    artist: "Malick Koly (feat. Ron Carter & Vernon Reid)",
    year: "2023",
    role: "Guitar",
    credits: "Electric Guitar, Stereo/Atmos Mix Assist",
    release: "Produced by Steve Jordan",
    link: "https://www.youtube.com/watch?v=vcB8RAXMmKA",
  },
  {
    src: "/images/project-19.png",
    category: "Engineering",
    title: "Professional Void",
    artist: "Astronauts, etc.",
    year: "2025",
    role: "Recording Engineer",
    credits: "Track 6",
    link: "https://music.apple.com/us/album/attractor/1802280853?i=1802280859",
  },
  {
    src: "/images/project-20.png",
    category: "Production",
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
    src: "/images/project-21.png",
    category: "Production",
    title: "Stormy",
    artist: "CJ Sooy",
    year: "2026",
    role: "Producer",
    credits: "Production, Recording Engineer, Piano, Bass Guitar",
    release: "Mixed by Grammy Winner Justin Miller",
    link: "https://open.spotify.com/track/15oS0FMd8tfBI7fqjGwYE0",
  },
  {
    src: "/images/project-22.png",
    category: "Engineering",
    title: "Oblivion",
    artist: "Maya Ruth",
    year: "2024",
    role: "Recording Engineer",
    release: "Produced by Maya Ruth & Jason Altshuler",
    link: "https://open.spotify.com/track/2v4WKfpY6PxroVys6J09Jp",
  },
  {
    src: "/images/project-23.png",
    category: "Engineering",
    title: "Park Song",
    artist: "Maya Ruth",
    year: "2025",
    role: "Recording Engineer",
    release: "Produced by Maya Ruth & Jason Altshuler",
    link: "https://open.spotify.com/album/2Ni3DtueZUJXFG7B6rieTe",
  },
  {
    src: "/images/project-24.png",
    category: "Production",
    title: "New Years",
    artist: "Father Koi",
    year: "2022",
    role: "Songwriter",
    credits: "Guitar",
    link: "https://open.spotify.com/track/7k5V4eLIE4Xa5S7eepW2Co",
  },
  {
    src: "/images/project-25.png",
    category: "Engineering",
    title: "Hello Best Friend",
    artist: "Reilly Rose",
    year: "2026",
    role: "Recording Engineer",
    release: "Produced by Armont L'hreoux",
    link: "https://open.spotify.com/album/6A7hhP5hBzHwolCGbG3hOc",
  },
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

// Ring-ordered projects with their position baked in.
export const PROJECTS: Project[] = PROJECT_RECORDS.map((project, index) => ({
  ...project,
  index,
}));

// Count of projects per category, for the filter labels.
export const CATEGORY_COUNTS = PROJECTS.reduce<Record<Category, number>>(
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
