import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from './Input';
import { Text, Animated } from 'react-native';

jest.useFakeTimers();

jest.spyOn(Animated, 'timing').mockImplementation(() => ({
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
} as any));

describe('Input component', () => {
  it('renders correctly with label', async () => {
    const { getByText } = await render(<Input label="Test Label" />);
    expect(getByText('Test Label')).toBeTruthy();
  });

  it('shows error message if provided', async () => {
    const { getByText } = await render(<Input label="Test" error="Invalid input" />);
    expect(getByText('Invalid input')).toBeTruthy();
  });

  it('calls onFocus and onBlur', async () => {
    const onFocusMock = jest.fn();
    const onBlurMock = jest.fn();
    const { getByDisplayValue } = await render(
      <Input label="Test" value="test value" onFocus={onFocusMock} onBlur={onBlurMock} />
    );

    const input = getByDisplayValue('test value');
    fireEvent(input, 'focus');
    expect(onFocusMock).toHaveBeenCalledTimes(1);

    fireEvent(input, 'blur');
    expect(onBlurMock).toHaveBeenCalledTimes(1);
  });

});
