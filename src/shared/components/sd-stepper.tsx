import { Box, Typography } from '@material-ui/core';
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem
} from '@material-ui/lab';
import { Check } from '@material-ui/icons';

interface SdStep {
  content?: string;
  title: string;
  isCompleted?:boolean
  value?:string
}

interface ISdStepper {
  steps: SdStep[];
  currentStep: number;
  orientation?: 'vertical' | 'horizontal'
  jumpToStep?: (step) => void;
  setCurrStep?: (id: any) => void
}

const mapSteps = (
  steps: SdStep[],
  currentStep: number
): SdStep[] => steps.map((item, index) => {
  if ('isCompleted' in item
    ? item.isCompleted : currentStep > index) {
    return { ...item, value: 'complete' };
  }

  if (currentStep === index) {
    return { ...item, value: 'active' };
  }

  return { ...item, value: 'inactive' };
});

const getDotStyles = (value: string): Record<string, string> => {
  if (value === 'complete') {
    return {
      backgroundColor: 'primary.main',
      borderColor: 'primary.main'
    };
  }

  if (value === 'active') {
    return {
      borderColor: 'primary.main',
      color: 'primary.main'
    };
  }

  return {
    backgroundColor: 'inherit',
    borderColor: 'neutral.300',
    color: 'text.secondary'
  };
};

const getTextColor = (value: string): Record<string, string> => {
  if (value === 'complete') {
    return {
      title: 'textPrimary',
      content: 'textSecondary'
    };
  }

  if (value === 'active') {
    return {
      title: 'primary.main',
      content: 'textSecondary'
    };
  }

  return {
    title: 'text.disabled',
    content: 'text.disabled'
  };
};

export const SdStepper = (props: ISdStepper) => {
  const { steps, currentStep, orientation = 'vertical', jumpToStep, setCurrStep } = props;
  const mappedSteps = mapSteps(steps, currentStep);

  return (
    <Timeline
      sx={{
        flexDirection: orientation === 'vertical' ? 'column' : 'row',
        flexGrow: 'inherit',
        my: 0,
        p: 0
      }}
    >
      {mappedSteps.map((item, index) => (
        <Box
          key={item.title}
          sx={{
            display: 'flex',
            flex: 1,
            flexDirection: orientation === 'vertical' ? 'column' : 'row',
            alignItems: orientation === 'vertical' ? 'inherit' : 'center'
          }}
        >
          <TimelineItem
            sx={{
              alignItems: 'center',
              minHeight: 'auto',
              cursor: 'pointer',
              '&::before': {
                display: 'none'
              }
            }}
            onClick={() => {
              if (currentStep !== index) {
                jumpToStep(index);
                setCurrStep(index);
              }
            }}
          >
            <TimelineDot
              sx={{
                ...(getDotStyles(item.value)),
                alignItems: 'center',
                alignSelf: 'center',
                boxShadow: 'none',
                display: 'flex',
                flexShrink: 0,
                height: 36,
                justifyContent: 'center',
                m: 0,
                width: 36
              }}
              variant={
                (item.value === 'complete')
                  ? 'filled'
                  : 'outlined'
              }
            >
              {
                (item.value === 'active')
                  ? (
                    <Box
                      sx={{
                        backgroundColor: 'primary.main',
                        borderRadius: '50%',
                        height: 12,
                        width: 12
                      }}
                    />
                  )
                  : (item.value === 'complete') && <Check />
              }
            </TimelineDot>
            <TimelineContent
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                pr: 1
              }}
            >
              <Typography
                color={getTextColor(item.value).title}
                variant="overline"
              >
                {item.title}
              </Typography>
              <Typography
                color={getTextColor(item.value).content}
                variant="body2"
              >
                {item.content}
              </Typography>
            </TimelineContent>
          </TimelineItem>
          {mappedSteps.length > index + 1 && (
            <TimelineConnector
              sx={{
                backgroundColor: item.value === 'complete' ? 'primary.main' : 'neutral.200',
                height: orientation === 'vertical' ? 22 : 2,
                width: orientation === 'vertical' ? 2 : 22,
                my: orientation === 'vertical' ? 1 : 'inherit',
                ml: orientation === 'vertical' ? 2.25 : 0,
                mr: orientation === 'vertical' ? 0 : 1
              }}
            />
          )}
        </Box>
      ))}
    </Timeline>
  );
};
