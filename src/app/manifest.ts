import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "5LetterGirlNames.com",
    short_name: "5LGN",
    description: "Programmatic SEO directory for 5 letter girl names.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFF9FC",
    theme_color: "#F8BBD9",
    lang: "en-US",
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml"
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml"
      },
      {
        src: "/icons/icon-maskable.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable"
      }
    ]
  };
}
