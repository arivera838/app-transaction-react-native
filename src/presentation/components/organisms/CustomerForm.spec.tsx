import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { CustomerForm } from './CustomerForm';
import { Animated } from 'react-native';

jest.useFakeTimers();

jest.spyOn(Animated, 'timing').mockImplementation(() => ({
  start: jest.fn(),
  stop: jest.fn(),
  reset: jest.fn(),
} as any));

describe('CustomerForm component', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it('renders instructions and fields correctly', async () => {
    const { getByText, getByTestId } = await render(
      <CustomerForm onSubmit={mockOnSubmit} />
    );

    expect(getByText('Personal Information')).toBeTruthy();
    expect(getByText('Please provide your details to complete the purchase.')).toBeTruthy();
    expect(getByTestId('full-name-input')).toBeTruthy();
    expect(getByTestId('email-input')).toBeTruthy();
  });

  it('populates fields with initialData', async () => {
    const initialData = {
      fullName: 'Jane Doe',
      email: 'jane@example.com',
    };
    const { getByTestId } = await render(
      <CustomerForm onSubmit={mockOnSubmit} initialData={initialData} />
    );

    expect(getByTestId('full-name-input').props.value).toBe('Jane Doe');
    expect(getByTestId('email-input').props.value).toBe('jane@example.com');
  });

  it('shows validation errors for invalid inputs', async () => {
    const { getByTestId, getByText } = await render(
      <CustomerForm onSubmit={mockOnSubmit} />
    );

    const fullNameInput = getByTestId('full-name-input');
    const emailInput = getByTestId('email-input');
    const continueBtn = getByTestId('continue-button');

    await act(async () => {
      fireEvent.changeText(fullNameInput, 'Jo'); // too short (required is min 3)
      fireEvent.changeText(emailInput, 'invalid-email');
    });

    await act(async () => {
      fireEvent.press(continueBtn);
    });

    await waitFor(() => {
      expect(getByText('Full name is required')).toBeTruthy();
      expect(getByText('Please enter a valid email address')).toBeTruthy();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('submits form when inputs are valid', async () => {
    const { getByTestId } = await render(
      <CustomerForm onSubmit={mockOnSubmit} />
    );

    const fullNameInput = getByTestId('full-name-input');
    const emailInput = getByTestId('email-input');
    const continueBtn = getByTestId('continue-button');

    await act(async () => {
      fireEvent.changeText(fullNameInput, 'Jane Doe');
      fireEvent.changeText(emailInput, 'jane@example.com');
    });

    await act(async () => {
      fireEvent.press(continueBtn);
    });

    await waitFor(() => {
      expect(mockOnSubmit.mock.calls[0][0]).toEqual(
        expect.objectContaining({
          fullName: 'Jane Doe',
          email: 'jane@example.com',
        })
      );
    });
  });
});
