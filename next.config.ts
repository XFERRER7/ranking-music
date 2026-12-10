import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // As fontes usadas para gerar as imagens de compartilhamento (story e preview do WhatsApp)
  // são lidas do disco em tempo de execução; isto garante que entrem no deploy.
  outputFileTracingIncludes: {
    "/**": ["./assets/fonts/**"],
  },
  poweredByHeader: false,
};

export default nextConfig;
