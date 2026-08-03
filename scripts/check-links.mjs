import { readFile } from "node:fs/promises";

const source = await readFile("src/components/product-lab.tsx", "utf8");
const routes = [...source.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);
const knownRoutes = new Set(["/", "/proof"]);
const broken = [...new Set(routes)].filter((route) => !knownRoutes.has(route));
if (routes.length === 0) throw new Error("Known-positive link probe failed: no internal links found");
if (broken.length) throw new Error(`Broken internal routes: ${broken.join(", ")}`);
console.log(`LINK_CHECK_PASS discovered=${routes.length} unique=${new Set(routes).size} broken=0`);
