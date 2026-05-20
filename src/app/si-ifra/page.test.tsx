/**
 * @jest-environment node
 */
import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock PdfPreview component
jest.mock('../components/PdfReview', () => ({
  __esModule: true,
  default: ({ pdfUrl }: { pdfUrl: string }) =>
    React.createElement(
      'div',
      { 'data-pdf-url': pdfUrl, className: 'pdf-preview-mock' },
      `PDF Preview: ${pdfUrl}`
    ),
}));

// Import after mocking
import Siifra from './page';

describe('Siifra page', () => {
  let renderedHtml: string;

  beforeAll(() => {
    renderedHtml = renderToString(React.createElement(Siifra));
  });

  describe('basic structure', () => {
    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render with dark mode support classes', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
      expect(renderedHtml).toContain('dark:text-gray-100');
    });

    it('should render with proper padding', () => {
      expect(renderedHtml).toContain('p-8');
    });

    it('should render with a max-width container', () => {
      expect(renderedHtml).toContain('max-w-4xl');
      expect(renderedHtml).toContain('mx-auto');
    });
  });

  describe('main heading', () => {
    it('should render the main heading "Varsling i SIFI"', () => {
      expect(renderedHtml).toContain('Varsling i SIFI');
    });

    it('should style the main heading as a large bold text', () => {
      expect(renderedHtml).toContain('text-4xl');
      expect(renderedHtml).toContain('font-bold');
    });

    it('should center the main heading', () => {
      expect(renderedHtml).toContain('text-center');
    });

    it('should have margin bottom on the main heading', () => {
      expect(renderedHtml).toContain('mb-8');
    });
  });

  describe('intro section', () => {
    it('should render the introductory text about SIFI', () => {
      expect(renderedHtml).toContain(
        'I SIFI ønsker vi å ivareta alle studenter ved vår linjeforening.'
      );
    });

    it('should mention contacting the leader or deputy leader', () => {
      expect(renderedHtml).toContain(
        'Dersom du opplever noe upassende kan du kontakte leder eller nestleder av SIFI.'
      );
    });

    it('should mention the varslingsplakat', () => {
      expect(renderedHtml).toContain(
        'Under kan du se en varslingsplakat med mer utfyllende informasjon.'
      );
    });

    it('should render the PdfPreview component with the correct PDF URL', () => {
      expect(renderedHtml).toContain('data-pdf-url="Varslingsplakat_sifi.pdf"');
    });

    it('should render the intro section with flex column layout', () => {
      expect(renderedHtml).toContain('flex flex-col items-center');
    });
  });

  describe('ethical guidelines section', () => {
    it('should render the "Etiske retningslinjer" heading', () => {
      expect(renderedHtml).toContain('Etiske retningslinjer');
    });

    it('should style the section heading as a medium-large text', () => {
      expect(renderedHtml).toContain('text-2xl');
      expect(renderedHtml).toContain('font-semibold');
    });

    it('should have margin bottom on the section heading', () => {
      expect(renderedHtml).toContain('mb-2');
    });

    it('should render the PdfPreview component with the ethical guidelines PDF URL', () => {
      expect(renderedHtml).toContain(
        'data-pdf-url="Etiske_retningslinjer_for_SIFI.pdf"'
      );
    });

    it('should render the ethical guidelines section with flex column layout', () => {
      expect(renderedHtml).toContain('flex flex-col items-center');
    });
  });

  describe('layout and spacing', () => {
    it('should use space-y-8 for vertical spacing between sections', () => {
      expect(renderedHtml).toContain('space-y-8');
    });

    it('should render three section elements', () => {
      const sectionMatches = renderedHtml.match(/<section/g);
      expect(sectionMatches).toHaveLength(3);
    });

    it('should have a responsive layout for the third section', () => {
      expect(renderedHtml).toContain('md:flex-row');
    });
  });

  describe('component export', () => {
    it('should export Siifra as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named Siifra', () => {
      expect(Siifra.name).toBe('Siifra');
    });
  });
});
