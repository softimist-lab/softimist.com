export interface BlogPost {
  title: string
  description: string
  date: string
  author: string
  authorRole: string
  coverImage: string
  tags: string[]
  slug: string
  readTime: string
}

// Static blog index — import frontmatter from each MDX file.
// A post that is not listed here has no card, no head and no sitemap entry,
// however complete its file is. Adding a post is two lines: the import and the
// array below.
import { frontmatter as post1 } from '../content/blog/how-edushade-transforms-online-learning.mdx'
import { frontmatter as post2 } from '../content/blog/what-is-ott-streaming.mdx'
import { frontmatter as post3 } from '../content/blog/content-aggregation-at-scale.mdx'
import { frontmatter as post4 } from '../content/blog/rebuilding-the-computer-delivered-ielts-screen.mdx'
import { frontmatter as post5 } from '../content/blog/making-ai-band-marking-reliable.mdx'

const allPosts = [post1, post2, post3, post4, post5] as unknown as BlogPost[]

export function getAllPosts(): BlogPost[] {
  return allPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return allPosts.find((p) => p.slug === slug)
}
