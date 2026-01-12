import { useState, useEffect, useContext } from 'react';
import type { FC } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button } from '@material-ui/core';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { ProjectSourceAndTarget } from 'src/components/project/project-source-and-target';
import { canAddFolders } from 'src/shared/utils/can-add-folder';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { AvidProjectSourceAndTarget } from 'src/components/project/create/components/avid-project-source-and-target';
import { ProjectContext } from 'src/contexts/project-context';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import useToast from 'src/hooks/use-toast';
import { SdButtonGroup } from 'src/shared/components/sd-json-button-group';
import gtm from '../lib/gtm';

export const ProjectSummary: FC = () => {
  const { jobGuid } = useParams();

  const [projectSourceAndTargetAction, setProjectSourceAndTargetAction] = useState(null);
  const [sources, setSources] = useState([]);
  const [targets, setTargets] = useState([]);
  const [folderWarningModel, setFolderWarningModel] = useState(false);
  const [error, setError] = useState('');
  const { project } = useContext(ProjectContext);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const [jsonData, setJsonData] = useState(null);
  const [isCsvFolderBrowse, setCsvFolderBrowse] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  const handleSaveButton = () => {
    if ((project?.multiJobProjectType !== '') && ['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER']?.includes(project?.multiJobProjectType)) {
      setProjectSourceAndTargetAction(() => 'save');
    } else {
      const existingPaths = sources?.map((item) => item.path);
      const { result, msg } = canAddFolders(existingPaths, targets, 'target');
      if (result || isCsvFolderBrowse) {
        setProjectSourceAndTargetAction(() => 'save');
      } else {
        setFolderWarningModel(true);
        setError(msg);
      }
    }
  };

  const getPayload = (payload) => {
    setJsonData(payload);
  };

  return (
    <SdPageContainer sx={{ paddingBottom: '0px' }}>
      <Toast />
      {
        ((project?.multiJobProjectType !== '') && (['AVIDEODMEDIA', 'AVIDPROJECT', 'AVIDPROJECTFOLDER', 'DISKTODISK']?.includes(project?.multiJobProjectType))) ? (
          <AvidProjectSourceAndTarget
            // defaultData={defaultData}
            jobGuid={jobGuid}
            resetFireAction={() => setProjectSourceAndTargetAction(null)}
            // clientMachineId={defaultData.dataManager?.clientguid}
            // isAddMode
            fireAction={projectSourceAndTargetAction}
            // getSaveResponse={(res) => {
            //   setFireAction(() => null);
            //   if (res !== null) {
            //     nextStep(res);
            //   }
            // }}
            // setSources={setSources}
            // setTargets={setTargets}
            // setIsSavechanges={setIsSavechanges}
            isDuplicate
            getPayload={getPayload}
            getJsonDataClick={() => setShowJsonPayload('get')}
          />
        ) : (
          <ProjectSourceAndTarget
            fireAction={projectSourceAndTargetAction}
            resetFireAction={() => setProjectSourceAndTargetAction(null)}
            jobGuid={jobGuid}
            setSources={setSources}
            setTargets={setTargets}
            isDuplicate
            getPayload={getPayload}
            getJsonDataClick={() => setShowJsonPayload('get')}
            setCsvFolderBrowse={setCsvFolderBrowse}
            handleToastOpen={handleToastOpen}
          />
        )
      }

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '20px',
          position: 'sticky',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'black',
          padding: '20px 0px'
        }}
      >
        <Button variant="text" onClick={() => setProjectSourceAndTargetAction(() => 'reset')}>
          Reset
        </Button>

        {/* <Button variant="contained" onClick={() => handleSaveButton()}>
          Save
        </Button> */}
        <SdButtonGroup
          variant="contained" onClick={() => handleSaveButton()}
          label="Save"
          handleJsonClick={() => { setProjectSourceAndTargetAction('reqBody'); setShowJsonPayload('save'); }}
        />
      </Box>
      <ConfirmationDialog
        message={error}
        onCancel={() => setFolderWarningModel(false)}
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

      {showJsonPyload?.length > 0 && (
      <SdShowJsonDialog
        open={showJsonPyload?.length > 0}
        handleClose={() => setShowJsonPayload('')}
        data={[
          {
            ...(showJsonPyload === 'save' ? { jsonData: { jsonData } } : {}),
            url: showJsonPyload === 'get' ? `/wildfly/loadJobSource/${jobGuid}` : '/wildfly/saveFolderOptions',
            swaggerLink: showJsonPyload === 'get' ? '/wildfly/getWildflyLoadjobsourceJobguid' : '/wildfly/postWildflySavefolderoptions'
          }
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </SdPageContainer>
  );
};
