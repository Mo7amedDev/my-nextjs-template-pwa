import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  // reactStrictMode: true,
  //   typescript: {
  //     ignoreBuildErrors: true,
  //   },
  //   eslint: {
  //     ignoreDuringBuilds: true
  //   },

  //docker run --rm --entrypoint sh my-nextjs-template-pwa-app:latest -c \
  //'du -sk /app/node_modules/.pnpm/* | sort -rn | head -15'
  // The Docker image is node:alpine (musl), so only the glibc (linux-x64) sharp
  // binaries are excluded. Do NOT exclude @img/sharp-linuxmusl-x64 or
  // @img/sharp-libvips-linuxmusl-x64: sharp needs both at runtime (image upload
  // conversion, next/image) and fails with ERR_DLOPEN_FAILED without them.
  // nft traces the sharp .node binding but not the libvips shared library it
  // dlopen()s, so include it explicitly.
  outputFileTracingIncludes: {
    "*": ["node_modules/.pnpm/@img+sharp-libvips-linuxmusl-x64@*/node_modules/@img/sharp-libvips-linuxmusl-x64/lib/**"],
  },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/.pnpm/@img+sharp-libvips-linux-x64@*/**",
      "node_modules/.pnpm/@img+sharp-linux-x64@*/**",
      "node_modules/.pnpm/@swc+core*/**",
      "node_modules/.pnpm/typescript@*/**",
      "node_modules/.pnpm/webpack@*/**",
      "node_modules/.pnpm/terser@*/**",
      "node_modules/.pnpm/@prisma+client@*/node_modules/@prisma/client/runtime/query_*_bg.*",
    ],
  },
  // async rewrites() {
  //   return [
  //     {
  //       source: "/demo-dashboard/:path*",
  //       destination: "http://demo-dashboard:3000/demo-dashboard/:path*",
  //     },
  //   ];
  // },
  experimental: {
    serverActions: {
      // Chat attachments go through uploadFilesAction; the default limit is 1mb.
      bodySizeLimit: '25mb'
    }
  },
  /* images: {
    remotePatterns: [
       
      {
        protocol:"https",
        hostname:"res.cloudinary.com",
        
      },
       
    ]
  } */
};


const nextIntl = createNextIntlPlugin();

const config = nextIntl(nextConfig);
export default config;
