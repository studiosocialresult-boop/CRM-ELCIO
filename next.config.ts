import type { NextConfig } from "next";

// Todas as telas dependem do usuário logado, então ficam dinâmicas.
// Cache Components fica desligado para manter o modelo simples.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
