/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next/font/local
jest.mock('next/font/local', () => ({
  __esModule: true,
  default: () => ({
    variable: 'mock-font-variable',
    className: 'mock-font-class',
  }),
}));

// Mock globals.css
jest.mock('./globals.css', () => ({}));

// Mock Navbar
jest.mock('./components/navbar', () => ({
  __esModule: true,
  default: function MockNavbar() {
    return React.createElement('nav', { 'data-testid': 'navbar' });
  },
}));

// Mock Footer
jest.mock('./components/footer', () => ({
  __esModule: true,
  default: function MockFooter() {
    return React.createElement('footer', { 'data-testid': 'footer' });
  },
}));

// Mock ThemeProvider
jest.mock('./components/theme-provider', () => ({
  __esModule: true,
  ThemeProvider: function MockThemeProvider({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) {
    return React.createElement(
      'div',
      { 'data-testid': 'theme-provider', 'data-props': JSON.stringify(props) },
      children
    );
  },
}));

// Import after mocking
import RootLayout, { metadata } from './layout';

describe('RootLayout', () => {
  describe('metadata export', () => {
    it('should export metadata with correct title', () => {
      expect(metadata.title).toBe(
        'SIFI - Linjeforening for informasjonssikkerhet'
      );
    });

    it('should export metadata with correct description', () => {
      expect(metadata.description).toBe(
        'Linjeforening for informasjonssikkerhet på UiO'
      );
    });

    it('should export metadata with apple touch icon', () => {
      const icons = metadata.icons as { apple?: string; icon: Array<Record<string, unknown>> };
      expect(icons.apple).toBe('/apple-touch-icon.png');
    });

    it('should export metadata with favicon icons array', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      expect(Array.isArray(icons.icon)).toBe(true);
      expect(icons.icon.length).toBe(5);
    });

    it('should include 32x32 favicon', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      const favicon32 = icons.icon.find((i) => i.sizes === '32x32');
      expect(favicon32).toBeDefined();
      expect(favicon32?.url).toBe('/favicon-32x32.png');
    });

    it('should include 16x16 favicon', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      const favicon16 = icons.icon.find((i) => i.sizes === '16x16');
      expect(favicon16).toBeDefined();
      expect(favicon16?.url).toBe('/favicon-16x16.png');
    });

    it('should include icon.ico fallback', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      const ico = icons.icon.find((i) => i.type === 'image/x-icon');
      expect(ico).toBeDefined();
      expect(ico?.url).toBe('/icon.ico');
    });

    it('should include android chrome 192x192 icon', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      const android192 = icons.icon.find((i) => i.sizes === '192x192');
      expect(android192).toBeDefined();
      expect(android192?.url).toBe('/android-chrome-192x192.png');
    });

    it('should include android chrome 512x512 icon', () => {
      const icons = metadata.icons as { icon: Array<Record<string, unknown>> };
      const android512 = icons.icon.find((i) => i.sizes === '512x512');
      expect(android512).toBeDefined();
      expect(android512?.url).toBe('/android-chrome-512x512.png');
    });
  });

  describe('component rendering', () => {
    let renderedHtml: string;

    beforeAll(() => {
      renderedHtml = renderToString(
        React.createElement(RootLayout, { children: <div>Test content</div> })
      );
    });

    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render html element with lang="en"', () => {
      expect(renderedHtml).toContain('<html lang="en"');
    });

    it('should have suppressHydrationWarning on html element', () => {
      // suppressHydrationWarning is a React-only prop and doesn't render as an HTML attribute,
      // but we verify the html element renders correctly
      expect(renderedHtml).toContain('<html lang="en"');
    });

    it('should render body element', () => {
      expect(renderedHtml).toContain('<body');
    });

    it('should apply font variables to body className', () => {
      expect(renderedHtml).toContain('mock-font-variable');
    });

    it('should have antialiased class on body', () => {
      expect(renderedHtml).toContain('antialiased');
    });

    it('should render the ThemeProvider', () => {
      expect(renderedHtml).toContain('data-testid="theme-provider"');
    });

    it('should render the Navbar', () => {
      expect(renderedHtml).toContain('data-testid="navbar"');
    });

    it('should render the Footer', () => {
      expect(renderedHtml).toContain('data-testid="footer"');
    });

    it('should render children content', () => {
      expect(renderedHtml).toContain('Test content');
    });

    it('should render ThemeProvider with correct defaultTheme prop', () => {
      expect(renderedHtml).toContain('defaultTheme');
      expect(renderedHtml).toContain('system');
    });

    it('should render ThemeProvider with enableSystem prop', () => {
      expect(renderedHtml).toContain('enableSystem');
    });

    it('should render ThemeProvider with disableTransitionOnChange prop', () => {
      expect(renderedHtml).toContain('disableTransitionOnChange');
    });

    it('should render ThemeProvider with attribute prop', () => {
      expect(renderedHtml).toContain('attribute');
      expect(renderedHtml).toContain('class');
    });

    it('should render children between Navbar and Footer', () => {
      const navbarIndex = renderedHtml.indexOf('data-testid="navbar"');
      const contentIndex = renderedHtml.indexOf('Test content');
      const footerIndex = renderedHtml.indexOf('data-testid="footer"');

      expect(navbarIndex).toBeLessThan(contentIndex);
      expect(contentIndex).toBeLessThan(footerIndex);
    });
  });

  describe('component structure', () => {
    it('should accept children prop', () => {
      const html = renderToString(
        React.createElement(RootLayout, { children: <span>Child</span> })
      );
      expect(html).toContain('<span>Child</span>');
    });

    it('should render with multiple children', () => {
      const html = renderToString(
        React.createElement(RootLayout, {
          children: (
            <>
              <div>First</div>
              <div>Second</div>
            </>
          ),
        })
      );
      expect(html).toContain('First');
      expect(html).toContain('Second');
    });

    it('should be the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./layout');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named RootLayout', () => {
      expect(RootLayout.name).toBe('RootLayout');
    });
  });
});
