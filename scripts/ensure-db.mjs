import { existsSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const envPath = resolve(root, ".env");
const envExamplePath = resolve(root, ".env.example");
const dbPath = resolve(root, "prisma", "dev.db");
const generatedMarker = resolve(
  root,
  "node_modules",
  ".prisma",
  "client",
  "schema.prisma"
);

if (!existsSync(envPath) && existsSync(envExamplePath)) {
  copyFileSync(envExamplePath, envPath);
  console.log("[setup] Archivo .env creado desde .env.example");
}

const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
};

const run = (cmd) => {
  execSync(cmd, { stdio: "inherit", cwd: root, env });
};

if (!existsSync(generatedMarker)) {
  console.log("[setup] Generando Prisma Client...");
  run("npx prisma generate");
}

if (!existsSync(dbPath)) {
  console.log("[setup] Inicializando base de datos SQLite y cargando datos de ejemplo...");
  run("npx prisma db push --skip-generate");
  run("npx tsx prisma/seed.ts");
}
