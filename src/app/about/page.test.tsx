import React from 'react';
import { renderToString } from 'react-dom/server';

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: {
    src: string;
    alt: string;
    fill?: boolean;
    className?: string;
    sizes?: string;
  }) =>
    React.createElement('img', {
      src: props.src,
      alt: props.alt,
      className: props.className,
      sizes: props.sizes,
    }),
}));

// Mock carousel components using virtual module
jest.mock(
  '@/components/ui/carousel',
  () => ({
    Carousel: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
      opts?: { startIndex?: number };
    }) =>
      React.createElement(
        'div',
        { className: `carousel ${className || ''}`, 'data-carousel': 'true' },
        children
      ),
    CarouselContent: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        'div',
        { className: `carousel-content ${className || ''}` },
        children
      ),
    CarouselItem: ({
      children,
      className,
    }: {
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        'div',
        { className: `carousel-item ${className || ''}` },
        children
      ),
    CarouselPrevious: () =>
      React.createElement('button', { 'aria-label': 'Previous' }),
    CarouselNext: () =>
      React.createElement('button', { 'aria-label': 'Next' }),
  }),
  { virtual: true }
);

// Import after mocking
import About from './page';

describe('About page', () => {
  let renderedHtml: string;

  beforeAll(() => {
    renderedHtml = renderToString(React.createElement(About));
  });

  describe('basic structure', () => {
    it('should render without crashing', () => {
      expect(renderedHtml).toBeDefined();
      expect(renderedHtml.length).toBeGreaterThan(0);
    });

    it('should render the main heading "Hvem er vi?"', () => {
      expect(renderedHtml).toContain('Hvem er vi?');
    });

    it('should render with dark mode support classes', () => {
      expect(renderedHtml).toContain('dark:bg-gray-900');
      expect(renderedHtml).toContain('dark:text-gray-100');
    });
  });

  describe('intro section', () => {
    it('should contain SIFI description text', () => {
      expect(renderedHtml).toContain('SIFI, Sikkerhet på IFI');
      expect(renderedHtml).toContain(
        'linjeforeningen for Informasjonssikkerhet'
      );
      expect(renderedHtml).toContain('ved UiO');
    });

    it('should contain link to Master in Information Security program', () => {
      expect(renderedHtml).toContain(
        'https://www.uio.no/studier/program/informasjonssikkerhet-master/'
      );
      expect(renderedHtml).toContain('Master i Informasjonssikkerhet');
    });

    it('should mention that students are automatically members', () => {
      expect(renderedHtml).toContain('automatisk medlemmer');
    });

    it('should mention social and academic events', () => {
      expect(renderedHtml).toContain('sosiale og faglige arrangement');
    });

    it('should mention the association is run by volunteers', () => {
      expect(renderedHtml).toContain('frivillige');
    });

    it('should mention up to 15 voluntary students (internals)', () => {
      expect(renderedHtml).toContain('opptil 15');
      expect(renderedHtml).toContain('interne');
    });
  });

  describe('board section', () => {
    it('should render the "Møt styret" heading', () => {
      expect(renderedHtml).toContain('Møt styret');
    });

    it('should render carousel structure', () => {
      expect(renderedHtml).toContain('data-carousel');
    });
  });

  describe('board data - 2025', () => {
    it('should contain the 2025 board year heading', () => {
      expect(renderedHtml).toContain('Styret 2025');
    });

    it('should contain all 2025 board member names', () => {
      const members2025 = [
        'Pernille Vannebo',
        'Tobias With Thorsen',
        'Vegard Otterlei',
        'Magnus Økstad',
        'Julia Vister',
        'Adrian Skansen',
        'Ahmed Abdulahi Ahmed',
        'Emil Johannessen',
        'Sindre Vikre',
      ];

      members2025.forEach((member) => {
        expect(renderedHtml).toContain(member);
      });
    });

    it('should contain all 2025 board member roles', () => {
      const roles2025 = [
        'Leder',
        'Nestleder',
        'Økonomiansvarlig',
        'Bedriftskontakt',
        'PR',
        'Arrangementansvarlig',
        'Styremedlem',
      ];

      roles2025.forEach((role) => {
        expect(renderedHtml).toContain(role);
      });
    });

    it('should contain 2025 group photo reference', () => {
      expect(renderedHtml).toContain('/images/Styret/Styret25ny.jpeg');
    });

    it('should contain 2025 member image paths', () => {
      expect(renderedHtml).toContain('/images/Styret/PernilleLeder.jpeg');
      expect(renderedHtml).toContain('/images/Styret/TobiasNestleder.jpeg');
      expect(renderedHtml).toContain('/images/Styret/VegardØkonomi.jpeg');
    });
  });

  describe('board data - 2026', () => {
    it('should contain the 2026 board year heading', () => {
      expect(renderedHtml).toContain('Styret 2026');
    });

    it('should contain all 2026 placeholder member names', () => {
      const members2026 = [
        'Ny leder',
        'Ny nestleder',
        'Ny økonomi',
        'Ny bedrift',
        'Ny pr',
        'Ny arr',
        'Ny teknisk',
        'Ny medlem1',
        'Ny medlem2',
      ];

      members2026.forEach((member) => {
        expect(renderedHtml).toContain(member);
      });
    });

    it('should contain 2026 board member roles including Teknisk ansvarlig', () => {
      expect(renderedHtml).toContain('Teknisk ansvarlig');
      expect(renderedHtml).toContain('Leder');
      expect(renderedHtml).toContain('Nestleder');
    });

    it('should contain placeholder image for 2026 members', () => {
      expect(renderedHtml).toContain('/images/spørsmål.png');
    });

    it('should contain 2026 group photo reference', () => {
      expect(renderedHtml).toContain('/images/Styret/Styret25.jpeg');
    });
  });

  describe('board member count', () => {
    it('should render 9 members for 2025 board', () => {
      const memberNameRegex =
        /Pernille Vannebo|Tobias With Thorsen|Vegard Otterlei|Magnus Økstad|Julia Vister|Adrian Skansen|Ahmed Abdulahi Ahmed|Emil Johannessen|Sindre Vikre/g;
      const matches = renderedHtml.match(memberNameRegex);
      // Each name appears twice: once in alt attribute and once as visible text
      expect(matches).toHaveLength(18);
    });

    it('should render 9 members for 2026 board', () => {
      const memberNameRegex =
        /Ny leder|Ny nestleder|Ny økonomi|Ny bedrift|Ny pr|Ny arr|Ny teknisk|Ny medlem1|Ny medlem2/g;
      const matches = renderedHtml.match(memberNameRegex);
      // Each name appears twice: once in alt attribute and once as visible text
      expect(matches).toHaveLength(18);
    });
  });

  describe('layout and styling classes', () => {
    it('should use responsive grid for members', () => {
      expect(renderedHtml).toContain('grid-cols-1');
      expect(renderedHtml).toContain('sm:grid-cols-2');
      expect(renderedHtml).toContain('md:grid-cols-3');
    });

    it('should use card styling for member cards', () => {
      expect(renderedHtml).toContain('bg-white');
      expect(renderedHtml).toContain('dark:bg-gray-800');
      expect(renderedHtml).toContain('rounded-lg');
      expect(renderedHtml).toContain('shadow-md');
    });

    it('should use max-width container', () => {
      expect(renderedHtml).toContain('max-w-5xl');
    });

    it('should use 16:9 aspect ratio for group photos', () => {
      expect(renderedHtml).toContain('aspect-[16/9]');
    });

    it('should use 3:4 aspect ratio for member photos', () => {
      expect(renderedHtml).toContain('aspect-[3/4]');
    });
  });

  describe('component export', () => {
    it('should export About as the default export', () => {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const module = require('./page');
      expect(module.default).toBeDefined();
      expect(typeof module.default).toBe('function');
    });

    it('should have the component named About', () => {
      expect(About.name).toBe('About');
    });
  });
});
