import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next-sanity
jest.mock('next-sanity', () => ({
  __esModule: true,
  PortableText: ({ value }: { value: unknown[] }) =>
    React.createElement(
      'div',
      { 'data-portable-text': 'true' },
      JSON.stringify(value)
    ),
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
              `https://cdn.sanity.io/images/${projectId}/${dataset}/${source._ref}?w=2600&h=900&auto=format`,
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
    width?: number;
    height?: number;
    className?: string;
    unoptimized?: boolean;
    priority?: boolean;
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

// Mock carousel components
jest.mock(
  '@/components/ui/carousel',
  () => ({
    Carousel: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        'div',
        { className: `carousel ${className || ''}`, 'data-carousel': 'true' },
        children
      ),
    CarouselContent: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        'div',
        { className: `carousel-content ${className || ''}` },
        children
      ),
    CarouselItem: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        'div',
        { className: `carousel-item ${className || ''}` },
        children
      ),
    CarouselPrevious: () =>
      React.createElement('button', { 'aria-label': 'Previous' }),
    CarouselNext: () =>
      React.createElement('button', { 'aria-label': 'Next' }),
  }),
  { virtual: true }
);

// Import after mocking
import PostPage from './page';

describe('PostPage (Arrangementer [slug])', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockPost = (overrides = {}) => ({
    _id: 'mock-post-id',
    _type: 'post',
    title: 'Test Arrangement',
    slug: { _type: 'slug', current: 'test-arrangement' },
    eventStart: new Date('2025-06-15T18:00:00.000Z'),
    place: 'IFI Auditorium',
    registrationButton: {
      url: 'https://example.com/register',
      text: 'Meld deg på',
    },
    images: [
      { _ref: 'image1', _type: 'image' },
      { _ref: 'image2', _type: 'image' },
    ],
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
        params: Promise.resolve({ slug: 'test-arrangement' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the post title', async () => {
      const mockPost = createMockPost({ title: 'SIFI Fest 2025' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'sifi-fest' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('SIFI Fest 2025');
    });

    it('should render the event date in Norwegian format', async () => {
      const mockPost = createMockPost({
        eventStart: new Date('2025-06-15T18:00:00.000Z'),
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('2025');
      // The date is formatted with nb-NO locale and Europe/Oslo timezone
      expect(renderedHtml).toContain('juni');
      expect(renderedHtml).toContain('søndag');
    });

    it('should render the event place', async () => {
      const mockPost = createMockPost({ place: 'Store Auditorium, IFI' });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Store Auditorium, IFI');
    });

    it('should render the registration button with correct link and text', async () => {
      const mockPost = createMockPost({
        registrationButton: {
          url: 'https://example.com/register',
          text: 'Bli med!',
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('href="https://example.com/register');
      expect(renderedHtml).toContain('Bli med!');
      expect(renderedHtml).toContain('target="_blank"');
      expect(renderedHtml).toContain('rel="noopener noreferrer"');
    });

    it('should render default registration text when not provided', async () => {
      const mockPost = createMockPost({
        registrationButton: {
          url: 'https://example.com/register',
          text: null,
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Meld deg på');
    });

    it('should not render registration button when url is missing', async () => {
      const mockPost = createMockPost({
        registrationButton: {
          url: null,
          text: 'Register',
        },
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('Meld deg på');
      expect(renderedHtml).not.toContain('Register');
    });
  });

  describe('image carousel', () => {
    it('should render carousel with multiple images', async () => {
      const mockPost = createMockPost({
        images: [
          { _ref: 'img1', _type: 'image' },
          { _ref: 'img2', _type: 'image' },
          { _ref: 'img3', _type: 'image' },
        ],
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('data-carousel');
      expect(renderedHtml).toContain('carousel-item');
      expect(renderedHtml).toContain('cdn.sanity.io/images');
    });

    it('should render carousel with single image', async () => {
      const mockPost = createMockPost({
        images: [{ _ref: 'single-img', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('data-carousel');
      expect(renderedHtml).toContain('cdn.sanity.io/images');
    });

    it('should render without carousel when no images', async () => {
      const mockPost = createMockPost({ images: [] });
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('cdn.sanity.io/images');
    });

    it('should render without carousel when images is undefined', async () => {
      const mockPost = createMockPost({ images: undefined });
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
      expect(renderedHtml).toContain('Body content here');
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
  });

  describe('navigation and layout', () => {
    it('should render back link to /arrangementer', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('href="/arrangementer"');
      expect(renderedHtml).toContain('Tilbake til arrangementer');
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

    it('should use max-w-5xl container', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('max-w-5xl');
    });
  });

  describe('notFound behavior', () => {
    it('should throw when post is null (due to eventStart access before null check)', async () => {
      mockFetch.mockResolvedValueOnce(null);

      await expect(
        PostPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow();
    });

    it('should throw when post is undefined (due to eventStart access before null check)', async () => {
      mockFetch.mockResolvedValueOnce(undefined);

      await expect(
        PostPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow();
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
      expect(renderedHtml).toContain('md:items-center');
      expect(renderedHtml).toContain('md:justify-center');
    });

    it('should use registration button styling', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('bg-blue-600');
      expect(renderedHtml).toContain('hover:bg-blue-700');
      expect(renderedHtml).toContain('rounded-lg');
    });

    it('should use typography classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('text-5xl');
      expect(renderedHtml).toContain('font-bold');
      expect(renderedHtml).toContain('text-lg');
    });

    it('should use image styling classes', async () => {
      const mockPost = createMockPost();
      mockFetch.mockResolvedValueOnce(mockPost);

      const element = await PostPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('w-full');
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

      // Norwegian locale produces month name "desember" and weekday "torsdag"
      expect(renderedHtml).toContain('desember');
      expect(renderedHtml).toContain('torsdag');
    });
  });
});
