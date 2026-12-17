import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bajaj Shree Auto Mhaswad",
    short_name: "Shree Auto",
    description:
      "Authorized Bajaj Showroom in Mhaswad — Chetak Electric 3502 & 3503 and Bajaj Motorcycles.",
    start_url: "/",
    display: "standalone",
    background_color: "#0D0D0D",
    theme_color: "#0D0D0D",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
