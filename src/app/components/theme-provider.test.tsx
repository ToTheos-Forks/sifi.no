/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { ThemeProvider } from './theme-provider';

// Mock next-themes
jest.mock('next-themes', () => ({
  ThemeProvider: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <div
      data-theme-provider
      data-attribute={props.attribute}
      data-default-theme={props.defaultTheme}
      data-enable-system={String(props.enableSystem)}
      data-storage-key={props.storageKey}
    >
      {children}
    </div>
  ),
}));

describe('ThemeProvider', () => {
  describe('static rendering', () => {
    it('should render children', () => {
      const html = renderToString(
        <ThemeProvider>
          <span>Test Child</span>
        </ThemeProvider>
      );
      expect(html).toContain('Test Child');
    });

    it('should render with defaultTheme prop', () => {
      const html = renderToString(
        <ThemeProvider defaultTheme="dark">
          <div>Content</div>
        </ThemeProvider>
      );
      expect(html).toContain('data-default-theme="dark"');
    });

    it('should render with attribute prop', () => {
      const html = renderToString(
        <ThemeProvider attribute="class">
          <div>Content</div>
        </ThemeProvider>
      );
      expect(html).toContain('data-attribute="class"');
    });

    it('should render with enableSystem prop', () => {
      const html = renderToString(
        <ThemeProvider enableSystem={false}>
          <div>Content</div>
        </ThemeProvider>
      );
      expect(html).toContain('data-enable-system="false"');
    });

    it('should render with storageKey prop', () => {
      const html = renderToString(
        <ThemeProvider storageKey="my-key">
          <div>Content</div>
        </ThemeProvider>
      );
      expect(html).toContain('data-storage-key="my-key"');
    });

    it('should render with multiple props', () => {
      const html = renderToString(
        <ThemeProvider
          defaultTheme="light"
          attribute="data-theme"
          enableSystem={true}
          storageKey="custom-storage"
        >
          <p>Multi-prop test</p>
        </ThemeProvider>
      );
      expect(html).toContain('data-default-theme="light"');
      expect(html).toContain('data-attribute="data-theme"');
      expect(html).toContain('data-enable-system="true"');
      expect(html).toContain('data-storage-key="custom-storage"');
      expect(html).toContain('Multi-prop test');
    });
  });
});
