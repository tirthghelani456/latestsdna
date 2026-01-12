import { useState } from 'react';
import type { FC, ReactNode } from 'react';
import PropTypes from 'prop-types';
import { Card, CardContent, Container, Grid } from '@material-ui/core';
import { SdStepper } from 'src/shared/components/sd-stepper';
import { WizardBusiness } from './wizard-business';
import { WizardConfirmation } from './wizard-confirmation';
import { WizardNotifications } from './wizard-notifications';
import { WizardProfile } from './wizard-profile';

interface WizardProps {
  orientation?: 'vertical' | 'horizontal';
}

interface Values {
  business: string;
  fullName: string;
  website: string;
  companyName: string;
  notifications: {
    newCompanySignups: boolean;
    newOrders: boolean;
    publishErrors: boolean;
  }
}

const steps = [
  {
    title: 'Step 1',
    content: 'Business'
  },
  {
    title: 'Step 2',
    content: 'Profile'
  },
  {
    title: 'Step 3',
    content: 'Business'
  },
  {
    title: 'Step 4',
    content: 'Confirmation'
  }
];

export const Wizard: FC<WizardProps> = (props) => {
  const { orientation } = props;
  const [currentStep, setCurrentStep] = useState(0);
  const [values, setValues] = useState<Values>({
    business: '',
    fullName: '',
    website: '',
    companyName: '',
    notifications: {
      newCompanySignups: true,
      newOrders: false,
      publishErrors: false
    }
  });

  const handleNextStep = (newValues: Record<string, any>): void => {
    setValues((prevValues) => ({ ...prevValues, ...newValues }));
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = (): void => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getContent = (): ReactNode => {
    if (currentStep === 0) {
      return (
        <WizardBusiness
          initialBusiness={values.business}
          onNextStep={handleNextStep}
        />
      );
    }

    if (currentStep === 1) {
      return (
        <WizardProfile
          initialValues={{
            fullName: values.fullName,
            website: values.website,
            companyName: values.companyName
          }}
          onNextStep={handleNextStep}
          onPreviousStep={handlePreviousStep}
        />
      );
    }

    if (currentStep === 2) {
      return (
        <WizardNotifications
          onNextStep={handleNextStep}
          onPreviousStep={handlePreviousStep}
          initialNotifications={values.notifications}
        />
      );
    }

    return (
      <WizardConfirmation
        onPreviousStep={handlePreviousStep}
        values={values}
      />
    );
  };

  return (
    <Card variant="outlined">
      {orientation === 'horizontal'
        ? (
          <CardContent>
            <Grid
              container
              spacing={3}
            >
              <Grid
                item
                md={4}
                xs={12}
              >
                <SdStepper
                  steps={steps}
                  currentStep={currentStep}
                />
              </Grid>
              <Grid
                item
                md={8}
                xs={12}
              >
                {getContent()}
              </Grid>
            </Grid>
          </CardContent>
        )
        : (
          <CardContent>
            <SdStepper
              currentStep={currentStep}
              orientation="horizontal"
              steps={steps}
            />
            <Container
              maxWidth="sm"
              sx={{ mt: 6 }}
            >
              {getContent()}
            </Container>
          </CardContent>
        )}
    </Card>
  );
};

Wizard.defaultProps = {
  orientation: 'horizontal'
};

Wizard.propTypes = {
  orientation: PropTypes.oneOf(['vertical', 'horizontal'])
};
