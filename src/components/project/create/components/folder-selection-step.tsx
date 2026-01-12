/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button, Grid } from '@material-ui/core';
import { useState } from 'react';
import { useRouterBlocker } from 'src/hooks/use-router-blocker';
import { canAddFolders } from 'src/shared/utils/can-add-folder';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import useToast from 'src/hooks/use-toast';
import { ProjectSourceAndTarget } from '../../project-source-and-target';

interface IFolderSelectionStep {
  defaultData: any,
  backStep: any;
  nextStep: any;
  setIsSavechanges: (id: boolean) => void
}

export const FolderSelectionStep = (props: IFolderSelectionStep) => {
  const { defaultData, backStep, nextStep, setIsSavechanges } = props;
  const [fireAction, setFireAction] = useState(null);
  const ConfirmationBlockerDialog = useRouterBlocker({ when: Boolean(defaultData?.jobName) });
  const [sources, setSources] = useState([]);
  const [targets, setTargets] = useState([]);
  const [diskCache, setDiskCache] = useState([]);
  const [folderWarningModel, setFolderWarningModel] = useState(false);
  const [error, setError] = useState('');
  const [isCsvFolderBrowse, setCsvFolderBrowse] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();

  const handleNextStep = () => {
    // if (sources.length > 0) {
    const existingPaths = sources?.map((item) => item.path);
    const { result, msg } = canAddFolders(existingPaths, targets, 'target');
    if (result || isCsvFolderBrowse) {
      setFireAction(() => 'getRes');
      setIsSavechanges(false);
    } else {
      setFolderWarningModel(true);
      setError(msg);
    }
    // }
  };

  return (
    <>
      <Toast />
      <Grid
        container
        direction="row"
        justifyContent="start"
        alignItems="flex-start"
      >
        <Grid item xs={12}>
          <ProjectSourceAndTarget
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
            setCsvFolderBrowse={setCsvFolderBrowse}
            setSources={setSources}
            setTargets={setTargets}
            setIsSavechanges={setIsSavechanges}
            setDiskCache={setDiskCache}
            handleToastOpen={handleToastOpen}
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
