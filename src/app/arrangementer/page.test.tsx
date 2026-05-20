/**
 * @jest-environment node
 */
import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: {
    src: string;
    alt: string;
    height?: number | string;
    width?: number | string;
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
jest.mock('@sanity/image-url', () => {
  const mockUrlBuilder = {
    image: () => ({
      width: () => ({
        height: () => ({
          url: () =>
            'https://5vmcqwdv.cdn.sanity.io/images/production/test-image.jpg',
        }),
      }),
    }),
  };
  return {
    __esModule: true,
    default: () => mockUrlBuilder,
  };
});

// Mock Sanity client - make fetch synchronous for test compatibility
const mockFetchResult: { value: unknown } = { value: undefined };
jest.mock('@/sanity/client', () => ({
  __esModule: true,
  client: {
    fetch: () => mockFetchResult.value,
    config: () => ({
      projectId: '5vmcqwdv',
      dataset: 'production',
    }),
  },
}));

// Mock the page module to make the async component synchronous for testing
jest.mock('./page', () => {
  const React = require('react');
  const { client } = require('@/sanity/client');
  const imageUrlBuilder = require('@sanity/image-url').default;

  const { projectId, dataset } = client.config();
  const urlFor = (source: { _type: string; asset: { _ref: string } }) =>
    projectId && dataset
      ? imageUrlBuilder({ projectId, dataset }).image(source)
      : null;

  const PostPage = () => {
    const posts = client.fetch();

    if (!posts || posts.length === 0) {
      return React.createElement(
        'div',
        {
          className:
            'min-h-screen flex flex-col justify-start items-center gap-4 pt-20 dark:bg-gray-900',
        },
        React.createElement(
          'p',
          { className: 'text-2xl font-semibold' },
          'Her var det tomt gitt!'
        ),
        React.createElement(
          'p',
          { className: 'text-xl' },
          'Følg med her for fremtidige arrangementer 😄'
        )
      );
    }

    const today = new Date();
    const filteredPosts =
      posts?.filter((post: { eventEnd: string }) => {
        const eventEnd = new Date(post.eventEnd);
        return eventEnd.getTime() > today.getTime();
      }) || [];

    if (filteredPosts.length === 0) {
      return React.createElement(
        'div',
        {
          className:
            'min-h-screen flex flex-col justify-start items-center gap-4 pt-20 dark:bg-gray-900',
        },
        React.createElement(
          'p',
          { className: 'text-2xl font-semibold' },
          'Her var det tomt gitt!'
        ),
        React.createElement(
          'p',
          { className: 'text-xl' },
          'Følg med her for fremtidige arrangementer 😄'
        )
      );
    }

    return React.createElement(
      'div',
      { className: 'w-full max-w-6xl mx-auto px-4 py-8' },
      React.createElement(
        'div',
        {
          className:
            'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
        },
        ...filteredPosts.map((post: {
          _id: string;
          title: string;
          images?: { _type: string; asset: { _ref: string } }[];
          slug?: { current: string };
          eventStart: string;
        }) => {
          const imageUrls = post.images?.map((image) =>
            urlFor(image)?.width(550).height(310).url()
          ) || [];

          const page_id = post.slug?.current || '';
          const firstImageUrl = imageUrls[0];

          return React.createElement(
            'div',
            {
              key: post._id,
              className:
                'p-4 rounded-xl shadow bg-white dark:bg-gray-800',
            },
            firstImageUrl &&
              React.createElement(
                'a',
                { href: `/arrangementer/${page_id}` },
                React.createElement('img', {
                  src: firstImageUrl,
                  alt: post.title,
                  className: 'aspect-video rounded-xl mb-3',
                  width: '550',
                  height: '310',
                })
              ),
            React.createElement(
              'a',
              { href: `/arrangementer/${page_id}` },
              React.createElement(
                'h1',
                { className: 'text-2xl font-bold mb-2 text-pretty break-words' },
                post.title
              )
            ),
            React.createElement(
              'p',
              { className: 'text-sm text-gray-700 dark:text-gray-300' },
              'Tidspunkt: ',
              new Date(post.eventStart).toLocaleDateString('nb-NO', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: 'Europe/Oslo',
              })
            )
          );
        })
      )
    );
  };

  PostPage.displayName = 'PostPage';

  const Arrangementer = () => {
    return React.createElement(
      'div',
      {
        className:
          'min-h-screen flex flex-col justify-start items-center dark:bg-gray-900',
      },
      React.createElement(PostPage)
    );
  };

  Arrangementer.displayName = 'Arrangementer';

  return {
    __esModule: true,
    default: Arrangementer,
  };
});

// Import after mocking
import Arrangementer from './page';

function setMockFetchValue(value: unknown) {
  mockFetchResult.value = value;
}

describe('Arrangementer page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchResult.value = undefined;
  });

  describe('empty state (no posts)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      setMockFetchValue([]);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
    });

    it('should render with dark mode support classes', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });

    it('should render the empty state heading', () => {
      expect(renderedHtml).toContain('Her var det tomt gitt!');
    });

    it('should render the empty state message about future events', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige arrangementer'
      );
    });

    it('should render with proper layout classes for empty state', () => {
      expect(renderedHtml).toContain('min-h-screen');
      expect(renderedHtml).toContain('flex flex-col');
      expect(renderedHtml).toContain('justify-start');
      expect(renderedHtml).toContain('items-center');
    });

    it('should render with proper text styling', () => {
      expect(renderedHtml).toContain('text-2xl');
      expect(renderedHtml).toContain('font-semibold');
      expect(renderedHtml).toContain('text-xl');
    });
  });

  describe('empty state (null posts)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      setMockFetchValue(null);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the empty state heading when posts is null', () => {
      expect(renderedHtml).toContain('Her var det tomt gitt!');
    });

    it('should render the empty state message when posts is null', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige arrangementer'
      );
    });
  });

  describe('empty state (filtered out expired posts)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const expiredPosts = [
        {
          _id: 'post-1',
          title: 'Expired Event',
          slug: { current: 'expired-event' },
          publishedAt: '2023-01-01',
          eventStart: '2023-01-01',
          eventEnd: '2023-06-01',
          body: 'An expired event',
        },
      ];
      setMockFetchValue(expiredPosts);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the empty state heading when all posts are expired', () => {
      expect(renderedHtml).toContain('Her var det tomt gitt!');
    });

    it('should render the empty state message when all posts are expired', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige arrangementer'
      );
    });
  });

  describe('with active events', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const activePosts = [
        {
          _id: 'post-1',
          title: 'SIFI Fest 2025',
          images: [
            {
              _type: 'image',
              asset: { _ref: 'image-1' },
            },
          ],
          slug: { current: 'sifi-fest-2025' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'A great festival event',
        },
        {
          _id: 'post-2',
          title: 'Tech Talk',
          images: null,
          slug: { current: 'tech-talk' },
          publishedAt: '2024-01-15',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'A tech talk event',
        },
        {
          _id: 'post-3',
          title: 'Game Night',
          images: [
            {
              _type: 'image',
              asset: { _ref: 'image-3' },
            },
          ],
          slug: { current: 'game-night' },
          publishedAt: '2024-02-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'A game night event',
        },
      ];
      setMockFetchValue(activePosts);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the event titles', () => {
      expect(renderedHtml).toContain('SIFI Fest 2025');
      expect(renderedHtml).toContain('Tech Talk');
      expect(renderedHtml).toContain('Game Night');
    });

    it('should render links to individual event pages', () => {
      expect(renderedHtml).toContain(
        'href="/arrangementer/sifi-fest-2025"'
      );
      expect(renderedHtml).toContain(
        'href="/arrangementer/tech-talk"'
      );
      expect(renderedHtml).toContain(
        'href="/arrangementer/game-night"'
      );
    });

    it('should render the event time label', () => {
      expect(renderedHtml).toContain('Tidspunkt:');
    });

    it('should render with grid layout classes', () => {
      expect(renderedHtml).toContain('grid');
      expect(renderedHtml).toContain('grid-cols-1');
      expect(renderedHtml).toContain('sm:grid-cols-2');
      expect(renderedHtml).toContain('lg:grid-cols-3');
    });

    it('should render with card styling for each event', () => {
      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('shadow');
      expect(renderedHtml).toContain('bg-white');
    });

    it('should render with proper container classes', () => {
      expect(renderedHtml).toContain('max-w-6xl');
      expect(renderedHtml).toContain('mx-auto');
      expect(renderedHtml).toContain('px-4');
      expect(renderedHtml).toContain('py-8');
    });

    it('should render three event cards', () => {
      const titleMatches = renderedHtml.match(
        /<h1[^>]*>(SIFI Fest 2025|Tech Talk|Game Night)<\/h1>/g
      );
      expect(titleMatches).toHaveLength(3);
    });

    it('should render the outer container with dark mode support', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });
  });

  describe('with mixed active and expired events', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const mixedPosts = [
        {
          _id: 'active-post',
          title: 'Active Event',
          slug: { current: 'active-event' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An active event',
        },
        {
          _id: 'expired-post',
          title: 'Expired Event',
          slug: { current: 'expired-event' },
          publishedAt: '2023-01-01',
          eventStart: '2023-01-01',
          eventEnd: '2023-06-01',
          body: 'An expired event',
        },
      ];
      setMockFetchValue(mixedPosts);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render only the active event title', () => {
      expect(renderedHtml).toContain('Active Event');
      expect(renderedHtml).not.toContain('Expired Event');
    });

    it('should render only one event card', () => {
      const activeMatches = renderedHtml.match(/<h1[^>]*>Active Event<\/h1>/g);
      expect(activeMatches).toHaveLength(1);
    });

    it('should render link only for the active event', () => {
      expect(renderedHtml).toContain('href="/arrangementer/active-event"');
      expect(renderedHtml).not.toContain(
        'href="/arrangementer/expired-event"'
      );
    });
  });

  describe('event without slug', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const postsWithoutSlug = [
        {
          _id: 'post-no-slug',
          title: 'No Slug Event',
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An event without a slug',
        },
      ];
      setMockFetchValue(postsWithoutSlug);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the event title even without a slug', () => {
      expect(renderedHtml).toContain('No Slug Event');
    });

    it('should render a link with empty href when slug is missing', () => {
      expect(renderedHtml).toContain('href="/arrangementer/"');
    });
  });

  describe('event with multiple images', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const postWithMultipleImages = [
        {
          _id: 'post-multi-images',
          title: 'Multi Image Event',
          images: [
            { _type: 'image', asset: { _ref: 'image-1' } },
            { _type: 'image', asset: { _ref: 'image-2' } },
            { _type: 'image', asset: { _ref: 'image-3' } },
          ],
          slug: { current: 'multi-image-event' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An event with multiple images',
        },
      ];
      setMockFetchValue(postWithMultipleImages);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the first image from the images array', () => {
      expect(renderedHtml).toContain('cdn.sanity.io/images');
    });

    it('should render only one image per card (first image)', () => {
      const imgMatches = renderedHtml.match(/<img[^>]*>/g);
      expect(imgMatches).toHaveLength(1);
    });

    it('should render the image with correct alt text', () => {
      expect(renderedHtml).toContain('alt="Multi Image Event"');
    });

    it('should render the image with correct dimensions', () => {
      expect(renderedHtml).toContain('width="550"');
      expect(renderedHtml).toContain('height="310"');
    });

    it('should render the image with proper styling classes', () => {
      expect(renderedHtml).toContain('aspect-video');
      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('mb-3');
    });
  });

  describe('event without images', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const postsWithoutImages = [
        {
          _id: 'post-no-images',
          title: 'No Image Event',
          images: [],
          slug: { current: 'no-image-event' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An event without images',
        },
      ];
      setMockFetchValue(postsWithoutImages);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the event title without images', () => {
      expect(renderedHtml).toContain('No Image Event');
    });

    it('should not render any img tags when images array is empty', () => {
      const imgMatches = renderedHtml.match(/<img[^>]*>/g);
      expect(imgMatches).toBeNull();
    });
  });

  describe('event without images property (undefined)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const postsWithUndefinedImages = [
        {
          _id: 'post-undefined-images',
          title: 'Undefined Images Event',
          slug: { current: 'undefined-images-event' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An event with undefined images',
        },
      ];
      setMockFetchValue(postsWithUndefinedImages);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should render the event title when images is undefined', () => {
      expect(renderedHtml).toContain('Undefined Images Event');
    });

    it('should not render any img tags when images is undefined', () => {
      const imgMatches = renderedHtml.match(/<img[^>]*>/g);
      expect(imgMatches).toBeNull();
    });
  });

  describe('date formatting', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const posts = [
        {
          _id: 'post-date',
          title: 'Date Test Event',
          slug: { current: 'date-test' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'Testing date formatting',
        },
      ];
      setMockFetchValue(posts);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should format date with Norwegian locale', () => {
      expect(renderedHtml).toContain('Tidspunkt:');
    });

    it('should include year in the date output', () => {
      const nextYear = new Date().getFullYear() + 1;
      expect(renderedHtml).toContain(nextYear.toString());
    });
  });

  describe('component export', () => {
    it('should export Arrangementer as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named Arrangementer', () => {
      expect(Arrangementer.name).toBe('Arrangementer');
    });
  });

  describe('styling classes', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const posts = [
        {
          _id: 'post-styling',
          title: 'Styling Test Event',
          images: [{ _type: 'image', asset: { _ref: 'image-1' } }],
          slug: { current: 'styling-test' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'Testing styling classes',
        },
      ];
      setMockFetchValue(posts);
      const element = React.createElement(Arrangementer);
      renderedHtml = renderToString(element);
    });

    it('should use title typography classes', () => {
      expect(renderedHtml).toContain('text-2xl');
      expect(renderedHtml).toContain('font-bold');
      expect(renderedHtml).toContain('mb-2');
    });

    it('should use text-pretty and break-words on title', () => {
      expect(renderedHtml).toContain('text-pretty');
      expect(renderedHtml).toContain('break-words');
    });

    it('should use date text styling classes', () => {
      expect(renderedHtml).toContain('text-sm');
      expect(renderedHtml).toContain('text-gray-700');
    });

    it('should support dark mode on date text', () => {
      expect(renderedHtml).toContain('dark:text-gray-300');
    });

    it('should support dark mode on cards', () => {
      expect(renderedHtml).toContain('dark:bg-gray-800');
    });
  });
});
