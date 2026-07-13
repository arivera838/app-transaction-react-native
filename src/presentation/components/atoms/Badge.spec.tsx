import React from 'react';
import { render } from '@testing-library/react-native';
import { Badge } from './Badge';

describe('Badge component', () => {
  it('renders neutral variant by default', async () => {
    const { getByText } = await render(<Badge label="Neutral Badge" />);
    expect(getByText('Neutral Badge')).toBeTruthy();
  });

  it('renders success variant', async () => {
    const { getByText } = await render(<Badge label="Success Badge" variant="success" />);
    expect(getByText('Success Badge')).toBeTruthy();
  });

  it('renders warning variant', async () => {
    const { getByText } = await render(<Badge label="Warning Badge" variant="warning" />);
    expect(getByText('Warning Badge')).toBeTruthy();
  });

  it('renders danger variant', async () => {
    const { getByText } = await render(<Badge label="Danger Badge" variant="danger" />);
    expect(getByText('Danger Badge')).toBeTruthy();
  });

  it('renders info variant', async () => {
    const { getByText } = await render(<Badge label="Info Badge" variant="info" />);
    expect(getByText('Info Badge')).toBeTruthy();
  });
});
