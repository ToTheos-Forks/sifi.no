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

// Mock next-themes
jest.mock('next-themes', () => ({
  useTheme: () => ({
    resolvedTheme: 'light',
    theme: 'light',
    setTheme: jest.fn(),
  }),
}));

// Mock React hooks to force mounted=true so the component renders its content
const mockUseState = jest.fn();
const mockUseEffect = jest.fn();

jest.mock('react', () => {
  const actualReact = jest.requireActual('react');
  return {
    ...actualReact,
    useState: (initial: unknown) => {
      // For the mounted state, return [true, mockFn] so component renders
      if (initial === false) {
        return [true, jest.fn()];
      }
      return actualReact.useState(initial);
    },
    useEffect: (callback: () => void) => {
      // Run the effect immediately to set mounted
      callback();
    },
  };
});

// Import after mocking
import Home from './page';

describe('Home page', () => {
  let renderedHtml: string;

  beforeAll(() => {
    renderedHtml = renderToString(React.createElement(Home));
  });

  describe('basic structure', () => {
    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render with dark mode support classes', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
    });
  });

  describe('hero section', () => {
    it('should render the main heading "Velkommen til SIFI"', () => {
      expect(renderedHtml).toContain('Velkommen til SIFI');
    });

    it('should render the hero description', () => {
      expect(renderedHtml).toContain(
        'Linjeforeningen for informasjonssikkerhet på ifi!'
      );
    });

    it('should have a link to the about page', () => {
      expect(renderedHtml).toContain('href="/about"');
      expect(renderedHtml).toContain('Les mer om oss');
    });

    it('should have hero styling classes', () => {
      expect(renderedHtml).toContain('bg-gradient-to-r');
      expect(renderedHtml).toContain('from-sifiblue');
      expect(renderedHtml).toContain('to-blue-600');
    });

    it('should have responsive text sizes', () => {
      expect(renderedHtml).toContain('text-4xl');
      expect(renderedHtml).toContain('md:text-6xl');
    });
  });

  describe('quick links section', () => {
    it('should render the Arrangementer link', () => {
      expect(renderedHtml).toContain('href="/arrangementer"');
      expect(renderedHtml).toContain('🎉 Arrangementer');
      expect(renderedHtml).toContain(
        'Se våre kommende arrangementer, både faglige og sosiale.'
      );
    });

    it('should render the Stillingsannonser link', () => {
      expect(renderedHtml).toContain('href="/stillingsannonser"');
      expect(renderedHtml).toContain('💼 Stillingsannonser');
      expect(renderedHtml).toContain(
        'Finn spennende stillinger fra vår samarbeidspartnere.'
      );
    });

    it('should render the Merch link', () => {
      expect(renderedHtml).toContain('href="/merch"');
      expect(renderedHtml).toContain('🛍️ Merch');
      expect(renderedHtml).toContain('Sjekk ut vår genser, kopp og mer!');
    });

    it('should use responsive grid layout', () => {
      expect(renderedHtml).toContain('grid-cols-1');
      expect(renderedHtml).toContain('sm:grid-cols-3');
    });

    it('should use card styling for quick links', () => {
      expect(renderedHtml).toContain('bg-slate-100');
      expect(renderedHtml).toContain('dark:bg-gray-800');
      expect(renderedHtml).toContain('rounded-xl');
      expect(renderedHtml).toContain('shadow');
    });
  });

  describe('partner section', () => {
    it('should render the partner heading', () => {
      expect(renderedHtml).toContain('Vår samarbeidspartner:');
    });

    it('should render the mnemonic logo image with light theme src', () => {
      expect(renderedHtml).toContain('src="/images/mnemonic-logo.png"');
      expect(renderedHtml).toContain('alt="mnemonic logo"');
    });

    it('should render the partner description', () => {
      expect(renderedHtml).toContain(
        'Vår samarbeidspartner er en av Europas ledende innenfor cybersikkerhetstjenester'
      );
    });

    it('should have a link to mnemonic.io', () => {
      expect(renderedHtml).toContain('href="https://www.mnemonic.io/"');
      expect(renderedHtml).toContain('Les mer om dem');
    });

    it('should have correct image dimensions', () => {
      expect(renderedHtml).toContain('height="200"');
      expect(renderedHtml).toContain('width="200"');
    });
  });

  describe('component export', () => {
    it('should export Home as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named Home', () => {
      expect(Home.name).toBe('Home');
    });
  });
});
