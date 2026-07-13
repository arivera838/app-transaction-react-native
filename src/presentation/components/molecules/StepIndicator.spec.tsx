import React from 'react';
import { render } from '@testing-library/react-native';
import { StepIndicator } from './StepIndicator';

describe('StepIndicator component', () => {
  it('renders correct number of steps and labels', async () => {
    const labels = ['Step 1', 'Step 2', 'Step 3'];
    const { getByText } = await render(
      <StepIndicator currentStep={1} totalSteps={3} labels={labels} />
    );

    expect(getByText('Step 1')).toBeTruthy();
    expect(getByText('Step 2')).toBeTruthy();
    expect(getByText('Step 3')).toBeTruthy();
  });

  it('renders checkmark for completed steps', async () => {
    const { getByText, queryByText } = await render(
      <StepIndicator currentStep={1} totalSteps={3} />
    );

    // Step index 0 (1st step) is completed (0 < currentStep 1)
    expect(getByText('✓')).toBeTruthy();

    // Step index 1 (2nd step) is active (1 === currentStep 1), renders number "2"
    expect(getByText('2')).toBeTruthy();

    // Step index 2 (3rd step) is pending (2 > currentStep 1), renders number "3"
    expect(getByText('3')).toBeTruthy();

    // The completed step should not render its number "1"
    expect(queryByText('1')).toBeNull();
  });
});
