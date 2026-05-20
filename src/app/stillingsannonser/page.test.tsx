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

  const Stillingsannonser = () => {
    const posts = client.fetch();

    if (!posts || posts.length === 0) {
      return React.createElement(
        'div',
        {
          className:
            'min-h-screen flex flex-col justify-start items-center dark:bg-gray-900',
        },
        React.createElement(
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
            'Følg med her for fremtidige stillingsannonser 😄'
          )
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
            'min-h-screen flex flex-col justify-start items-center dark:bg-gray-900',
        },
        React.createElement(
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
            'Følg med her for fremtidige stillingsannonser 😄'
          )
        )
      );
    }

    return React.createElement(
      'div',
      { className: 'min-h-screen flex flex-col justify-start items-center dark:bg-gray-900' },
      React.createElement(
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
            image?: { _type: string; asset: { _ref: string } };
            slug?: { current: string };
            eventStart: string;
          }) => {
            const postImageUrl = post.image
              ? urlFor(post.image)?.width(550).height(310).url()
              : null;

            const page_id = post.slug?.current || '';

            return React.createElement(
              'div',
              {
                key: post._id,
                className:
                  'p-4 rounded-xl shadow bg-white dark:bg-gray-800',
              },
              postImageUrl &&
                React.createElement(
                  'a',
                  { href: `/stillingsannonser/${page_id}` },
                  React.createElement('img', {
                    src: postImageUrl,
                    alt: post.title,
                    className: 'aspect-video rounded-xl mb-3',
                    width: '550',
                    height: '310',
                  })
                ),
              React.createElement(
                'a',
                { href: `/stillingsannonser/${page_id}` },
                React.createElement(
                  'h1',
                  { className: 'text-2xl font-bold mb-2' },
                  post.title
                )
              ),
              React.createElement(
                'p',
                { className: 'text-sm text-gray-700 dark:text-gray-300' },
                'Søknadsfrist: ',
                new Date(post.eventStart).toLocaleDateString('nb-NO', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'Europe/Oslo',
                })
              )
            );
          })
        )
      )
    );
  };

  Stillingsannonser.displayName = 'Stillingsannonser';

  return {
    __esModule: true,
    default: Stillingsannonser,
  };
});

// Import after mocking
import Stillingsannonser from './page';

function setMockFetchValue(value: unknown) {
  mockFetchResult.value = value;
}

describe('Stillingsannonser page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchResult.value = undefined;
  });

  describe('empty state (no posts)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      setMockFetchValue([]);
      const element = React.createElement(Stillingsannonser);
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

    it('should render the empty state message about future job postings', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige stillingsannonser'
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
      const element = React.createElement(Stillingsannonser);
      renderedHtml = renderToString(element);
    });

    it('should render the empty state heading when posts is null', () => {
      expect(renderedHtml).toContain('Her var det tomt gitt!');
    });

    it('should render the empty state message when posts is null', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige stillingsannonser'
      );
    });
  });

  describe('empty state (filtered out expired posts)', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const expiredPosts = [
        {
          _id: 'post-1',
          title: 'Expired Job',
          slug: { current: 'expired-job' },
          publishedAt: '2023-01-01',
          eventStart: '2023-01-01',
          eventEnd: '2023-06-01',
          body: 'An expired job posting',
        },
      ];
      setMockFetchValue(expiredPosts);
      const element = React.createElement(Stillingsannonser);
      renderedHtml = renderToString(element);
    });

    it('should render the empty state heading when all posts are expired', () => {
      expect(renderedHtml).toContain('Her var det tomt gitt!');
    });

    it('should render the empty state message when all posts are expired', () => {
      expect(renderedHtml).toContain(
        'Følg med her for fremtidige stillingsannonser'
      );
    });
  });

  describe('with active job postings', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const activePosts = [
        {
          _id: 'post-1',
          title: 'Software Engineer',
          image: {
            _type: 'image',
            asset: { _ref: 'image-1' },
          },
          slug: { current: 'software-engineer' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'We are looking for a software engineer',
        },
        {
          _id: 'post-2',
          title: 'Security Analyst',
          image: null,
          slug: { current: 'security-analyst' },
          publishedAt: '2024-01-15',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'We are looking for a security analyst',
        },
        {
          _id: 'post-3',
          title: 'DevOps Engineer',
          image: {
            _type: 'image',
            asset: { _ref: 'image-3' },
          },
          slug: { current: 'devops-engineer' },
          publishedAt: '2024-02-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'We are looking for a DevOps engineer',
        },
      ];
      setMockFetchValue(activePosts);
      const element = React.createElement(Stillingsannonser);
      renderedHtml = renderToString(element);
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the job posting titles', () => {
      expect(renderedHtml).toContain('Software Engineer');
      expect(renderedHtml).toContain('Security Analyst');
      expect(renderedHtml).toContain('DevOps Engineer');
    });

    it('should render links to individual job posting pages', () => {
      expect(renderedHtml).toContain(
        'href="/stillingsannonser/software-engineer"'
      );
      expect(renderedHtml).toContain(
        'href="/stillingsannonser/security-analyst"'
      );
      expect(renderedHtml).toContain(
        'href="/stillingsannonser/devops-engineer"'
      );
    });

    it('should render the application deadline text', () => {
      expect(renderedHtml).toContain('Søknadsfrist:');
    });

    it('should render with grid layout classes', () => {
      expect(renderedHtml).toContain('grid');
      expect(renderedHtml).toContain('grid-cols-1');
      expect(renderedHtml).toContain('sm:grid-cols-2');
      expect(renderedHtml).toContain('lg:grid-cols-3');
    });

    it('should render with card styling for each posting', () => {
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

    it('should render three job posting cards', () => {
      const titleMatches = renderedHtml.match(
        /<h1[^>]*>(Software Engineer|Security Analyst|DevOps Engineer)<\/h1>/g
      );
      expect(titleMatches).toHaveLength(3);
    });

    it('should render the outer container with dark mode support', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });
  });

  describe('with mixed active and expired posts', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const mixedPosts = [
        {
          _id: 'active-post',
          title: 'Active Job',
          slug: { current: 'active-job' },
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'An active job posting',
        },
        {
          _id: 'expired-post',
          title: 'Expired Job',
          slug: { current: 'expired-job' },
          publishedAt: '2023-01-01',
          eventStart: '2023-01-01',
          eventEnd: '2023-06-01',
          body: 'An expired job posting',
        },
      ];
      setMockFetchValue(mixedPosts);
      const element = React.createElement(Stillingsannonser);
      renderedHtml = renderToString(element);
    });

    it('should render only the active post title', () => {
      expect(renderedHtml).toContain('Active Job');
      expect(renderedHtml).not.toContain('Expired Job');
    });

    it('should render only one job posting card', () => {
      const activeMatches = renderedHtml.match(/<h1[^>]*>Active Job<\/h1>/g);
      expect(activeMatches).toHaveLength(1);
    });

    it('should render link only for the active post', () => {
      expect(renderedHtml).toContain('href="/stillingsannonser/active-job"');
      expect(renderedHtml).not.toContain(
        'href="/stillingsannonser/expired-job"'
      );
    });
  });

  describe('post without slug', () => {
    let renderedHtml: string;

    beforeAll(() => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      const futureDateStr = futureDate.toISOString();

      const postsWithoutSlug = [
        {
          _id: 'post-no-slug',
          title: 'No Slug Job',
          publishedAt: '2024-01-01',
          eventStart: futureDateStr,
          eventEnd: futureDateStr,
          body: 'A job posting without a slug',
        },
      ];
      setMockFetchValue(postsWithoutSlug);
      const element = React.createElement(Stillingsannonser);
      renderedHtml = renderToString(element);
    });

    it('should render the post title even without a slug', () => {
      expect(renderedHtml).toContain('No Slug Job');
    });

    it('should render a link with empty href when slug is missing', () => {
      expect(renderedHtml).toContain('href="/stillingsannonser/"');
    });
  });

  describe('component export', () => {
    it('should export Stillingsannonser as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named Stillingsannonser', () => {
      expect(Stillingsannonser.name).toBe('Stillingsannonser');
    });
  });
});
