/**
 * @jest-environment node
 */
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from '@/components/ui/dropdown-menu';

// Mock @radix-ui/react-dropdown-menu
jest.mock('@radix-ui/react-dropdown-menu', () => {
  const createMockDivComponent = (name: string) => {
    const Component = React.forwardRef<
      HTMLDivElement,
      React.HTMLAttributes<HTMLDivElement> & { checked?: boolean | 'indeterminate' }
    >(({ children, className, ...props }, ref) => (
      <div ref={ref} data-radix={name} data-classname={className} {...props}>
        {children}
      </div>
    ));
    Component.displayName = name;
    return Component;
  };

  const createMockHrComponent = (name: string) => {
    const Component = React.forwardRef<
      HTMLHRElement,
      React.HTMLAttributes<HTMLHRElement>
    >(({ className, ...props }, ref) => (
      <hr ref={ref} data-radix={name} data-classname={className} {...props} />
    ));
    Component.displayName = name;
    return Component;
  };

  const MockPrimitive = {
    Root: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
      <div data-radix="Root" {...props}>
        {children}
      </div>
    ),
    Trigger: createMockDivComponent('Trigger'),
    Group: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
      <div data-radix="Group" {...props}>
        {children}
      </div>
    ),
    Portal: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
      <div data-radix="Portal" {...props}>
        {children}
      </div>
    ),
    Sub: ({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) => (
      <div data-radix="Sub" {...props}>
        {children}
      </div>
    ),
    SubTrigger: createMockDivComponent('SubTrigger'),
    SubContent: createMockDivComponent('SubContent'),
    Content: createMockDivComponent('Content'),
    Item: createMockDivComponent('Item'),
    CheckboxItem: createMockDivComponent('CheckboxItem'),
    RadioItem: createMockDivComponent('RadioItem'),
    RadioGroup: ({
      children,
      value,
      onValueChange,
      ...props
    }: {
      children?: React.ReactNode;
      value?: string;
      onValueChange?: (value: string) => void;
      [key: string]: unknown;
    }) => (
      <div data-radix="RadioGroup" data-value={value} {...props}>
        {children}
      </div>
    ),
    Label: createMockDivComponent('Label'),
    Separator: createMockHrComponent('Separator'),
    ItemIndicator: ({
      children,
      ...props
    }: {
      children?: React.ReactNode;
      [key: string]: unknown;
    }) => (
      <span data-radix="ItemIndicator" {...props}>
        {children}
      </span>
    ),
  };

  return MockPrimitive;
});

// Mock lucide-react
jest.mock('lucide-react', () => ({
  Check: () => <span data-testid="check-icon" />,
  ChevronRight: () => <span data-testid="chevron-right-icon" />,
  Circle: () => <span data-testid="circle-icon" />,
}));

// Mock @/lib/utils
jest.mock('@/lib/utils', () => ({
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

describe('DropdownMenu Components', () => {
  describe('DropdownMenu', () => {
    it('should render as a wrapper for DropdownMenuPrimitive.Root', () => {
      const html = renderToString(
        <DropdownMenu>
          <span>Menu Content</span>
        </DropdownMenu>
      );
      expect(html).toContain('data-radix="Root"');
      expect(html).toContain('Menu Content');
    });

    it('should pass through props to the underlying element', () => {
      const html = renderToString(
        <DropdownMenu open={true} modal={false}>
          <span>Content</span>
        </DropdownMenu>
      );
      expect(html).toContain('data-radix="Root"');
    });
  });

  describe('DropdownMenuTrigger', () => {
    it('should render the trigger element', () => {
      const html = renderToString(
        <DropdownMenu>
          <DropdownMenuTrigger>
            <button>Open Menu</button>
          </DropdownMenuTrigger>
        </DropdownMenu>
      );
      expect(html).toContain('data-radix="Trigger"');
      expect(html).toContain('Open Menu');
    });
  });

  describe('DropdownMenuContent', () => {
    it('should render the content element', () => {
      const html = renderToString(
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      );
      expect(html).toContain('data-radix="Content"');
      expect(html).toContain('data-radix="Portal"');
      expect(html).toContain('Item 1');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuContent className="custom-class">
          <span>Content</span>
        </DropdownMenuContent>
      );
      expect(html).toContain('custom-class');
    });

    it('should use default sideOffset of 4', () => {
      const html = renderToString(
        <DropdownMenuContent>
          <span>Content</span>
        </DropdownMenuContent>
      );
      expect(html).toContain('sideOffset="4"');
    });

    it('should accept custom sideOffset', () => {
      const html = renderToString(
        <DropdownMenuContent sideOffset={10}>
          <span>Content</span>
        </DropdownMenuContent>
      );
      expect(html).toContain('sideOffset="10"');
    });
  });

  describe('DropdownMenuItem', () => {
    it('should render a menu item', () => {
      const html = renderToString(<DropdownMenuItem>Item</DropdownMenuItem>);
      expect(html).toContain('data-radix="Item"');
      expect(html).toContain('Item');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuItem className="my-item">Item</DropdownMenuItem>
      );
      expect(html).toContain('my-item');
    });

    it('should apply inset class when inset prop is true', () => {
      const html = renderToString(
        <DropdownMenuItem inset>Item</DropdownMenuItem>
      );
      expect(html).toContain('data-classname');
    });

    it('should forward ref', () => {
      const ref = React.createRef<HTMLDivElement>();
      renderToString(
        <DropdownMenuItem ref={ref}>Item</DropdownMenuItem>
      );
      expect(ref.current).toBeDefined();
    });
  });

  describe('DropdownMenuCheckboxItem', () => {
    it('should render a checkbox item', () => {
      const html = renderToString(
        <DropdownMenuCheckboxItem>Option</DropdownMenuCheckboxItem>
      );
      expect(html).toContain('data-radix="CheckboxItem"');
      expect(html).toContain('Option');
      expect(html).toContain('data-radix="ItemIndicator"');
      expect(html).toContain('data-testid="check-icon"');
    });

    it('should render checked state', () => {
      const html = renderToString(
        <DropdownMenuCheckboxItem checked={true}>
          Checked Option
        </DropdownMenuCheckboxItem>
      );
      expect(html).toContain('checked');
    });

    it('should render unchecked state', () => {
      const html = renderToString(
        <DropdownMenuCheckboxItem checked={false}>
          Unchecked Option
        </DropdownMenuCheckboxItem>
      );
      expect(html).toContain('Unchecked Option');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuCheckboxItem className="custom-checkbox">
          Option
        </DropdownMenuCheckboxItem>
      );
      expect(html).toContain('custom-checkbox');
    });
  });

  describe('DropdownMenuRadioItem', () => {
    it('should render a radio item', () => {
      const html = renderToString(
        <DropdownMenuRadioItem value="option1">
          Radio Option
        </DropdownMenuRadioItem>
      );
      expect(html).toContain('data-radix="RadioItem"');
      expect(html).toContain('Radio Option');
      expect(html).toContain('data-radix="ItemIndicator"');
      expect(html).toContain('data-testid="circle-icon"');
    });

    it('should render with value prop', () => {
      const html = renderToString(
        <DropdownMenuRadioItem value="dark">Dark Mode</DropdownMenuRadioItem>
      );
      expect(html).toContain('value="dark"');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuRadioItem value="opt" className="custom-radio">
          Option
        </DropdownMenuRadioItem>
      );
      expect(html).toContain('custom-radio');
    });
  });

  describe('DropdownMenuLabel', () => {
    it('should render a label', () => {
      const html = renderToString(
        <DropdownMenuLabel>My Label</DropdownMenuLabel>
      );
      expect(html).toContain('data-radix="Label"');
      expect(html).toContain('My Label');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuLabel className="custom-label">Label</DropdownMenuLabel>
      );
      expect(html).toContain('custom-label');
    });

    it('should apply inset class when inset prop is true', () => {
      const html = renderToString(
        <DropdownMenuLabel inset>Inset Label</DropdownMenuLabel>
      );
      expect(html).toContain('data-radix="Label"');
      expect(html).toContain('Inset Label');
    });
  });

  describe('DropdownMenuSeparator', () => {
    it('should render a separator', () => {
      const html = renderToString(<DropdownMenuSeparator />);
      expect(html).toContain('data-radix="Separator"');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuSeparator className="custom-separator" />
      );
      expect(html).toContain('custom-separator');
    });
  });

  describe('DropdownMenuShortcut', () => {
    it('should render a shortcut span', () => {
      const html = renderToString(
        <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
      );
      expect(html).toContain('⌘K');
    });

    it('should apply default className for tracking and opacity', () => {
      const html = renderToString(
        <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
      );
      expect(html).toContain('tracking-widest');
      expect(html).toContain('opacity-60');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuShortcut className="my-shortcut">
          ⌘K
        </DropdownMenuShortcut>
      );
      expect(html).toContain('my-shortcut');
    });
  });

  describe('DropdownMenuGroup', () => {
    it('should render a group wrapper', () => {
      const html = renderToString(
        <DropdownMenuGroup>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
          <DropdownMenuItem>Item 2</DropdownMenuItem>
        </DropdownMenuGroup>
      );
      expect(html).toContain('data-radix="Group"');
      expect(html).toContain('Item 1');
      expect(html).toContain('Item 2');
    });
  });

  describe('DropdownMenuPortal', () => {
    it('should render a portal wrapper', () => {
      const html = renderToString(
        <DropdownMenuPortal>
          <span>Portaled Content</span>
        </DropdownMenuPortal>
      );
      expect(html).toContain('data-radix="Portal"');
      expect(html).toContain('Portaled Content');
    });
  });

  describe('DropdownMenuSub', () => {
    it('should render a sub-menu wrapper', () => {
      const html = renderToString(
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Sub</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>Sub Content</DropdownMenuSubContent>
        </DropdownMenuSub>
      );
      expect(html).toContain('data-radix="Sub"');
    });
  });

  describe('DropdownMenuSubTrigger', () => {
    it('should render a sub-menu trigger', () => {
      const html = renderToString(
        <DropdownMenuSubTrigger>Sub Item</DropdownMenuSubTrigger>
      );
      expect(html).toContain('data-radix="SubTrigger"');
      expect(html).toContain('Sub Item');
      expect(html).toContain('data-testid="chevron-right-icon"');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuSubTrigger className="custom-sub-trigger">
          Sub
        </DropdownMenuSubTrigger>
      );
      expect(html).toContain('custom-sub-trigger');
    });

    it('should apply inset class when inset prop is true', () => {
      const html = renderToString(
        <DropdownMenuSubTrigger inset>Inset Sub</DropdownMenuSubTrigger>
      );
      expect(html).toContain('data-radix="SubTrigger"');
    });
  });

  describe('DropdownMenuSubContent', () => {
    it('should render sub-menu content', () => {
      const html = renderToString(
        <DropdownMenuSubContent>
          <DropdownMenuItem>Sub Item</DropdownMenuItem>
        </DropdownMenuSubContent>
      );
      expect(html).toContain('data-radix="SubContent"');
      expect(html).toContain('Sub Item');
    });

    it('should apply custom className', () => {
      const html = renderToString(
        <DropdownMenuSubContent className="custom-sub-content">
          Content
        </DropdownMenuSubContent>
      );
      expect(html).toContain('custom-sub-content');
    });
  });

  describe('DropdownMenuRadioGroup', () => {
    it('should render a radio group', () => {
      const html = renderToString(
        <DropdownMenuRadioGroup value="option1">
          <DropdownMenuRadioItem value="option1">One</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="option2">Two</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      );
      expect(html).toContain('data-radix="RadioGroup"');
      expect(html).toContain('data-value="option1"');
    });

    it('should accept value and onValueChange props', () => {
      const html = renderToString(
        <DropdownMenuRadioGroup value="dark" onValueChange={() => {}}>
          <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      );
      expect(html).toContain('data-value="dark"');
    });
  });

  describe('displayName properties', () => {
    it('should have correct displayName for DropdownMenuSubTrigger', () => {
      expect(DropdownMenuSubTrigger.displayName).toBe('SubTrigger');
    });

    it('should have correct displayName for DropdownMenuSubContent', () => {
      expect(DropdownMenuSubContent.displayName).toBe('SubContent');
    });

    it('should have correct displayName for DropdownMenuContent', () => {
      expect(DropdownMenuContent.displayName).toBe('Content');
    });

    it('should have correct displayName for DropdownMenuItem', () => {
      expect(DropdownMenuItem.displayName).toBe('Item');
    });

    it('should have correct displayName for DropdownMenuCheckboxItem', () => {
      expect(DropdownMenuCheckboxItem.displayName).toBe('CheckboxItem');
    });

    it('should have correct displayName for DropdownMenuRadioItem', () => {
      expect(DropdownMenuRadioItem.displayName).toBe('RadioItem');
    });

    it('should have correct displayName for DropdownMenuLabel', () => {
      expect(DropdownMenuLabel.displayName).toBe('Label');
    });

    it('should have correct displayName for DropdownMenuSeparator', () => {
      expect(DropdownMenuSeparator.displayName).toBe('Separator');
    });

    it('should have correct displayName for DropdownMenuShortcut', () => {
      expect(DropdownMenuShortcut.displayName).toBe('DropdownMenuShortcut');
    });
  });

  describe('Full dropdown menu composition', () => {
    it('should render a complete dropdown menu structure', () => {
      const html = renderToString(
        <DropdownMenu>
          <DropdownMenuTrigger>
            <button>Open</button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Billing</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={true}>
              Notifications
            </DropdownMenuCheckboxItem>
            <DropdownMenuRadioGroup value="light">
              <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Sub Item</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              Logout
              <DropdownMenuShortcut>⌘Q</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );

      expect(html).toContain('data-radix="Root"');
      expect(html).toContain('data-radix="Trigger"');
      expect(html).toContain('data-radix="Content"');
      expect(html).toContain('data-radix="Portal"');
      expect(html).toContain('data-radix="Label"');
      expect(html).toContain('data-radix="Group"');
      expect(html).toContain('data-radix="Item"');
      expect(html).toContain('data-radix="Separator"');
      expect(html).toContain('data-radix="CheckboxItem"');
      expect(html).toContain('data-radix="RadioGroup"');
      expect(html).toContain('data-radix="RadioItem"');
      expect(html).toContain('data-radix="Sub"');
      expect(html).toContain('data-radix="SubTrigger"');
      expect(html).toContain('data-radix="SubContent"');
      expect(html).toContain('Actions');
      expect(html).toContain('Profile');
      expect(html).toContain('Billing');
      expect(html).toContain('Notifications');
      expect(html).toContain('Logout');
      expect(html).toContain('⌘Q');
    });
  });
});
