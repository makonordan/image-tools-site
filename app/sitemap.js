const BASE_URL = 'https://imagesqueeze.com';

export default function sitemap() {
  return [
    // ── Homepage ──
    {
      url:             BASE_URL,
      lastModified:    new Date(),
      changeFrequency: 'daily',
      priority:        1.0,
    },

    // ── Tool pages ──
    {
      url:             `${BASE_URL}/tools/image-resizer`,
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.9,
    },
    {
      url:             `${BASE_URL}/tools/bulk-image-compressor`,
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.9,
    },
    {
      url:             `${BASE_URL}/tools/convert-to-webp`,
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.9,
    },

    // ── Blog ──
    {
      url:             `${BASE_URL}/blog`,
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.7,
    },

    // ── Static pages ──
    {
      url:             `${BASE_URL}/about`,
      lastModified:    new Date(),
      changeFrequency: 'monthly',
      priority:        0.4,
    },
    {
      url:             `${BASE_URL}/privacy`,
      lastModified:    new Date(),
      changeFrequency: 'monthly',
      priority:        0.4,
    },
  ];
}
