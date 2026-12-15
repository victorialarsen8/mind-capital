import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mind Capital",
    short_name: "Mind Capital",
    description: "Think deeper. Lead better. See differently.",
    start_url: "/today",
    scope: "/",
    display: "standalone",
    background_color: "#f7f3ec",
    theme_color: "#3e1520",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
