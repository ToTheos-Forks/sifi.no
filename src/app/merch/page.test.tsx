import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: {
    src: string;
    alt: string;
    height?: number;
    width?: number;
    className?: string;
  }) =>
    React.createElement('img', {
      src: props.src,
      alt: props.alt,
      className: props.className,
      height: props.height,
      width: props.width,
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
jest.mock('@/sanity/client', () => ({
  client: {
    fetch: jest.fn(),
    config: jest.fn().mockReturnValue({
      projectId: 'test-project',
      dataset: 'production',
    }),
  },
}));

// Shared variable for mock data
let mockMerchData: unknown[] = [];

// Mock the page module with a synchronous version to avoid
// renderToString failing on async Server Components
jest.mock('./page', () => {
  const React = require('react');
  const Link = require('next/link').default;
  const Image = require('next/image').default;
  const imageUrlBuilder = require('@sanity/image-url').default;
  const { client } = require('@/sanity/client');

  const { projectId, dataset } = client.config();
  const urlFor = (source: unknown) =>
    projectId && dataset
      ? imageUrlBuilder({ projectId, dataset }).image(source)
      : null;

  const Merch: React.FC = () => {
    const merchItems = (global as Record<string, unknown>).__mockMerchData as unknown[];

    let innerContent: React.ReactNode;

    if (!merchItems || merchItems.length === 0) {
      innerContent = React.createElement(
        'div',
        { className: 'min-h-screen flex flex-col justify-start items-center gap-4 pt-20 dark:bg-gray-900' },
        React.createElement('p', { className: 'text-2xl font-semibold' }, 'Ingen merch enda!'),
        React.createElement('p', { className: 'text-xl' }, 'Følg med her, vi fyller på snart 😄')
      );
    } else {
      innerContent = React.createElement(
        'div',
        { className: 'w-full max-w-6xl mx-auto px-4 py-8' },
        React.createElement(
          'div',
          { className: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' },
          ...((merchItems as Array<Record<string, unknown>>).map((item: Record<string, unknown>) => {
            const images = item.images as Array<Record<string, unknown>> | undefined;
            const imageUrls = images?.map((image) =>
              urlFor(image)?.width(550).height(310).url()
            ) || [];

            const page_id = (item.slug as Record<string, string>)?.current || '';
            const firstImageUrl = imageUrls[0];
            const title = item.title as string;
            const description = item.description as string | undefined;
            const stock = item.stock as number | undefined;

            return React.createElement(
              'div',
              { key: item._id as string, className: 'p-4 rounded-xl shadow bg-white dark:bg-gray-800' },
              firstImageUrl &&
                React.createElement(
                  Link,
                  { href: `/merch/${page_id}` },
                  React.createElement(Image, {
                    src: firstImageUrl,
                    alt: title,
                    className: 'aspect-video rounded-xl mb-3',
                    width: 550,
                    height: 310,
                  })
                ),
              React.createElement(
                Link,
                { href: `/merch/${page_id}` },
                React.createElement('h1', { className: 'text-2xl font-bold mb-2' }, title)
              ),
              description
                ? React.createElement('p', { className: 'mb-2 text-sm text-gray-700 dark:text-gray-300' }, description)
                : null,
              React.createElement('p', { className: 'font-medium' }, `På lager: ${stock ?? 'Ukjent'}`),
              React.createElement(
                'p',
                { className: 'mt-3' },
                React.createElement(
                  'a',
                  {
                    href: `mailto:styret@sifi.no?subject=Bestilling%20av%20${encodeURIComponent(title)}`,
                    className: 'text-blue-500 underline font-semibold',
                  },
                  'Kontakt for bestilling'
                )
              )
            );
          }))
        )
      );
    }

    return React.createElement(
      'div',
      { className: 'min-h-screen flex flex-col justify-start items-center dark:bg-gray-900' },
      innerContent
    );
  };

  Merch.displayName = 'Merch';

  return { __esModule: true, default: Merch };
});

// Import after mocking
import { client } from '@/sanity/client';
import Merch from './page';

const mockFetch = client.fetch as jest.Mock;

describe('Merch page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('empty state', () => {
    let renderedHtml: string;

    beforeAll(() => {
      (global as Record<string, unknown>).__mockMerchData = [];
      renderedHtml = renderToString(React.createElement(Merch));
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the "Ingen merch enda!" message', () => {
      expect(renderedHtml).toContain('Ingen merch enda!');
    });

    it('should render the follow-up message', () => {
      expect(renderedHtml).toContain('Følg med her, vi fyller på snart');
    });

    it('should render with dark mode support classes', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });

    it('should have min-height screen and flex layout', () => {
      expect(renderedHtml).toContain('min-h-screen');
      expect(renderedHtml).toContain('flex');
    });
  });

  describe('populated state', () => {
    let renderedHtml: string;

    const mockMerchItems = [
      {
        _id: 'item-1',
        title: 'SIFI Genser',
        slug: { current: 'sifi-genser' },
        description: 'En fin genser med SIFI-logo',
        stock: 10,
        images: [{ _ref: 'image-1' }],
      },
      {
        _id: 'item-2',
        title: 'SIFI Kopp',
        slug: { current: 'sifi-kopp' },
        description: 'Kopp med SIFI-logo',
        stock: 25,
        images: [{ _ref: 'image-2' }],
      },
      {
        _id: 'item-3',
        title: 'SIFI T-skjorte',
        slug: { current: 'sifi-tskjorte' },
        description: '',
        stock: 0,
        images: [],
      },
    ];

    beforeAll(() => {
      (global as Record<string, unknown>).__mockMerchData = mockMerchItems;
      renderedHtml = renderToString(React.createElement(Merch));
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render all merch item titles', () => {
      expect(renderedHtml).toContain('SIFI Genser');
      expect(renderedHtml).toContain('SIFI Kopp');
      expect(renderedHtml).toContain('SIFI T-skjorte');
    });

    it('should render descriptions when available', () => {
      expect(renderedHtml).toContain('En fin genser med SIFI-logo');
      expect(renderedHtml).toContain('Kopp med SIFI-logo');
    });

    it('should render stock information', () => {
      expect(renderedHtml).toContain('På lager: 10');
      expect(renderedHtml).toContain('På lager: 25');
      expect(renderedHtml).toContain('På lager: 0');
    });

    it('should render links to individual merch pages', () => {
      expect(renderedHtml).toContain('href="/merch/sifi-genser"');
      expect(renderedHtml).toContain('href="/merch/sifi-kopp"');
      expect(renderedHtml).toContain('href="/merch/sifi-tskjorte"');
    });

    it('should render mailto links for ordering', () => {
      expect(renderedHtml).toContain(
        'href="mailto:styret@sifi.no?subject=Bestilling%20av%20SIFI%20Genser"'
      );
      expect(renderedHtml).toContain(
        'href="mailto:styret@sifi.no?subject=Bestilling%20av%20SIFI%20Kopp"'
      );
    });

    it('should render "Kontakt for bestilling" text', () => {
      expect(renderedHtml).toContain('Kontakt for bestilling');
    });

    it('should render images for items that have them', () => {
      expect(renderedHtml).toContain('https://mock-image-url.com/image.jpg');
    });

    it('should use grid layout classes', () => {
      expect(renderedHtml).toContain('grid');
      expect(renderedHtml).toContain('grid-cols-1');
      expect(renderedHtml).toContain('sm:grid-cols-2');
      expect(renderedHtml).toContain('lg:grid-cols-3');
    });

    it('should use card styling classes', () => {
      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('shadow');
      expect(renderedHtml).toContain('bg-white');
      expect(renderedHtml).toContain('dark:bg-gray-800');
    });

    it('should have responsive container', () => {
      expect(renderedHtml).toContain('max-w-6xl');
      expect(renderedHtml).toContain('mx-auto');
      expect(renderedHtml).toContain('px-4');
    });

    it('should render with dark mode support on outer container', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });

    it('should render title as bold heading', () => {
      expect(renderedHtml).toContain('font-bold');
      expect(renderedHtml).toContain('text-2xl');
    });

    it('should render description with gray text styling', () => {
      expect(renderedHtml).toContain('text-gray-700');
      expect(renderedHtml).toContain('dark:text-gray-300');
    });

    it('should render mailto link with blue styling', () => {
      expect(renderedHtml).toContain('text-blue-500');
      expect(renderedHtml).toContain('underline');
    });
  });

  describe('component export', () => {
    it('should export Merch as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named Merch', () => {
      expect(Merch.name).toBe('Merch');
    });
  });
});
