import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoPlaceholder } from './DemoPlaceholder';

describe('DemoPlaceholder', () => {
  it('carries the test id and says what will go there', () => {
    render(<DemoPlaceholder testId="xray-demo" label="X-Ray lens" />);
    const el = screen.getByTestId('xray-demo');
    expect(el).toHaveTextContent('X-Ray lens');
    expect(el).toHaveTextContent(/placeholder/i);
  });
});
