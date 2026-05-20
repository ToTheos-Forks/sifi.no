/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import Navbar from './navbar';

// Mock next/link
jest.mock('next/link', () => {
  return ({
    children,
    href,
    className,
    onClick,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
    onClick?: () => void;
  }) => (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
});

// Mock next/image
jest.mock('next/image', () => {
  return ({
    src,
    alt,
    height,
    width,
    className,
  }: {
    src: string;
    alt: string;
    height: number;
    width: number;
    className?: string;
  }) => (
    <img
      src={src}
      alt={alt}
      height={height}
      width={width}
      className={className}
      data-testid="next-image"
    />
  );
});

// Mock Darkmode component
jest.mock('./darkmode', () => {
  return function MockDarkmode() {
    return <div data-testid="darkmode-toggle" />;
  };
});

describe('Navbar', () => {
  describe('static rendering', () => {
    it('should render the navbar wrapper div', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('bg-slate-100');
    });

    it('should render the logo image', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('/images/logo_liten_utenbak.png');
      expect(html).toContain('alt="logo"');
    });

    it('should render the hamburger menu button', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('<button');
    });

    it('should render the darkmode toggle', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('data-testid="darkmode-toggle"');
    });

    it('should render all navigation links', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('href="/"');
      expect(html).toContain('href="/arrangementer"');
      expect(html).toContain('href="/stillingsannonser"');
      expect(html).toContain('href="/merch"');
      expect(html).toContain('href="/about"');
      expect(html).toContain('href="/si-ifra"');
    });

    it('should render all navigation link texts', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('Hjem');
      expect(html).toContain('Arrangementer');
      expect(html).toContain('Stillingsannonser');
      expect(html).toContain('Merch');
      expect(html).toContain('Om oss');
      expect(html).toContain('Si ifra');
    });

    it('should render the logo with correct dimensions', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('width="50"');
      expect(html).toContain('height="25"');
    });
  });

  describe('structure', () => {
    it('should have responsive container with max-width', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('max-w-7xl');
      expect(html).toContain('mx-auto');
    });

    it('should have correct padding classes', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('px-4');
      expect(html).toContain('md:px-8');
      expect(html).toContain('lg:px-12');
    });

    it('should render three span elements for hamburger icon', () => {
      const html = renderToString(<Navbar />);
      const spanMatches = html.match(/<span/g);
      expect(spanMatches).not.toBeNull();
      expect(spanMatches!.length).toBeGreaterThanOrEqual(3);
    });

    it('should render nav links with hover styling classes', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('hover:underline');
      expect(html).toContain('hover:bg-sifiblue');
      expect(html).toContain('hover:text-white');
      expect(html).toContain('hover:rounded-full');
    });

    it('should render links with font-semibold class', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('font-semibold');
    });
  });

  describe('accessibility', () => {
    it('should render the navbar as a div element', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('<div');
    });

    it('should render button with accessible styling', () => {
      const html = renderToString(<Navbar />);
      expect(html).toContain('text-gray-900');
      expect(html).toContain('dark:text-gray-100');
    });
  });
});
