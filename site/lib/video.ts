// ── Video embed helpers ─────────────────────────────────────────────────────
// Accept a full share URL or a bare id and return an autoplaying embed URL.

export function youtubeEmbedUrl(input: string): string {
  const id =
    input.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{6,})/
    )?.[1] ?? input;
  return `https://www.youtube.com/embed/${id}?rel=0&autoplay=1`;
}

export function vimeoEmbedUrl(input: string): string {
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
