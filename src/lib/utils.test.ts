import { cn } from './utils';

describe('cn', () => {
  it('should return an empty string when no inputs are provided', () => {
    expect(cn()).toBe('');
  });

  it('should return a single class name', () => {
    expect(cn('btn')).toBe('btn');
  });

  it('should merge multiple class names', () => {
    expect(cn('btn', 'primary')).toBe('btn primary');
  });

  it('should handle conditional class names with objects', () => {
    expect(cn('btn', { primary: true, disabled: false })).toBe('btn primary');
  });

  it('should handle falsey values (null, undefined, false)', () => {
    expect(cn('btn', null, undefined, false, 'primary')).toBe('btn primary');
  });

  it('should handle arrays of class names', () => {
    expect(cn(['btn', 'primary'])).toBe('btn primary');
  });

  it('should handle nested arrays', () => {
    expect(cn(['btn', ['primary', 'large']])).toBe('btn primary large');
  });

  it('should merge tailwind classes and resolve conflicts (last one wins)', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('should handle conflicting bg classes', () => {
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
  });

  it('should handle conflicting text size classes', () => {
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });

  it('should handle mixed conditional and conflicting classes', () => {
    const isActive = true;
    const isDisabled = false;
    expect(
      cn('btn', 'px-2', {
        'px-4': isActive,
        'opacity-50': isDisabled,
      })
    ).toBe('btn px-4');
  });

  it('should handle empty strings', () => {
    expect(cn('', 'btn', '')).toBe('btn');
  });

  it('should handle complex nested structures', () => {
    expect(
      cn('base', [
        'flex',
        { 'items-center': true },
        ['justify-between', { 'p-4': true }],
      ])
    ).toBe('base flex items-center justify-between p-4');
  });

  it('should not merge non-conflicting tailwind classes', () => {
    expect(cn('flex', 'items-center', 'justify-between')).toBe(
      'flex items-center justify-between'
    );
  });

  it('should handle margin conflicts', () => {
    expect(cn('m-2', 'm-4')).toBe('m-4');
    expect(cn('mt-2', 'mb-4')).toBe('mt-2 mb-4');
  });

  it('should handle string templates', () => {
    const size = 'lg';
    expect(cn(`btn-${size}`, 'primary')).toBe('btn-lg primary');
  });
});
