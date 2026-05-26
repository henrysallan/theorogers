// ── Site content ────────────────────────────────────────────────────────────
// Site-level text: identity, contact, and the About copy. Modeled the same
// way a CMS rich-text field is shaped (paragraphs of inline nodes) so a CMS
// adapter can swap this module out without changing the renderer.

export const siteName = "Theo Rogers";
export const tagline = "Producer · Engineer · Guitarist";
export const contactEmail = "mgmt@theorogers.com";

// Inline rich-text primitives. Strings carry their own surrounding spaces;
// objects describe italic emphasis or an external link. This is a minimal
// subset of "portable text" — enough to express the About copy verbatim.
export type AboutNode =
  | string
  | { em: string }
  | { text: string; href: string };

export type AboutParagraph = AboutNode[];

export const about: AboutParagraph[] = [
  [
    "Theo learned the art of analog recording as a longtime assistant to ",
    { em: "Kosta Kamcev" },
    " (Dune, Lenny White, Gloria Gaynor).",
  ],
  [
    "His recording and production credits include Madonna, Elmiene, Jhung, Jackson August, and many more.",
  ],
  [
    "Theo contributed to the PBS documentary ",
    { em: "Finding the Right Notes" },
    ", and his work as a composer has been recognized by ASCAP and acclaimed songwriter ",
    { em: "Charles Fox" },
    " (“Killing Me Softly”).",
  ],
  [
    "An accomplished guitarist, currently a member of ",
    { text: "Malick Koly", href: "https://en.wikipedia.org/wiki/Malick_Koly" },
    "’s band, and the Brooklyn-based group ",
    { em: "Provider" },
    "—he has performed all over the country with artists ",
    { text: "Shuba", href: "https://www.instagram.com/shubamusic/?hl=en" },
    ", ",
    { text: "Taliagoddess", href: "https://www.youtube.com/watch?v=T93PZPQN_P8" },
    ", ",
    {
      text: "Dafna",
      href: "https://open.spotify.com/artist/6FR2ARlfDqNU7BMBaWjGZP",
    },
    ", ",
    {
      text: "Middle Part",
      href: "https://open.spotify.com/artist/73QtCj6d6vlI7qkLDDJJx8",
    },
    ", and has appeared at venues ",
    { em: "Brooklyn Steel" },
    " and ",
    { em: "Music Hall of Williamsburg" },
    ".",
  ],
  [
    "In addition to his work in the studio and on stage, Theo has served as technical director for benefit concerts in New York and Brooklyn, raising thousands of dollars for Doctors Without Borders and True Colors United.",
  ],
];
