import React from 'react';
import { render } from '@testing-library/react-native';
import { OnboardingTemplate } from './OnboardingTemplate';
import { Text } from 'react-native';

jest.mock('@presentation/components/molecules/StepIndicator', () => {
  const { Text } = require('react-native');
  return {
    StepIndicator: ({ currentStep }: any) => <Text>Step Indicator - Active: {currentStep}</Text>,
  };
});

describe('OnboardingTemplate component', () => {
  it('renders StepIndicator and children correctly', async () => {
    const { getByText } = await render(
      <OnboardingTemplate currentStep={1}>
        <Text>Template Child Content</Text>
      </OnboardingTemplate>
    );

    // currentStep 1 maps to uiStep = 0 (Math.max(0, 1 - 1))
    expect(getByText('Step Indicator - Active: 0')).toBeTruthy();
    expect(getByText('Template Child Content')).toBeTruthy();
  });

  it('calculates uiStep correctly for step 2', async () => {
    const { getByText } = await render(
      <OnboardingTemplate currentStep={2}>
        <Text>Template Child Content</Text>
      </OnboardingTemplate>
    );

    // currentStep 2 maps to uiStep = 1
    expect(getByText('Step Indicator - Active: 1')).toBeTruthy();
  });
});
