/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';

// Mock @/lib/utils
jest.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

describe('Card Components', () => {
  describe('Card', () => {
    it('should render with default styles', () => {
      const html = renderToString(<Card>Card Content</Card>);
      expect(html).toContain('rounded-lg');
      expect(html).toContain('border');
      expect(html).toContain('bg-white');
      expect(html).toContain('Card Content');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <Card className="custom-class">Card Content</Card>
      );
      expect(html).toContain('custom-class');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(<Card ref={ref}>Card Content</Card>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <Card data-testid="test-card" aria-label="Test Card">
          Card Content
        </Card>
      );
      expect(html).toContain('data-testid="test-card"');
      expect(html).toContain('aria-label="Test Card"');
    });

    it('should have correct displayName', () => {
      expect(Card.displayName).toBe('Card');
    });
  });

  describe('CardHeader', () => {
    it('should render with default styles', () => {
      const html = renderToString(<CardHeader>Header Content</CardHeader>);
      expect(html).toContain('flex');
      expect(html).toContain('flex-col');
      expect(html).toContain('space-y-1.5');
      expect(html).toContain('p-6');
      expect(html).toContain('Header Content');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <CardHeader className="custom-header">Header Content</CardHeader>
      );
      expect(html).toContain('custom-header');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(<CardHeader ref={ref}>Header Content</CardHeader>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <CardHeader data-testid="test-header">Header Content</CardHeader>
      );
      expect(html).toContain('data-testid="test-header"');
    });

    it('should have correct displayName', () => {
      expect(CardHeader.displayName).toBe('CardHeader');
    });
  });

  describe('CardTitle', () => {
    it('should render with default styles', () => {
      const html = renderToString(<CardTitle>Title Content</CardTitle>);
      expect(html).toContain('text-2xl');
      expect(html).toContain('font-semibold');
      expect(html).toContain('tracking-tight');
      expect(html).toContain('Title Content');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <CardTitle className="custom-title">Title Content</CardTitle>
      );
      expect(html).toContain('custom-title');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(<CardTitle ref={ref}>Title Content</CardTitle>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <CardTitle data-testid="test-title">Title Content</CardTitle>
      );
      expect(html).toContain('data-testid="test-title"');
    });

    it('should have correct displayName', () => {
      expect(CardTitle.displayName).toBe('CardTitle');
    });
  });

  describe('CardDescription', () => {
    it('should render with default styles', () => {
      const html = renderToString(
        <CardDescription>Description Content</CardDescription>
      );
      expect(html).toContain('text-sm');
      expect(html).toContain('Description Content');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <CardDescription className="custom-description">
          Description Content
        </CardDescription>
      );
      expect(html).toContain('custom-description');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(
        <CardDescription ref={ref}>Description Content</CardDescription>
      );
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <CardDescription data-testid="test-description">
          Description Content
        </CardDescription>
      );
      expect(html).toContain('data-testid="test-description"');
    });

    it('should have correct displayName', () => {
      expect(CardDescription.displayName).toBe('CardDescription');
    });
  });

  describe('CardContent', () => {
    it('should render with default styles', () => {
      const html = renderToString(<CardContent>Content Here</CardContent>);
      expect(html).toContain('p-6');
      expect(html).toContain('pt-0');
      expect(html).toContain('Content Here');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <CardContent className="custom-content">Content Here</CardContent>
      );
      expect(html).toContain('custom-content');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(<CardContent ref={ref}>Content Here</CardContent>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <CardContent data-testid="test-content">Content Here</CardContent>
      );
      expect(html).toContain('data-testid="test-content"');
    });

    it('should have correct displayName', () => {
      expect(CardContent.displayName).toBe('CardContent');
    });
  });

  describe('CardFooter', () => {
    it('should render with default styles', () => {
      const html = renderToString(<CardFooter>Footer Content</CardFooter>);
      expect(html).toContain('flex');
      expect(html).toContain('items-center');
      expect(html).toContain('p-6');
      expect(html).toContain('pt-0');
      expect(html).toContain('Footer Content');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <CardFooter className="custom-footer">Footer Content</CardFooter>
      );
      expect(html).toContain('custom-footer');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(<CardFooter ref={ref}>Footer Content</CardFooter>);
      expect(ref.current).toBeDefined();
    });

    it('should pass through additional props', () => {
      const html = renderToString(
        <CardFooter data-testid="test-footer">Footer Content</CardFooter>
      );
      expect(html).toContain('data-testid="test-footer"');
    });

    it('should have correct displayName', () => {
      expect(CardFooter.displayName).toBe('CardFooter');
    });
  });

  describe('Card Composition', () => {
    it('should render a complete card structure', () => {
      const html = renderToString(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card Description</CardDescription>
          </CardHeader>
          <CardContent>Card Body Content</CardContent>
          <CardFooter>Card Footer</CardFooter>
        </Card>
      );

      expect(html).toContain('rounded-lg');
      expect(html).toContain('Card Title');
      expect(html).toContain('Card Description');
      expect(html).toContain('Card Body Content');
      expect(html).toContain('Card Footer');
      expect(html).toContain('text-2xl');
      expect(html).toContain('text-sm');
      expect(html).toContain('flex');
      expect(html).toContain('p-6');
    });

    it('should allow custom classes on all nested components', () => {
      const html = renderToString(
        <Card className="custom-card">
          <CardHeader className="custom-header">
            <CardTitle className="custom-title">Title</CardTitle>
            <CardDescription className="custom-desc">Desc</CardDescription>
          </CardHeader>
          <CardContent className="custom-body">Body</CardContent>
          <CardFooter className="custom-footer">Footer</CardFooter>
        </Card>
      );

      expect(html).toContain('custom-card');
      expect(html).toContain('custom-header');
      expect(html).toContain('custom-title');
      expect(html).toContain('custom-desc');
      expect(html).toContain('custom-body');
      expect(html).toContain('custom-footer');
    });
  });
});
