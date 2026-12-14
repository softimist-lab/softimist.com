import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'

/**
 * Tests get their own config rather than reusing vite.config.ts, because the
 * Start and Nitro plugins build a server and a router for a request that never
 * comes. What the tests need is the MDX loader (the blog and careers indexes
 * read their frontmatter from .mdx files) and path resolution.
 */
export default defineConfig({
  plugins: [
    tsconfigPaths({ projects: ['./tsconfig.json'] }),
    mdx({ remarkPlugins: [remarkGfm] }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
