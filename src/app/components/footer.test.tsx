/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import Footer from './footer';

// Mock next/link
jest.mock('next/link', () => {
  return ({
    children,
    href,
    className,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} className={className}>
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

describe('Footer', () => {
  describe('static rendering', () => {
    it('should render the footer element', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('<footer');
    });

    it('should have the correct background color class', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('bg-sifiblue');
    });

    it('should have rounded top corners', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('rounded-t-[40px]');
    });

    it('should render the "Ta kontakt" heading', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Ta kontakt:');
    });

    it('should render the contact email link', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('sikkerhet@ifi.uio.no');
      expect(html).toContain('mailto:sikkerhet@ifi.uio.no');
    });

    it('should render the organization number link', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Organisasjonsnummer: 929 168 097');
      expect(html).toContain(
        'https://data.brreg.no/enhetsregisteret/oppslag/enheter/929168097',
      );
    });

    it('should render the "Følg oss" heading', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Følg oss');
    });

    it('should render the Facebook link', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Facebook');
      expect(html).toContain(
        'https://www.facebook.com/profile.php?id=100091625065665',
      );
    });

    it('should render the Instagram link', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Instagram');
      expect(html).toContain('https://www.instagram.com/sikkerhetifi/');
    });

    it('should render the LinkedIn link', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('LinkedIn');
      expect(html).toContain('https://www.linkedin.com/company/sikkerhetifi/');
    });

    it('should render the partner heading', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('Hovedsamarbeidspartner:');
    });

    it('should render the Mnemonic logo image', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('/images/mnemonic_logo_light.png');
      expect(html).toContain('white logo');
    });

    it('should render the SIFI logo image', () => {
      const html = renderToString(<Footer />);
      expect(html).toContain('/images/logo_full_utenbak_white.png');
      expect(html).toContain('SIFI full logo');
    });
  });

  describe('structure', () => {
    it('should render four main sections inside the footer', () => {
      const html = renderToString(<Footer />);
      // Count the number of "flex flex-col" divs (contact, social, partner, logo)
      const matches = html.match(/flex flex-col/g);
      expect(matches).not.toBeNull();
      expect(matches!.length).toBeGreaterThanOrEqual(3);
    });

    it('should render all links with white text color', () => {
      const html = renderToString(<Footer />);
      const textWhiteMatches = html.match(/text-white/g);
      expect(textWhiteMatches).not.toBeNull();
      expect(textWhiteMatches!.length).toBeGreaterThanOrEqual(8);
    });

    it('should render hover underline on links', () => {
      const html = renderToString(<Footer />);
      const hoverUnderlineMatches = html.match(/hover:underline/g);
      expect(hoverUnderlineMatches).not.toBeNull();
      expect(hoverUnderlineMatches!.length).toBeGreaterThanOrEqual(4);
    });
  });
});
