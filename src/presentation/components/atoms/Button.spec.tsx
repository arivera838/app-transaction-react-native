import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from './Button';
import { Text } from 'react-native';

describe('Button component', () => {
  it('renders primary button correctly', async () => {
    const { getByText } = await render(<Button title="Primary" onPress={jest.fn()} />);
    expect(getByText('Primary')).toBeTruthy();
  });

  it('renders outline button correctly', async () => {
    const { getByText } = await render(<Button title="Outline" variant="outline" onPress={jest.fn()} />);
    expect(getByText('Outline')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const onPressMock = jest.fn();
    const { getByText } = await render(<Button title="Press me" onPress={onPressMock} />);
    fireEvent.press(getByText('Press me'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPressMock = jest.fn();
    const { getByText } = await render(<Button title="Disabled" disabled onPress={onPressMock} />);
    fireEvent.press(getByText('Disabled'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('shows loading indicator when loading is true', async () => {
    const { queryByText } = await render(<Button title="LoadingBtn" loading onPress={jest.fn()} />);
    expect(queryByText('LoadingBtn')).toBeNull(); // Text is hidden when loading
  });

  it('renders icon if provided', async () => {
    const icon = <Text testID="test-icon">Icon</Text>;
    const { getByTestId } = await render(<Button title="With Icon" icon={icon} onPress={jest.fn()} />);
    expect(getByTestId('test-icon')).toBeTruthy();
  });
  
  it('renders outline loading button correctly', async () => {
    const { queryByText } = await render(<Button title="OutlineLoad" variant="outline" loading onPress={jest.fn()} />);
    expect(queryByText('OutlineLoad')).toBeNull();
  });
});
