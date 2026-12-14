import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";
import tsconfigPaths from "vite-tsconfig-paths";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import remarkGfm from "remark-gfm";

/*
 * Preview deployments must not be indexable.
 *
 * Every push to a branch gets its own Vercel URL serving the whole site. Left
 * indexable, those URLs compete with softimist.com for its own pages, and what
 * they serve is byte-identical, so which copy Google keeps becomes its choice
 * rather than ours.
 *
 * The switch is VITE_SEO_NOINDEX=1, read by src/lib/seo/site.ts. It has to be
 * set in the environment Vercel starts the build in: set it on the Preview
 * environment in the project settings. Two ways of setting it from inside the
 * repo were tried and both failed, so neither is here:
 *
 *   - `define: { __SEO_NOINDEX__ }` builds fine but is not substituted in the
 *     SSR transform, so IS_INDEXABLE threw a ReferenceError the moment a page
 *     rendered on the server.
 *   - Assigning process.env.VITE_SEO_NOINDEX in this file is too late: Vite has
 *     already read the environment, and a build under VERCEL_ENV=preview came
 *     out byte-identical to a production one. Setting the same variable in the
 *     environment DID change the bundle, which is how we know where the fault
 *     lay.
 */

const config = defineConfig({
  plugins: [
    devtools(),
    tsconfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    mdx({
      remarkPlugins: [remarkGfm],
    }),
    tanstackStart(),
    nitro({
      serverDir: './server',
    }),
    viteReact(),
  ],
});

export default config;
