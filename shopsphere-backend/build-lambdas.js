const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const servicesDir = path.join(__dirname, "services");
const entryPoints = [];

for (const service of fs.readdirSync(servicesDir)) {
  const servicePath = path.join(servicesDir, service);
  if (!fs.statSync(servicePath).isDirectory()) continue;

  for (const sub of ["handlers", "consumers"]) {
    const dir = path.join(servicePath, sub);
    if (!fs.existsSync(dir)) continue;

    for (const file of fs.readdirSync(dir)) {
      if (file.endsWith(".js")) {
        entryPoints.push(path.join(dir, file));
      }
    }
  }
}

if (entryPoints.length === 0) {
  console.error("No handler or consumer .js files found under services/");
  process.exit(1);
}

esbuild
  .build({
    entryPoints,
    bundle: true,
    platform: "node",
    target: "node22",
    outdir: "dist",
    outbase: ".",
    external: ["@aws-sdk/*"],
  })
  .then(() => {
    console.log(`Bundled ${entryPoints.length} Lambda file(s) into dist/`);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });