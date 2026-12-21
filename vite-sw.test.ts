import { describe, expect, it } from "vitest";
import { buildVersion, injectPrecache } from "./vite-sw";

const source = 'const VERSION = "__VERSION__";\nconst PRECACHE = ["__PRECACHE__"];\n';

describe("injectPrecache", () => {
  it("troca a versao e a lista de arquivos do build", () => {
    const out = injectPrecache(source, ["/assets/index-a1.js", "/assets/index-b2.css"], "abc123");
    expect(out).toContain('const VERSION = "abc123";');
    expect(out).toContain('const PRECACHE = ["/assets/index-a1.js","/assets/index-b2.css"];');
    expect(out).not.toContain("__");
  });

  it("falha se o sw.js nao tiver os marcadores", () => {
    expect(() => injectPrecache("const X = 1;", ["/a.js"], "v")).toThrow(/__VERSION__/);
    expect(() => injectPrecache('const VERSION = "__VERSION__";', ["/a.js"], "v")).toThrow(/__PRECACHE__/);
  });
});

describe("buildVersion", () => {
  it("muda quando o conteudo do build muda e se repete quando nao muda", () => {
    const a = buildVersion(["<html>1</html>", "/assets/index-a1.js"]);
    expect(buildVersion(["<html>1</html>", "/assets/index-a1.js"])).toBe(a);
    expect(buildVersion(["<html>2</html>", "/assets/index-a1.js"])).not.toBe(a);
    expect(a).toMatch(/^[0-9a-f]{12}$/);
  });
});
