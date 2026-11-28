import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Statische export (map `out/`) zodat de game op GitHub Pages kan draaien.
  // Er is geen server nodig: alle pagina's worden tijdens `next build` gegenereerd.
  output: "export",
  // `/kaart` -> `/kaart/index.html`: werkt op elke statische host zonder rewrites.
  trailingSlash: true,
  // Bewust UIT: met Cache Components blijft een verlaten pagina (met zijn
  // animatie-/spelstatus) in het geheugen en komt terug bij "terug naar de kaart".
  // Het spel wil bij elke pagina een schone start vanuit de opgeslagen voortgang.
  cacheComponents: false,
};

export default nextConfig;
