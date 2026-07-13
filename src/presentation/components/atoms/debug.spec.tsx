import { render } from '@testing-library/react-native';
import React from 'react';
import { View } from 'react-native';

describe('log render', () => {
  it('logs', async () => {
    const result = await render(<View />);
    console.log(Object.keys(result));
  });
});
