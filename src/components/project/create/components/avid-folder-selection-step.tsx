import { Button, Grid } from '@material-ui/core';
import { useState } from 'react';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { canAddFolders } from 'src/shared/utils/can-add-folder';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { AvidProjectSourceAndTarget } from './avid-project-source-and-target';

interface IFolderSelectionStep {
  defaultData: any,
  backStep: any;
  nextStep: any;
  setIsSavechanges: (id: boolean) => void
}

export const AvidFolderSelectionStep = (props: IFolderSelectionStep) => {
  const { defaultData, backStep, nextStep, setIsSavechanges } = props;
  const [fireAction, setFireAction] = useState(null);
  const ConfirmationBlockerDialog = useRouterBlocker({ when: Boolean(defaultData?.jobName) });
  const [sources, setSources] = useState([]);
  const [targets, setTargets] = useState([]);
  const [folderWarningModel, setFolderWarningModel] = useState(false);
  const [error, setError] = useState('');

  const handleNextStep = () => {
    if ([22].includes(defaultData?.workflowId)) {
      const existingPaths = sources?.map((item) => item.path);
      const newPath = targets?.map((i) => i?.path);
      const { result, msg } = canAddFolders(existingPaths, newPath, 'target');
      if (result) {
        setFireAction(() => 'getRes');
        //   setIsSavechanges(false);
      } else {
        setFolderWarningModel(true);
        setError(msg);
      }
    } else {
      setFireAction(() => 'getRes');
    }
  };

  return (
    <>
      <Grid
        container
        direction="row"
        justifyContent="start"
        alignItems="flex-start"
      >
        <Grid item xs={12}>
          <AvidProjectSourceAndTarget
            defaultData={defaultData}
            jobGuid=""
            clientMachineId={defaultData.dataManager?.clientguid}
            isAddMode
            fireAction={fireAction}
            getSaveResponse={(res) => {
              setFireAction(() => null);
              if (res !== null) {
                nextStep(res);
              }
            }}
            setSources={setSources}
            setTargets={setTargets}
            setIsSavechanges={setIsSavechanges}
          />
        </Grid>

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'end', mt: '24px', gap: '24px' }}>
          <Button data-testid="backFolderSelectionStep" variant="text" onClick={backStep}>Back</Button>
          <Button data-testid="submitFolderSelectionStep" onClick={() => handleNextStep()}>Next Step</Button>
        </Grid>
      </Grid>

      <ConfirmationDialog
        message={error}
        // onCancel={() => setFolderWarningModel(false)}
        open={folderWarningModel}
        // cancelText="Ok"
        confirmText="Ok"
        onConfirm={() => setFolderWarningModel(false)}
        // cancelBtnColor="primary"
        // cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        title="Folder Warning"
        variant="error"
      />

      <ConfirmationBlockerDialog />
    </>
  );
};
