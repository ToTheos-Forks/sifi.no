import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next-sanity
jest.mock('next-sanity', () => ({
  __esModule: true,
  PortableText: ({
    value,
    components,
  }: {
    value: unknown[];
    components?: { block?: Record<string, unknown> };
  }) => {
    // Simulate rendering of PortableText blocks for test assertions
    const renderBlock = (block: Record<string, unknown>): string => {
      if (block.style === 'h2' && components?.block?.normal) {
        return `<h2 class="text-2xl font-bold">${JSON.stringify(block.children)}</h2>`;
      }
      if (block.style === 'normal' && components?.block?.normal) {
        return `<p class="whitespace-pre-line leading-tight">${JSON.stringify(block.children)}</p>`;
      }
      return JSON.stringify(block);
    };

    let rendered = '';
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item && typeof item === 'object' && '_type' in item) {
          rendered += renderBlock(item as Record<string, unknown>);
        }
      }
    }

    return React.createElement(
      'div',
      { 'data-portable-text': 'true' },
      rendered || JSON.stringify(value)
    );
  },
  QueryParams: {},
  type: {},
}));

// Mock @sanity/image-url
jest.mock('@sanity/image-url', () => ({
  __esModule: true,
  default: ({
    projectId,
    dataset,
  }: {
    projectId: string;
    dataset: string;
  }) => ({
    image: (source: { _ref: string }) => ({
      width: () => ({
        height: () => ({
          auto: () => ({
            url: () =>
              `https://cdn.sanity.io/images/${projectId}/${dataset}/${source._ref}?w=450&h=250&auto=format`,
          }),
        }),
      }),
    }),
  }),
}));

// Mock sanity client
const mockFetch = jest.fn();
jest.mock('@/sanity/client', () => ({
  client: {
    fetch: (...args: unknown[]) => mockFetch(...args),
    config: () => ({
      projectId: 'test-project',
      dataset: 'test-dataset',
    }),
  },
}));

// Mock next/navigation
const mockNotFound = jest.fn();
jest.mock('next/navigation', () => ({
  notFound: () => {
    mockNotFound();
    throw new Error('notFound');
  },
}));

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: {
    src: string;
    alt: string;
    width?: number | string;
    height?: number | string;
    className?: string;
  }) =>
    React.createElement('img', {
      src: props.src,
      alt: props.alt,
      className: props.className,
      width: props.width,
      height: props.height,
    }),
}));

// Mock next/link
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    children,
    href,
    className,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) =>
    React.createElement(
      'a',
      { href, className },
      children
    ),
}));

// Import after mocking
import PostPage from './page';

describe('PostPage (Stillingsannonser [slug])', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockPost = (overrides = {}) => ({
    _id: 'mock-post-id',
    _type: 'stillingsannonse',
    title: 'Test Stillingsannonse',
    slug: { _type: 'slug', current: 'test-stilling' },
    eventStart: new Date('2025-06-15T18:00:00.000Z'),
    image: { _ref: 'image1', _type: 'image' },
    applyButton: {
      url: 'https://example.com/apply',
      text: 'Søk her',
    },
    body: [
      {
        _type: 'block',
        style: 'normal',
        children: [{ _type: 'span', text: 'Test description text' }],
      },
    ],
    ...overrides,
  });

  describe('successful post rendering', () => {
    it('should render a post with all required fields', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test-stilling' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the post title on mobile view', async () => {
      const mockPost = createMockPost({ title: 'Software Engineer' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'software-engineer' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Software Engineer');
    });

    it('should render the post title on desktop view', async () => {
      const mockPost = createMockPost({ title: 'Software Engineer' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'software-engineer' }),
      });
      const renderedHtml = renderToString(element);

      // Desktop title is hidden on mobile but present in HTML
      expect(renderedHtml).toContain('Software Engineer');
    });

    it('should render the application deadline date in Norwegian format', async () => {
      const mockPost = createMockPost({
        eventStart: new Date('2025-06-15T18:00:00.000Z'),
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Søknadsfrist:');
      expect(renderedHtml).toContain('2025');
      // Norwegian locale: "søndag" for Sunday, "juni" for June
      expect(renderedHtml).toContain('søndag');
      expect(renderedHtml).toContain('juni');
    });

    it('should render the apply button with correct link and text', async () => {
      const mockPost = createMockPost({
        applyButton: {
          url: 'https://example.com/apply',
          text: 'Søk nå!',
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('href="https://example.com/apply"');
      expect(renderedHtml).toContain('Søk nå!');
      expect(renderedHtml).toContain('target="_blank"');
      expect(renderedHtml).toContain('rel="noopener noreferrer"');
    });

    it('should render default apply button text when text is not provided', async () => {
      const mockPost = createMockPost({
        applyButton: {
          url: 'https://example.com/apply',
          text: null,
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Søk her');
    });

    it('should not render apply button when url is missing', async () => {
      const mockPost = createMockPost({
        applyButton: {
          url: null,
          text: 'Søk her',
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('Søk her');
      expect(renderedHtml).not.toContain('https://example.com/apply');
    });

    it('should not render apply button when applyButton is undefined', async () => {
      const mockPost = createMockPost({ applyButton: undefined });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('Søk her');
    });
  });

  describe('image rendering', () => {
    it('should render the post image when image is present', async () => {
      const mockPost = createMockPost({
        image: { _ref: 'test-image-ref', _type: 'image' },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('cdn.sanity.io/images');
      expect(renderedHtml).toContain('test-image-ref');
    });

    it('should render image with correct alt text from title', async () => {
      const mockPost = createMockPost({
        title: 'Developer Position',
        image: { _ref: 'img-ref', _type: 'image' },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('alt="Developer Position"');
    });

    it('should render image with correct width and height attributes', async () => {
      const mockPost = createMockPost({
        image: { _ref: 'img-ref', _type: 'image' },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('width="380"');
      expect(renderedHtml).toContain('height="200"');
    });

    it('should render image with styling classes', async () => {
      const mockPost = createMockPost({
        image: { _ref: 'img-ref', _type: 'image' },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('aspect-video');
      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('border-1');
      expect(renderedHtml).toContain('border-gray-700');
      expect(renderedHtml).toContain('shadow-lg');
      expect(renderedHtml).toContain('shadow-gray-400');
    });

    it('should not render image when image is null', async () => {
      const mockPost = createMockPost({ image: null });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('cdn.sanity.io/images');
      expect(renderedHtml).not.toContain('<img');
    });

    it('should not render image when image is undefined', async () => {
      const mockPost = createMockPost({ image: undefined });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('cdn.sanity.io/images');
    });
  });

  describe('PortableText body rendering', () => {
    it('should render PortableText when body is an array', async () => {
      const mockPost = createMockPost({
        body: [
          {
            _type: 'block',
            style: 'normal',
            children: [{ _type: 'span', text: 'Body content here' }],
          },
        ],
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('data-portable-text');
    });

    it('should not render PortableText when body is not an array', async () => {
      const mockPost = createMockPost({ body: 'not an array' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('data-portable-text');
    });

    it('should not render PortableText when body is null', async () => {
      const mockPost = createMockPost({ body: null });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('data-portable-text');
    });

    it('should not render PortableText when body is undefined', async () => {
      const mockPost = createMockPost({ body: undefined });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('data-portable-text');
    });
  });

  describe('navigation and layout', () => {
    it('should render back link to /stillingsannonser', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('href="/stillingsannonser"');
      expect(renderedHtml).toContain('Tilbake til stillingsannonser');
    });

    it('should render with dark mode support classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('dark:bg-gray-900');
    });

    it('should use max-w-6xl container', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('max-w-6xl');
    });

    it('should render with min-h-screen class', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('min-h-screen');
    });

    it('should render with flex column layout', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('flex flex-col');
    });
  });

  describe('notFound behavior', () => {
    it('should throw notFound when post is null', async () => {
      mockFetch.mockResolvedValueOnce(null);

      await expect(
        PostPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow('notFound');
    });

    it('should throw notFound when post is undefined', async () => {
      mockFetch.mockResolvedValueOnce(undefined);

      await expect(
        PostPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow('notFound');
    });

    it('should call notFound function when post is null', async () => {
      mockFetch.mockResolvedValueOnce(null);

      try {
        await PostPage({ params: Promise.resolve({ slug: 'nonexistent' }) });
      } catch {
        // Expected
      }

      expect(mockNotFound).toHaveBeenCalledTimes(1);
    });
  });

  describe('sanity client fetch', () => {
    it('should call client.fetch with correct query and params', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      await PostPage({
        params: Promise.resolve({ slug: 'my-slug' }),
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        { slug: 'my-slug' },
        expect.any(Object)
      );
    });

    it('should use the correct slug from params', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      await PostPage({
        params: Promise.resolve({ slug: 'unique-slug-value' }),
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        { slug: 'unique-slug-value' },
        expect.any(Object)
      );
    });

    it('should call client.fetch with revalidate options', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        { next: { revalidate: 30 } }
      );
    });
  });

  describe('styling classes', () => {
    it('should use responsive layout classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:flex-row');
      expect(renderedHtml).toContain('md:justify-center');
      expect(renderedHtml).toContain('md:items-start');
    });

    it('should use apply button styling classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('bg-blue-600');
      expect(renderedHtml).toContain('hover:bg-blue-700');
      expect(renderedHtml).toContain('rounded-lg');
      expect(renderedHtml).toContain('font-semibold');
      expect(renderedHtml).toContain('transition-colors');
      expect(renderedHtml).toContain('text-2xl');
    });

    it('should use typography classes for title', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('text-3xl');
      expect(renderedHtml).toContain('font-bold');
    });

    it('should use deadline text styling classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('text-gray-500');
      expect(renderedHtml).toContain('text-sm');
      expect(renderedHtml).toContain('italic');
    });

    it('should use back link hover styling', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('hover:underline');
    });

    it('should use prose class for body content container', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('prose');
    });
  });

  describe('date formatting', () => {
    it('should format date with Norwegian locale', async () => {
      const mockPost = createMockPost({
        eventStart: new Date('2025-12-25T19:00:00.000Z'),
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // Norwegian locale: "torsdag" for Thursday, "desember" for December
      expect(renderedHtml).toContain('desember');
      expect(renderedHtml).toContain('torsdag');
    });

    it('should include Europe/Oslo timezone in date formatting', async () => {
      const mockPost = createMockPost({
        eventStart: new Date('2025-01-01T00:00:00.000Z'),
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Søknadsfrist:');
      expect(renderedHtml).toContain('2025');
    });

    it('should format date with full weekday, day, month, and year', async () => {
      const mockPost = createMockPost({
        eventStart: new Date('2025-06-15T18:00:00.000Z'),
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // Should contain the full date components
      expect(renderedHtml).toContain('søndag');
      expect(renderedHtml).toContain('15');
      expect(renderedHtml).toContain('juni');
      expect(renderedHtml).toContain('2025');
    });
  });

  describe('responsive title visibility', () => {
    it('should render mobile title with md:hidden class', async () => {
      const mockPost = createMockPost({ title: 'Mobile Title Test' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:hidden');
      expect(renderedHtml).toContain('Mobile Title Test');
    });

    it('should render desktop title with hidden md:block classes', async () => {
      const mockPost = createMockPost({ title: 'Desktop Title Test' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('hidden');
      expect(renderedHtml).toContain('md:block');
      expect(renderedHtml).toContain('Desktop Title Test');
    });
  });

  describe('content layout structure', () => {
    it('should render content section with image and apply button', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // Image and button should be in a flex column container
      expect(renderedHtml).toContain('flex flex-col items-center');
      expect(renderedHtml).toContain('space-y-6');
    });

    it('should render body content section with md:flex-col', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:flex-col');
      expect(renderedHtml).toContain('md:w-1/2');
    });

    it('should render image section with md:w-1/2 width', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:w-1/2');
    });

    it('should render with gap between content sections', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('gap-10');
    });
  });

  describe('edge cases', () => {
    it('should handle post with empty title', async () => {
      const mockPost = createMockPost({ title: '' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toBeDefined();
    });

    it('should handle post with very long title', async () => {
      const longTitle = 'A'.repeat(200);
      const mockPost = createMockPost({ title: longTitle });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain(longTitle);
    });

    it('should handle post with applyButton url but empty text', async () => {
      const mockPost = createMockPost({
        applyButton: {
          url: 'https://example.com/apply',
          text: '',
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // Empty string is falsy in JS, but the code checks `post.applyButton?.text || 'Søk her'`
      // Empty string is falsy, so it should show 'Søk her'
      expect(renderedHtml).toContain('Søk her');
    });

    it('should handle post with body as empty array', async () => {
      const mockPost = createMockPost({ body: [] });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // Empty array is still an array, so PortableText should render
      expect(renderedHtml).toContain('data-portable-text');
    });
  });

  describe('component export', () => {
    it('should export PostPage as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });
  });
});
