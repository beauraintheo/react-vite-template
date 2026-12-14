import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["src/features", "src/hooks", "src/lib"];
const EXEMPT = new Set(["index.ts"]);

const listFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(join(dir, entry.name)) : [join(dir, entry.name)],
  );

const needsTest = (file: string): boolean => {
  const name = file.split("/").at(-1) ?? "";
  return (
    name.endsWith(".ts") &&
    !name.endsWith(".test.ts") &&
    !name.endsWith(".d.ts") &&
    !EXEMPT.has(name)
  );
};

const testPathOf = (file: string): string => file.replace(/\.ts$/, ".test.ts");

const missing = ROOTS.filter(existsSync)
  .flatMap(listFiles)
  .filter(needsTest)
  .filter((file) => !existsSync(testPathOf(file)))
  .map((file) => `  - ${relative(process.cwd(), file)}`);

if (missing.length > 0) {
  console.error(["Missing test file for:", ...missing].join("\n"));
  process.exit(1);
}
