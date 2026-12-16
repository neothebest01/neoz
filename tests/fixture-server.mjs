import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const root = process.cwd();
const cache = resolve(".playwright");
mkdirSync(cache, { recursive: true });
const cwd = mkdtempSync(resolve(cache, "fixture-"));

for (const entry of ["src", "public", "next.config.ts", "package.json", "tsconfig.json", "postcss.config.mjs"]) {
  cpSync(resolve(root, entry), resolve(cwd, entry), { recursive: true });
}
symlinkSync(resolve(root, "node_modules"), resolve(cwd, "node_modules"), "junction");
const site = resolve(cwd, "src/config/site.ts");
writeFileSync(site, readFileSync(site, "utf8").replace("dynamicIsland: false", "dynamicIsland: true"));
writeFileSync(resolve(cwd, "src/config/music.ts"), `
export type Track = { title: string; artist: string; source: string; artwork?: string };
export const tracks: Track[] = [
  { title: "Fixture one", artist: "Test tone", source: "/tone.wav" },
  { title: "Fixture two", artist: "Test tone", source: "/tone.wav" },
];
`);
const socialConfig = resolve(cwd, "src/config/socials.ts");
const originalSocialConfig = readFileSync(socialConfig, "utf8");
const fixtureSocialConfig = originalSocialConfig.replace(
  /^export const socials: Social\[\] = \[[\s\S]*?^\];/m,
  'export const socials: Social[] = [{ platform: "Email", url: "mailto:neo@example.test", handle: "neo@example.test" }];',
);
if (fixtureSocialConfig === originalSocialConfig) throw new Error("Could not configure fixture contacts");
writeFileSync(socialConfig, fixtureSocialConfig);


const sampleRate = 16_000;
const samples = sampleRate * 10;
const wav = Buffer.alloc(44 + samples * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(samples * 2, 40);
for (let i = 0; i < samples; i++) wav.writeInt16LE(Math.sin(i * Math.PI * 2 * 220 / sampleRate) * 1500, 44 + 2 * i);
writeFileSync(resolve(cwd, "public/tone.wav"), wav);

const next = resolve(root, "node_modules/next/dist/bin/next");
const server = spawn(process.execPath, [next, "dev", "--hostname", "127.0.0.1", "--port", "3124"], {
  cwd,
  env: { ...process.env, NEXT_PUBLIC_DISCORD_USER_ID: "100000000000000001" },
  stdio: "inherit",
});
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => server.kill());
server.on("exit", (code) => process.exit(code ?? 0));
