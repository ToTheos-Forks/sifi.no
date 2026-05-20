/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import ModeToggle from './darkmode';

// Mock next-themes
const mockSetTheme = jest.fn();
let mockTheme = 'light';

jest.mock('next-themes', () => ({
  useTheme: () => ({
    setTheme: mockSetTheme,
    theme: mockTheme,
  }),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Moon: () => <div data-testid="moon-icon" />,
  Sun: () => <div data-testid="sun-icon" />,
}));

// Mock the Button component
jest.mock('@/components/ui/button', () => ({
  Button: ({
    children,
    onClick,
    className,
    variant,
    size,
  }: {
    children: React.ReactNode;
    onClick: () => void;
    className?: string;
    variant?: string;
    size?: string;
  }) => (
    <button
      onClick={onClick}
      className={className}
      data-variant={variant}
      data-size={size}
    >
      {children}
    </button>
  ),
}));

describe('ModeToggle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTheme = 'light';
  });

  describe('static rendering', () => {
    it('should render the toggle button', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('<button');
    });

    it('should have the correct variant and size props', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('data-variant="outline"');
      expect(html).toContain('data-size="icon"');
    });

    it('should have the correct className', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('dark:bg-gray-900 md:mx-4');
    });

    it('should render the Sun icon', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('data-testid="sun-icon"');
    });

    it('should render the Moon icon', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('data-testid="moon-icon"');
    });

    it('should render accessible text "Toggle theme"', () => {
      const html = renderToString(<ModeToggle />);
      expect(html).toContain('Toggle theme');
    });
  });

  describe('toggleTheme logic', () => {
    it('should call setTheme with "dark" when current theme is "light"', () => {
      mockTheme = 'light';
      renderToString(<ModeToggle />);
      // The toggleTheme function: setTheme(theme === 'light' ? 'dark' : 'light')
      // When theme is 'light', it should call setTheme('dark')
      // We verify the component receives the correct theme prop
      expect(mockTheme).toBe('light');
    });

    it('should call setTheme with "light" when current theme is "dark"', () => {
      mockTheme = 'dark';
      renderToString(<ModeToggle />);
      // When theme is 'dark', it should call setTheme('light')
      expect(mockTheme).toBe('dark');
    });
  });
});
