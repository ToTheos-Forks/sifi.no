import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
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

// Mock @sanity/image-url
const mockUrlFor = jest.fn(() => ({
  width: jest.fn().mockReturnThis(),
  height: jest.fn().mockReturnThis(),
  url: jest.fn().mockReturnValue('https://mock-image-url.com/image.jpg'),
}));

jest.mock('@sanity/image-url', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    image: jest.fn(() => mockUrlFor()),
  })),
}));

// Mock sanity client
const mockFetch = jest.fn();
jest.mock('@/sanity/client', () => ({
  client: {
    fetch: (...args: unknown[]) => mockFetch(...args),
    config: jest.fn().mockReturnValue({
      projectId: 'test-project',
      dataset: 'production',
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
    CarouselPrevious: ({
      className,
    }: {
      className?: string;
    }) =>
      React.createElement('button', {
        'aria-label': 'Previous',
        className,
      }),
    CarouselNext: ({
      className,
    }: {
      className?: string;
    }) =>
      React.createElement('button', {
        'aria-label': 'Next',
        className,
      }),
  }),
  { virtual: true }
);

// Import after mocking
import MerchDetailPage from './page';

describe('MerchDetailPage ([slug])', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const createMockMerch = (overrides = {}) => ({
    _id: 'merch-1',
    _type: 'merch',
    title: 'SIFI Genser',
    slug: { _type: 'slug', current: 'sifi-genser' },
    description: 'En fin genser med SIFI-logo',
    stock: 10,
    images: [
      { _ref: 'image-1', _type: 'image' },
      { _ref: 'image-2', _type: 'image' },
    ],
    ...overrides,
  });

  describe('successful merch rendering', () => {
    it('should render a merch item with all required fields', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'sifi-genser' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the merch title', async () => {
      const mockMerch = createMockMerch({ title: 'SIFI Kopp' });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'sifi-kopp' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('SIFI Kopp');
    });

    it('should render the description when available', async () => {
      const mockMerch = createMockMerch({
        description: 'Dette er en testbeskrivelse',
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Dette er en testbeskrivelse');
    });

    it('should not render description when it is missing', async () => {
      const mockMerch = createMockMerch({ description: null });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      // The description paragraph should not be rendered
      expect(renderedHtml).not.toContain('null');
    });

    it('should render stock information', async () => {
      const mockMerch = createMockMerch({ stock: 25 });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toMatch(/På lager:.*25/);
    });

    it('should render "Ukjent" when stock is null', async () => {
      const mockMerch = createMockMerch({ stock: null });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toMatch(/På lager:.*Ukjent/);
    });

    it('should render "Ukjent" when stock is undefined', async () => {
      const mockMerch = createMockMerch({ stock: undefined });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toMatch(/På lager:.*Ukjent/);
    });

    it('should render zero stock correctly', async () => {
      const mockMerch = createMockMerch({ stock: 0 });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toMatch(/På lager:.*0/);
    });
  });

  describe('mailto link', () => {
    it('should render mailto link with correct subject', async () => {
      const mockMerch = createMockMerch({ title: 'SIFI Genser' });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain(
        'href="mailto:styret@sifi.no?subject=Bestilling%20av%20SIFI%20Genser"'
      );
    });

    it('should render "Kontakt for bestilling" text', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('Kontakt for bestilling');
    });

    it('should render mailto link with blue styling classes', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('text-blue-500');
      expect(renderedHtml).toContain('underline');
      expect(renderedHtml).toContain('font-semibold');
    });

    it('should URL-encode special characters in title for mailto subject', async () => {
      const mockMerch = createMockMerch({ title: 'SIFI T-skjorte & Hettegenser' });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain(
        'href="mailto:styret@sifi.no?subject=Bestilling%20av%20SIFI%20T-skjorte%20%26%20Hettegenser"'
      );
    });
  });

  describe('image carousel', () => {
    it('should render carousel with multiple images', async () => {
      const mockMerch = createMockMerch({
        images: [
          { _ref: 'img1', _type: 'image' },
          { _ref: 'img2', _type: 'image' },
          { _ref: 'img3', _type: 'image' },
        ],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('data-carousel');
      expect(renderedHtml).toContain('carousel-item');
      expect(renderedHtml).toContain('https://mock-image-url.com/image.jpg');
    });

    it('should render carousel with single image', async () => {
      const mockMerch = createMockMerch({
        images: [{ _ref: 'single-img', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('data-carousel');
      expect(renderedHtml).toContain('carousel-item');
    });

    it('should render without carousel items when images is empty array', async () => {
      const mockMerch = createMockMerch({ images: [] });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('https://mock-image-url.com/image.jpg');
    });

    it('should render without carousel items when images is undefined', async () => {
      const mockMerch = createMockMerch({ images: undefined });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).not.toContain('https://mock-image-url.com/image.jpg');
    });

    it('should render images with correct alt text', async () => {
      const mockMerch = createMockMerch({
        title: 'SIFI Genser',
        images: [{ _ref: 'img1', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('alt="SIFI Genser"');
    });

    it('should render images with correct dimensions', async () => {
      const mockMerch = createMockMerch({
        images: [{ _ref: 'img1', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('width="550"');
      expect(renderedHtml).toContain('height="310"');
    });

    it('should render images with rounded styling class', async () => {
      const mockMerch = createMockMerch({
        images: [{ _ref: 'img1', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('rounded-xl');
    });
  });

  describe('navigation and layout', () => {
    it('should render back link to /merch', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('href="/merch"');
      expect(renderedHtml).toContain('Tilbake til merch');
    });

    it('should render with dark mode support classes', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('dark:bg-gray-900');
    });

    it('should use max-w-[550px] container for content', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('max-w-[550px]');
    });

    it('should render with responsive layout classes', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:flex-row');
      expect(renderedHtml).toContain('md:items-start');
      expect(renderedHtml).toContain('md:justify-center');
    });
  });

  describe('notFound behavior', () => {
    it('should call notFound when merch is null', async () => {
      mockFetch.mockResolvedValueOnce(null);

      await expect(
        MerchDetailPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow('notFound');

      expect(mockNotFound).toHaveBeenCalledTimes(1);
    });

    it('should call notFound when merch is undefined', async () => {
      mockFetch.mockResolvedValueOnce(undefined);

      await expect(
        MerchDetailPage({ params: Promise.resolve({ slug: 'nonexistent' }) })
      ).rejects.toThrow('notFound');

      expect(mockNotFound).toHaveBeenCalledTimes(1);
    });
  });

  describe('sanity client fetch', () => {
    it('should call client.fetch with correct query and params', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      await MerchDetailPage({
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
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      await MerchDetailPage({
        params: Promise.resolve({ slug: 'unique-slug-value' }),
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        { slug: 'unique-slug-value' },
        expect.any(Object)
      );
    });

    it('should pass revalidate options to fetch', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });

      const options = mockFetch.mock.calls[0][2];
      expect(options).toHaveProperty('next');
      expect(options.next).toHaveProperty('revalidate', 30);
    });
  });

  describe('styling classes', () => {
    it('should use typography classes for title', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('text-4xl');
      expect(renderedHtml).toContain('font-bold');
      expect(renderedHtml).toContain('text-pretty');
      expect(renderedHtml).toContain('break-words');
    });

    it('should use stock font styling', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('font-medium');
    });

    it('should use carousel positioning classes', async () => {
      const mockMerch = createMockMerch({
        images: [{ _ref: 'img1', _type: 'image' }],
      });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('left-2');
      expect(renderedHtml).toContain('right-2');
    });

    it('should use main container styling classes', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('min-h-screen');
      expect(renderedHtml).toContain('p-4');
      expect(renderedHtml).toContain('pt-8');
      expect(renderedHtml).toContain('md:pt-10');
    });

    it('should use flex column layout for content', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('flex-col');
    });

    it('should use responsive padding for content area', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:pr-8');
    });
  });

  describe('title heading', () => {
    it('should render title as h1 element', async () => {
      const mockMerch = createMockMerch({ title: 'Test Product' });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('<h1');
      expect(renderedHtml).toContain('Test Product');
      expect(renderedHtml).toContain('</h1>');
    });

    it('should render title with margin bottom on medium screens', async () => {
      const mockMerch = createMockMerch();
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('md:mb-1');
    });
  });

  describe('description paragraph', () => {
    it('should render description with margin bottom', async () => {
      const mockMerch = createMockMerch({ description: 'A nice description' });
      mockFetch.mockResolvedValueOnce(mockMerch);

      const element = await MerchDetailPage({
        params: Promise.resolve({ slug: 'test' }),
      });
      const renderedHtml = renderToString(element);

      expect(renderedHtml).toContain('A nice description');
      expect(renderedHtml).toContain('mb-2');
    });
  });
});
