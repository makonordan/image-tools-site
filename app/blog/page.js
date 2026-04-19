export const metadata = {
  title: 'Blog — Image Optimization Tips & Guides',
  description: 'Tips, guides, and best practices for image optimization, compression, and web performance.',
};

const POSTS = [
  {
    slug: 'how-to-compress-images-without-losing-quality',
    title: 'How to Compress Images Without Losing Quality',
    date: 'April 10, 2026',
    excerpt: 'Learn the techniques professionals use to shrink image file sizes while keeping them looking sharp.',
  },
  {
    slug: 'webp-vs-jpg-which-is-better',
    title: 'WebP vs JPG: Which Format Should You Use?',
    date: 'April 5, 2026',
    excerpt: 'A deep dive into the differences between WebP and JPEG and when to use each format.',
  },
  {
    slug: 'optimize-images-for-web-performance',
    title: 'How to Optimize Images for Web Performance',
    date: 'March 28, 2026',
    excerpt: "Images are often the largest assets on a page. Here's how to keep them lean and fast-loading.",
  },
];

export default function BlogPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Blog</h1>
      <p className="text-gray-500 mb-10">Image optimization tips, guides, and best practices.</p>

      <div className="space-y-8">
        {POSTS.map((post) => (
          <article key={post.slug} className="border-b border-gray-200 pb-8">
            <p className="text-sm text-gray-400 mb-1">{post.date}</p>
            <h2 className="text-xl font-semibold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer">
              {post.title}
            </h2>
            <p className="text-gray-600">{post.excerpt}</p>
            <span className="inline-block mt-3 text-sm text-blue-600 font-medium hover:underline cursor-pointer">
              Read more →
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
