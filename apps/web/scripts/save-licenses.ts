// Saves the license texts of the libraries in the app, because most of them ask
// that their text comes along. The README links to the file. Run it with
// `pnpm save-licenses` after adding or updating a dependency.
import { execFileSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const REPO_FOLDER = fileURLToPath(new URL("../../../", import.meta.url));
const NEXT_FOLDER = fileURLToPath(
  new URL("../node_modules/next/dist/compiled/", import.meta.url),
);
const LICENSES_FILE = new URL(
  "../public/licenses/libraries.txt",
  import.meta.url,
);

/** Libraries that Next.js brings to the browser without listing them. */
const NEXT_LIBRARIES = ["buffer", "process"];

const LICENSE_FILE_NAME = /^(licen[sc]e|copying|notice)/i;
const DIVIDER = "=".repeat(80);

const librarySchema = z.object({
  name: z.string(),
  license: z.string(),
  homepage: z.string().optional(),
  paths: z.array(z.string()),
});
const librariesSchema = z.record(z.string(), z.array(librarySchema));
const packageSchema = z.object({
  license: z.string().optional(),
  os: z.array(z.string()).optional(),
  cpu: z.array(z.string()).optional(),
});

type Library = z.infer<typeof librarySchema>;

function installedLibraries(): Library[] {
  const answer = execFileSync(
    "pnpm",
    ["--recursive", "licenses", "list", "--prod", "--json"],
    { cwd: REPO_FOLDER, encoding: "utf8" },
  );
  return Object.values(librariesSchema.parse(JSON.parse(answer))).flat();
}

async function readPackage(folder: string) {
  const text = await readFile(join(folder, "package.json"), "utf8");
  return packageSchema.parse(JSON.parse(text));
}

async function nextLibrary(name: string): Promise<Library> {
  const folder = join(NEXT_FOLDER, name);
  const { license = "MIT" } = await readPackage(folder);
  return { name, license, paths: [folder] };
}

/**
 * Whether the library is made for one kind of computer. Those run only on the
 * server, and each computer installs different ones.
 */
async function isForOneSystem(folder: string) {
  const { os, cpu } = await readPackage(folder);
  return os !== undefined || cpu !== undefined;
}

async function licenseText(library: Library, folder: string) {
  const files = (await readdir(folder)).filter((name) =>
    LICENSE_FILE_NAME.test(name),
  );
  if (files.length === 0) {
    return `The package has no license text. See ${library.homepage ?? library.license}.`;
  }
  const texts = await Promise.all(
    files.sort().map((name) => readFile(join(folder, name), "utf8")),
  );
  return texts.map((text) => text.replaceAll("\r\n", "\n").trim()).join("\n\n");
}

/** Many libraries share the same text, so each text is listed only once. */
async function groupByText(libraries: Library[]) {
  const namesByText = new Map<string, Set<string>>();
  for (const library of libraries) {
    for (const folder of library.paths) {
      if (await isForOneSystem(folder)) continue;
      const text = `License: ${library.license}\n\n${await licenseText(library, folder)}`;
      const names = namesByText.get(text) ?? new Set();
      namesByText.set(text, names.add(library.name));
    }
  }
  return namesByText;
}

const libraries = [
  ...installedLibraries(),
  ...(await Promise.all(NEXT_LIBRARIES.map(nextLibrary))),
].sort((a, b) => (a.name < b.name ? -1 : 1));

const sections = [...(await groupByText(libraries))].map(
  ([text, names]) => `${DIVIDER}\n${[...names].join("\n")}\n\n${text}\n`,
);
await writeFile(
  LICENSES_FILE,
  `The libraries in Checkpoint Chess and their licenses\n\n${sections.join("\n")}`,
);
console.info(`Saved the licenses of ${libraries.length} libraries.`);
