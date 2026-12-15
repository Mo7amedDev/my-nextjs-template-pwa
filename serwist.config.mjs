// @ts-check
import { serwist } from "@serwist/next/config";

export default serwist({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  // Keep dev notes and source maps in /public out of the precache.
  globIgnores: ["public/**/*.txt", "public/**/*.map"],
});
