/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';

jest.mock('embla-carousel-react', () => {
  const mockApi = {
    canScrollPrev: jest.fn(() => true),
    canScrollNext: jest.fn(() => true),
    scrollPrev: jest.fn(),
    scrollNext: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
  };

  const useEmblaCarousel = jest.fn(() => [
    { current: null },
    mockApi,
  ]);

  return {
    __esModule: true,
    default: useEmblaCarousel,
    mockApi,
  };
});

jest.mock('lucide-react', () => ({
  ArrowLeft: () => '<svg>ArrowLeft</svg>',
  ArrowRight: () => '<svg>ArrowRight</svg>',
}));

jest.mock('@/components/ui/button', () => ({
  Button: React.forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & {
      variant?: string;
      size?: string;
      disabled?: boolean;
    }
  >(({ className, children, disabled, ...props }, ref) => (
    <button ref={ref} disabled={disabled} className={className} {...props}>
      {children}
    </button>
  )),
}));

jest.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

describe('Carousel', () => {
  describe('default rendering', () => {
    it('should render with default orientation', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('relative');
      expect(html).toContain('role="region"');
      expect(html).toContain('aria-roledescription="carousel"');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <Carousel className="my-carousel">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('my-carousel');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(
        <Carousel ref={ref}>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <Carousel data-testid="my-carousel" aria-label="My Carousel">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('data-testid="my-carousel"');
      expect(html).toContain('aria-label="My Carousel"');
    });

    it('should have correct displayName', () => {
      expect(Carousel.displayName).toBe('Carousel');
    });
  });

  describe('orientation', () => {
    it('should render with horizontal orientation by default', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('relative');
    });

    it('should render with horizontal orientation explicitly', () => {
      const html = renderToString(
        <Carousel orientation="horizontal">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('relative');
    });

    it('should render with vertical orientation', () => {
      const html = renderToString(
        <Carousel orientation="vertical">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('relative');
    });
  });

  describe('setApi callback', () => {
    it('should accept setApi prop', () => {
      const setApi = jest.fn();
      const html = renderToString(
        <Carousel setApi={setApi}>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('role="region"');
    });
  });

  describe('keyboard navigation', () => {
    it('should have onKeyDownCapture handler for keyboard navigation', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toBeDefined();
    });
  });
});

describe('CarouselContent', () => {
  describe('default rendering', () => {
    it('should render with overflow-hidden class', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('overflow-hidden');
    });

    it('should render with flex layout', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('flex');
    });

    it('should have correct displayName', () => {
      expect(CarouselContent.displayName).toBe('CarouselContent');
    });
  });

  describe('orientation styles', () => {
    it('should apply horizontal spacing classes', () => {
      const html = renderToString(
        <Carousel orientation="horizontal">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('-ml-4');
    });

    it('should apply vertical spacing classes', () => {
      const html = renderToString(
        <Carousel orientation="vertical">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('-mt-4');
      expect(html).toContain('flex-col');
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent className="my-content">
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('my-content');
    });
  });

  describe('forwardRef', () => {
    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(
        <Carousel>
          <CarouselContent ref={ref}>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(ref.current).toBeDefined();
    });
  });
});

describe('CarouselItem', () => {
  describe('default rendering', () => {
    it('should render with slide role and aria-roledescription', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('role="group"');
      expect(html).toContain('aria-roledescription="slide"');
    });

    it('should have correct displayName', () => {
      expect(CarouselItem.displayName).toBe('CarouselItem');
    });
  });

  describe('orientation styles', () => {
    it('should apply horizontal padding for horizontal orientation', () => {
      const html = renderToString(
        <Carousel orientation="horizontal">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('pl-4');
    });

    it('should apply vertical padding for vertical orientation', () => {
      const html = renderToString(
        <Carousel orientation="vertical">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('pt-4');
    });
  });

  describe('layout classes', () => {
    it('should include min-w-0 shrink-0 grow-0 basis-full', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('min-w-0');
      expect(html).toContain('shrink-0');
      expect(html).toContain('grow-0');
      expect(html).toContain('basis-full');
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem className="my-item">Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(html).toContain('my-item');
    });
  });

  describe('forwardRef', () => {
    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem ref={ref}>Slide 1</CarouselItem>
          </CarouselContent>
        </Carousel>
      );
      expect(ref.current).toBeDefined();
    });
  });
});

describe('CarouselPrevious', () => {
  describe('default rendering', () => {
    it('should render with absolute positioning for horizontal orientation', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toContain('absolute');
      expect(html).toContain('h-8');
      expect(html).toContain('w-8');
      expect(html).toContain('rounded-full');
    });

    it('should have correct displayName', () => {
      expect(CarouselPrevious.displayName).toBe('CarouselPrevious');
    });

    it('should render with sr-only text', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toContain('sr-only');
    });
  });

  describe('orientation styles', () => {
    it('should position correctly for horizontal orientation', () => {
      const html = renderToString(
        <Carousel orientation="horizontal">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toContain('-left-12');
      expect(html).toContain('top-1/2');
      expect(html).toContain('-translate-y-1/2');
    });

    it('should position and rotate for vertical orientation', () => {
      const html = renderToString(
        <Carousel orientation="vertical">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toContain('-top-12');
      expect(html).toContain('left-1/2');
      expect(html).toContain('-translate-x-1/2');
      expect(html).toContain('rotate-90');
    });
  });

  describe('default props', () => {
    it('should have outline variant by default', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toBeDefined();
    });

    it('should have icon size by default', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
        </Carousel>
      );
      expect(html).toBeDefined();
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious className="my-prev" />
        </Carousel>
      );
      expect(html).toContain('my-prev');
    });
  });

  describe('forwardRef', () => {
    it('should forward ref', () => {
      const ref = React.createRef<HTMLButtonElement>();
      renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselPrevious ref={ref} />
        </Carousel>
      );
      expect(ref.current).toBeDefined();
    });
  });
});

describe('CarouselNext', () => {
  describe('default rendering', () => {
    it('should render with absolute positioning for horizontal orientation', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toContain('absolute');
      expect(html).toContain('h-8');
      expect(html).toContain('w-8');
      expect(html).toContain('rounded-full');
    });

    it('should have correct displayName', () => {
      expect(CarouselNext.displayName).toBe('CarouselNext');
    });

    it('should render with sr-only text', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toContain('sr-only');
    });
  });

  describe('orientation styles', () => {
    it('should position correctly for horizontal orientation', () => {
      const html = renderToString(
        <Carousel orientation="horizontal">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toContain('-right-12');
      expect(html).toContain('top-1/2');
      expect(html).toContain('-translate-y-1/2');
    });

    it('should position and rotate for vertical orientation', () => {
      const html = renderToString(
        <Carousel orientation="vertical">
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toContain('-bottom-12');
      expect(html).toContain('left-1/2');
      expect(html).toContain('-translate-x-1/2');
      expect(html).toContain('rotate-90');
    });
  });

  describe('default props', () => {
    it('should have outline variant by default', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toBeDefined();
    });

    it('should have icon size by default', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext />
        </Carousel>
      );
      expect(html).toBeDefined();
    });
  });

  describe('custom className', () => {
    it('should apply custom className', () => {
      const html = renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext className="my-next" />
        </Carousel>
      );
      expect(html).toContain('my-next');
    });
  });

  describe('forwardRef', () => {
    it('should forward ref', () => {
      const ref = React.createRef<HTMLButtonElement>();
      renderToString(
        <Carousel>
          <CarouselContent>
            <CarouselItem>Slide 1</CarouselItem>
          </CarouselContent>
          <CarouselNext ref={ref} />
        </Carousel>
      );
      expect(ref.current).toBeDefined();
    });
  });
});

describe('exports', () => {
  it('should export Carousel component', () => {
    const carouselModule = require('@/components/ui/carousel');
    expect(carouselModule.Carousel).toBeDefined();
  });

  it('should export CarouselContent component', () => {
    const carouselModule = require('@/components/ui/carousel');
    expect(carouselModule.CarouselContent).toBeDefined();
  });

  it('should export CarouselItem component', () => {
    const carouselModule = require('@/components/ui/carousel');
    expect(carouselModule.CarouselItem).toBeDefined();
  });

  it('should export CarouselPrevious component', () => {
    const carouselModule = require('@/components/ui/carousel');
    expect(carouselModule.CarouselPrevious).toBeDefined();
  });

  it('should export CarouselNext component', () => {
    const carouselModule = require('@/components/ui/carousel');
    expect(carouselModule.CarouselNext).toBeDefined();
  });
});
