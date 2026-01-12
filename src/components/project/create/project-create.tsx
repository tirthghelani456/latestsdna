/* eslint-disable no-nested-ternary */
import { Box, Button, Typography, useMediaQuery, useTheme } from '@material-ui/core';
import { FC, Reducer, useEffect, useReducer, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useMounted } from 'src/hooks/use-mounted';
import { projectApi } from 'src/api/project';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { lightNeutral } from 'src/colors';
import { SdStepper } from 'src/shared/components/sd-stepper';
import { ArrowBack } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { BasicStep } from './components/basic-step';
import { FolderSelectionStep } from './components/folder-selection-step';
import { SchedulingStep } from './components/scheduling-step';
import { RecommendedOptionStep } from './components/recommended-option-step';
import { ConfirmationStep } from './components/confirmation-step';
import { TapeSelectionStep } from './components/tape-selection';
import { AvidFolderSelectionStep } from './components/avid-folder-selection-step';

const activeStepReducer = (state: number, delta: number) => Math.min(Math.max(state + delta, 0), 5);

export const ProjectCreate: FC = () => {
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.up('lg'));

  const mounted = useMounted();
  const { workflow } = useParams();
  const workflowId = Number.parseInt(workflow, 10);
  const [isBlackPearlBucketSelection, setIsBlackPearlBucketSelection] = useState(false);
  const [steps, setSteps] = useState(
    [
      {
        title: 'Step 1',
        content: 'The Basics',
        componentName: 'BasicStep',
        isCompleted: false
      },
      ...(
        [24, 25, 32, 22]?.includes(workflowId) ? [
          {
            title: 'Step 2',
            content: 'Folder Selection',
            componentName: 'AvidFolderSelectionStep',
            isCompleted: false
          },
          {
            title: 'Step 3',
            content: 'Scheduling',
            componentName: 'SchedulingStep',
            isCompleted: false
          },
          {
            title: 'Step 4',
            content: 'Recommended Options',
            componentName: 'RecommendedOptionStep',
            isCompleted: false
          },
          {
            title: 'Step 5',
            content: 'Confirmation',
            componentName: 'ConfirmationStep',
            isCompleted: false
          }
        ] : []
      ),
      ...(
        [34, 35, 36, 37, 40, 41, 42]?.includes(workflowId) ? [
          {
            title: 'Step 2',
            content: 'Recommended Options',
            componentName: 'RecommendedOptionStep',
            isCompleted: false
          },
          {
            title: 'Step 3',
            content: 'Confirmation',
            componentName: 'ConfirmationStep',
            isCompleted: false
          }
        ] : []
      ),
      ...(
        ![24, 25, 32, 22, 34, 35, 36, 37, 40, 41, 42]?.includes(workflowId)
          ? ([33, 38, 39, 43]?.includes(workflowId) ? [
            {
              title: 'Step 2',
              content: 'Tape Selection',
              componentName: 'TapeSelectionStep',
              isCompleted: false
            },
          ] : [
            {
              title: 'Step 2',
              content: 'Folder Selection',
              componentName: 'FolderSelectionStep',
              isCompleted: false
            },
          ]) : []
      ),
      ...(
        ![24, 25, 32, 22, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43]?.includes(workflowId)
          ? ([33]?.includes(workflowId) ? [
            {
              title: 'Step 3',
              content: 'Folder Selection',
              componentName: 'FolderSelectionStep',
              isCompleted: false
            },
          ] : [
            {
              title: 'Step 3',
              content: 'Scheduling',
              componentName: 'SchedulingStep',
              isCompleted: false
            },
          ]) : []
      ),
      ...(
        ![24, 25, 32, 22, 34, 35, 36, 37, 40, 41, 42, 43]?.includes(workflowId)
          ? ([33]?.includes(workflowId) ? [
            {
              title: 'Step 4',
              content: 'Scheduling',
              componentName: 'SchedulingStep',
              isCompleted: false
            },
          ] : []) : []
      ),
      ...(
        ![24, 25, 32, 22, 34, 35, 36, 37, 40, 41, 42]?.includes(workflowId)
          ? ([1, 2, 3, 4, 5, 6, 7, 8, 9, 17, 19, 10, 20, 21, 23, 45].includes(workflowId) ? [
            {
              title: 'Step 4',
              content: workflowId === 10 ? 'Duplication Analysis Algorithm' : 'Recommended Options',
              componentName: 'RecommendedOptionStep',
              isCompleted: false
            },
            {
              title: 'Step 5',
              content: 'Confirmation',
              componentName: 'ConfirmationStep',
              isCompleted: false
            }
          ] : [33].includes(workflowId) ? [
            {
              title: 'Step 5',
              content: 'Recommended Options',
              componentName: 'RecommendedOptionStep',
              isCompleted: false
            },
            {
              title: 'Step 6',
              content: 'Confirmation',
              componentName: 'ConfirmationStep',
              isCompleted: false
            }
          ] : [
            ...([38, 39, 43]?.includes(workflowId) ? [
              {
                title: 'Step 3',
                content: 'Recommended Options',
                componentName: 'RecommendedOptionStep',
                isCompleted: false
              },
            ] : []),
            {
              title: [38, 39, 43]?.includes(workflowId) ? 'Step 4' : 'Step 5',
              content: 'Confirmation',
              componentName: 'ConfirmationStep',
              isCompleted: false
            }
          ]) : []
      )
    ]
  );

  const [activeStep, dispatchActiveStep] = useReducer<Reducer<number, number>>(activeStepReducer, 0);
  const [createReqState, setCreateReqState] = useState({ workflowId, isDirtyCreateFlow: false, jobType: '' } as any);
  const [isSaveChanges, setIsSavechanges] = useState(false);
  const [currStep, setCurrStep] = useState(activeStep);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [allTags, setAllTags] = useState([]);

  const getProjectWorkflows = async () => {
    try {
      const result = await projectApi.getProjectWorkflows();
      const { name, projectTypeId } = result.find((type: any) => type.id === workflowId);

      if (mounted.current) setCreateReqState((prevRes: any) => ({ ...prevRes, ...{ jobType: name, projectTypeId }, }));
    } catch (err) {
      if (mounted.current) setCreateReqState((prevRes: any) => ({ ...prevRes, ...{ jobType: '' }, }));
    }
  };
  const jumpToStep = (step : number) => {
    if (steps[step]?.isCompleted) {
      if (!isSaveChanges) {
        if (activeStep > step) {
          dispatchActiveStep(-1 * Math.abs(activeStep - step));
        }
        if (activeStep < step) {
          dispatchActiveStep(1 * Math.abs(activeStep - step));
        }
      } else {
        setOpenConfirmDialog(true);
      }
    }
  };

  const backStep = () => {
    setCreateReqState((prevRes: any) => ({ ...prevRes, isDirtyCreateFlow: activeStep < (steps.length - 1) }));
    dispatchActiveStep(-1);
  };

  const nextStep = (res: any) => {
    const checkValidations = steps.map((v:any, index) => {
      if (activeStep === index) {
        return { ...v, isCompleted: true };
      }
      return v;
    });
    setSteps(checkValidations);
    setCreateReqState((prevRes: any) => ({ ...prevRes, ...res, isDirtyCreateFlow: activeStep < (steps.length - 1) }));
    dispatchActiveStep(1);
  };

  useEffect(() => {
    getProjectWorkflows().catch(console.error);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await projectApi.getTagList();
        if (mounted.current) {
          setAllTags(res);
        }
      } catch (error) {
        console.error(error);
      }
    })();
  }, []);

  // render
  const renderForm = (step: number): any => {
    const { componentName } = steps[step];

    if (componentName === 'BasicStep') {
      return (
        <BasicStep
          defaultData={createReqState}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
          setIsBlackPearlBucketSelection={setIsBlackPearlBucketSelection}
        />
      );
    } if (componentName === 'FolderSelectionStep') {
      return (
        <FolderSelectionStep
          defaultData={createReqState}
          backStep={backStep}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
        />
      );
    } if (componentName === 'AvidFolderSelectionStep') {
      return (
        <AvidFolderSelectionStep
          defaultData={createReqState}
          backStep={backStep}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
        />
      );
    } if (componentName === 'TapeSelectionStep') {
      return (
        <TapeSelectionStep
          defaultData={createReqState}
          backStep={backStep}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
        />
      );
    } if (componentName === 'SchedulingStep') {
      return (
        <SchedulingStep
          defaultData={createReqState}
          backStep={backStep}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
        />
      );
    } if (componentName === 'RecommendedOptionStep') {
      return (
        <RecommendedOptionStep
          defaultData={createReqState}
          backStep={backStep}
          nextStep={nextStep}
          setIsSavechanges={setIsSavechanges}
          allTags={allTags}
        />
      );
    } if (componentName === 'ConfirmationStep') {
      return (
        <ConfirmationStep
          defaultData={createReqState}
          backStep={backStep}
        />
      );
    }

    return <></>;
  };

  useEffect(() => {
    const temp = steps?.map?.((e) => {
      if (e?.title === 'Step 2' && ![33, 34, 35, 36, 37, 38, 39, 41, 42, 43]?.includes(workflowId)) {
        return isBlackPearlBucketSelection ? { ...e, content: 'Bucket Selection' } : { ...e, content: 'Folder Selection' };
      }
      return e;
    });
    setSteps(temp);
  }, [isBlackPearlBucketSelection]);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'start',
          height: '100%',
          width: '100%'
        }}
      >
        <Button
          component={RouterLink}
          startIcon={<ArrowBack />}
          to="/dashboard/projects/create"
          variant="text"
          sx={{ p: '24px 24px 0px 24px' }}
        >
          Select Workflow
        </Button>

        {createReqState.jobType === '' ? (<ResourceUnavailable />) : (
          <>
            <SdPageHeader header={createReqState.jobType} />

            <SdPageContainer sx={{ display: 'flex', flexDirection: matches ? 'row' : 'column', p: '0px', height: 'calc(100vh - 178px)', maxHeight: 'calc(100vh - 178px)' }}>
              <Box
                sx={
                  matches ? {
                    my: '24px', pl: '32px', pr: '24px', width: '300px', flex: '0 0 300px', height: 'calc(100% - 48px)', maxHeight: 'calc(100% - 48px)', overflowY: 'auto', borderRight: `1px solid ${lightNeutral?.[700]}`
                  } : {
                    px: '24px', py: '8px', borderBottom: `1px solid ${lightNeutral?.[700]}`
                  }
                }
              >
                <SdStepper steps={steps} currentStep={activeStep} orientation={matches ? 'vertical' : 'horizontal'} jumpToStep={jumpToStep} setCurrStep={setCurrStep} />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, p: '24px', height: '100%', maxHeight: '100%', overflowY: 'auto' }}>
                <Typography variant="h5" sx={{ display: 'flex', pb: '16px' }}>{`${steps[activeStep].title}: ${steps[activeStep].content}`}</Typography>

                {renderForm(activeStep)}
              </Box>
            </SdPageContainer>
          </>
        )}
      </Box>
      <ConfirmationDialog
        message="You need to click on Next Step to reflect the revised changes.
        Would you like to continue without the changes made?"
        onCancel={() => {
          setOpenConfirmDialog(false);
        }}
        onConfirm={() => {
          setOpenConfirmDialog(false);
          if (steps[currStep]?.isCompleted) {
            if (activeStep > currStep) {
              dispatchActiveStep(-1 * Math.abs(activeStep - currStep));
            }
            if (activeStep < currStep) {
              dispatchActiveStep(1 * Math.abs(activeStep - currStep));
            }
          }
        }}
        open={openConfirmDialog}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </>
  );
};
