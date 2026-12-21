import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

export function buildVersion(parts: string[]): string {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part).update("\0");
  return hash.digest("hex").slice(0, 12);
}

export function injectPrecache(source: string, files: string[], version: string): string {
  if (!source.includes('"__VERSION__"')) throw new Error("sw.js sem o marcador __VERSION__");
  if (!source.includes('["__PRECACHE__"]')) throw new Error("sw.js sem o marcador __PRECACHE__");
  return source.replace('"__VERSION__"', JSON.stringify(version)).replace('["__PRECACHE__"]', JSON.stringify(files));
}

export function swPrecache(): Plugin {
  return {
    name: "aeroquiz-sw-precache",
    apply: "build",
    writeBundle(options, bundle) {
      const files = Object.keys(bundle)
        .filter((name) => name.startsWith("assets/"))
        .sort()
        .map((name) => `/${name}`);
      const html = bundle["index.html"];
      const htmlSource = html && html.type === "asset" ? String(html.source) : "";
      const target = path.join(options.dir!, "sw.js");
      const source = fs.readFileSync(target, "utf8");
      fs.writeFileSync(target, injectPrecache(source, files, buildVersion([htmlSource, ...files])));
    },
  };
}
