/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { Button, buttonVariants } from '@/components/ui/button';

jest.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

describe('Button', () => {
  describe('default rendering', () => {
    it('should render with default styles', () => {
      const html = renderToString(<Button>Click me</Button>);
      expect(html).toContain('inline-flex');
      expect(html).toContain('items-center');
      expect(html).toContain('justify-center');
      expect(html).toContain('rounded-md');
      expect(html).toContain('bg-gray-900');
      expect(html).toContain('Click me');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <Button className="custom-class">Click me</Button>
      );
      expect(html).toContain('custom-class');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLButtonElement>();
      renderToString(<Button ref={ref}>Click me</Button>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <Button data-testid="test-button" aria-label="Test Button" type="submit">
          Click me
        </Button>
      );
      expect(html).toContain('data-testid="test-button"');
      expect(html).toContain('aria-label="Test Button"');
      expect(html).toContain('type="submit"');
    });

    it('should have correct displayName', () => {
      expect(Button.displayName).toBe('Button');
    });
  });

  describe('variants', () => {
    it('should render with default variant styles', () => {
      const html = renderToString(<Button variant="default">Default</Button>);
      expect(html).toContain('bg-gray-900');
      expect(html).toContain('text-gray-50');
    });

    it('should render with destructive variant styles', () => {
      const html = renderToString(
        <Button variant="destructive">Destructive</Button>
      );
      expect(html).toContain('bg-red-500');
      expect(html).toContain('text-gray-50');
    });

    it('should render with outline variant styles', () => {
      const html = renderToString(<Button variant="outline">Outline</Button>);
      expect(html).toContain('border');
      expect(html).toContain('border-gray-200');
      expect(html).toContain('bg-white');
    });

    it('should render with secondary variant styles', () => {
      const html = renderToString(
        <Button variant="secondary">Secondary</Button>
      );
      expect(html).toContain('bg-gray-100');
      expect(html).toContain('text-gray-900');
    });

    it('should render with ghost variant styles', () => {
      const html = renderToString(<Button variant="ghost">Ghost</Button>);
      expect(html).not.toContain('bg-gray-900');
      expect(html).toContain('hover:bg-gray-100');
    });

    it('should render with link variant styles', () => {
      const html = renderToString(<Button variant="link">Link</Button>);
      expect(html).toContain('text-gray-900');
      expect(html).toContain('underline-offset-4');
      expect(html).toContain('hover:underline');
    });
  });

  describe('sizes', () => {
    it('should render with default size styles', () => {
      const html = renderToString(<Button size="default">Default Size</Button>);
      expect(html).toContain('h-10');
      expect(html).toContain('px-4');
      expect(html).toContain('py-2');
    });

    it('should render with sm size styles', () => {
      const html = renderToString(<Button size="sm">Small</Button>);
      expect(html).toContain('h-9');
      expect(html).toContain('rounded-md');
      expect(html).toContain('px-3');
    });

    it('should render with lg size styles', () => {
      const html = renderToString(<Button size="lg">Large</Button>);
      expect(html).toContain('h-11');
      expect(html).toContain('rounded-md');
      expect(html).toContain('px-8');
    });

    it('should render with icon size styles', () => {
      const html = renderToString(<Button size="icon">Icon</Button>);
      expect(html).toContain('h-10');
      expect(html).toContain('w-10');
    });
  });

  describe('asChild prop', () => {
    it('should render as a button element when asChild is false', () => {
      const html = renderToString(
        <Button asChild={false}>Button Element</Button>
      );
      expect(html).toContain('<button');
      expect(html).toContain('Button Element');
    });

    it('should render as Slot when asChild is true', () => {
      const html = renderToString(
        <Button asChild>
          <a href="/link">Link Button</a>
        </Button>
      );
      expect(html).toContain('Link Button');
    });
  });

  describe('disabled state', () => {
    it('should pass disabled prop to the button element', () => {
      const html = renderToString(<Button disabled>Disabled</Button>);
      expect(html).toContain('disabled');
    });
  });

  describe('buttonVariants', () => {
    it('should return base classes with no arguments', () => {
      const result = buttonVariants();
      expect(result).toContain('inline-flex');
      expect(result).toContain('items-center');
      expect(result).toContain('justify-center');
    });

    it('should return default variant classes when variant is default', () => {
      const result = buttonVariants({ variant: 'default' });
      expect(result).toContain('bg-gray-900');
      expect(result).toContain('text-gray-50');
    });

    it('should return destructive variant classes', () => {
      const result = buttonVariants({ variant: 'destructive' });
      expect(result).toContain('bg-red-500');
    });

    it('should return outline variant classes', () => {
      const result = buttonVariants({ variant: 'outline' });
      expect(result).toContain('border');
      expect(result).toContain('border-gray-200');
    });

    it('should return secondary variant classes', () => {
      const result = buttonVariants({ variant: 'secondary' });
      expect(result).toContain('bg-gray-100');
    });

    it('should return ghost variant classes', () => {
      const result = buttonVariants({ variant: 'ghost' });
      expect(result).toContain('hover:bg-gray-100');
    });

    it('should return link variant classes', () => {
      const result = buttonVariants({ variant: 'link' });
      expect(result).toContain('text-gray-900');
      expect(result).toContain('underline-offset-4');
    });

    it('should return default size classes', () => {
      const result = buttonVariants({ size: 'default' });
      expect(result).toContain('h-10');
      expect(result).toContain('px-4');
      expect(result).toContain('py-2');
    });

    it('should return sm size classes', () => {
      const result = buttonVariants({ size: 'sm' });
      expect(result).toContain('h-9');
      expect(result).toContain('px-3');
    });

    it('should return lg size classes', () => {
      const result = buttonVariants({ size: 'lg' });
      expect(result).toContain('h-11');
      expect(result).toContain('px-8');
    });

    it('should return icon size classes', () => {
      const result = buttonVariants({ size: 'icon' });
      expect(result).toContain('h-10');
      expect(result).toContain('w-10');
    });

    it('should combine variant and size classes', () => {
      const result = buttonVariants({ variant: 'destructive', size: 'lg' });
      expect(result).toContain('bg-red-500');
      expect(result).toContain('h-11');
      expect(result).toContain('px-8');
    });

    it('should merge custom className with variant classes', () => {
      const result = buttonVariants({ className: 'custom-class' });
      expect(result).toContain('custom-class');
      expect(result).toContain('inline-flex');
    });
  });

  describe('composition', () => {
    it('should combine variant and size with custom className', () => {
      const html = renderToString(
        <Button variant="outline" size="sm" className="my-button">
          Combined
        </Button>
      );
      expect(html).toContain('border-gray-200');
      expect(html).toContain('h-9');
      expect(html).toContain('my-button');
    });
  });
});
