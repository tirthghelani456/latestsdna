import { Box, Button, FormControl, FormControlLabel, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import React, { useState, useEffect, useContext } from 'react';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { ProjectContext } from 'src/contexts/project-context';
import { useDialog } from 'src/hooks/use-dialog';
import { SdInput } from 'src/shared/components/sd-input';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
const Scripting = ({ data, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isScripting, setIsScripting] = useState(!!data?.value?.length);
  const [openSelectSource, setOpenSelectSource] = useState<boolean>(false);
  const [scriptingInfoOpen, handleOpenScriptingInfo, handleCloseScriptingInfo] = useDialog();
  const [inputValue, setInputValue] = useState((data?.value?.length && data?.value !== '') ? data?.value : null);
  const { project } = useContext(ProjectContext);

  const isSaveChangeDisableOrNot = !!(isScripting ? !!inputValue : true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isScripting !== (!!data?.value?.length) && inputValue) {
      handleChangeData(false);
    } else if ((inputValue !== data?.value) && inputValue) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isScripting, inputValue]);

  useEffect(() => {
    if (isSaveChangesClicked && inputValue) {
      const optionData = {
        scriptingFolder: isScripting ? `${inputValue}` : '',
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Scripting

          <IconButton onClick={handleOpenScriptingInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Allows pre or post scripts to be run before or after each job</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="scriptingEnable" checked={isScripting} onChange={(event) => {
              setInputValue(data?.value);
              setIsScripting(() => event.target.checked);
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will execute scripts specified in the directory</Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
          <FormControlLabel
            label="Directory: "
            labelPlacement="start"
            sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%', mr: '10px', flexGrow: 1 }}
            control={(
              <FormControl sx={{ width: '100%', ml: '10px' }} disabled={!isScripting}>
                <SdInput variant="outlined" data-testid="scriptingDirectory" helperText={isScripting && (!inputValue ? 'Directory is required' : '')} error={!inputValue && isScripting} disabled={!isScripting} value={isScripting ? inputValue : ''} onChange={(e) => setInputValue(e.target.value)} spellCheck={false} size="small" placeholder="Browse through the directory to add scripting" />
              </FormControl>
            )}
          />
          <Button
            variant="outlined"
            disabled={!isScripting}
            onClick={() => setOpenSelectSource(true)}
            data-testid="scriptingBrowse"
          >
            Browse
          </Button>
        </Box>
      </Box>
      <ConfirmationDialog
        message="Scripting allows for pre and post scripts to be run before or after every job. Scripts should be located in the specified directory.\nScripts should be named with a specific convention for pre-scripts and post-scripts.\nFollow this naming convention for pre-scripts: Name any pre-scripts with a preceding “s_”. The job will automatically run any scripts with this convention in alphabetical order before the job run.\nFollow this naming convention for post-scripts:
      Name any post-scripts with a preceding “e_”.
      The job will automatically run any scripts with this convention in alphabetical order after the job run.\nNOTE: Anytime during the execution process, if the return status is non-successful (exit code nonzero), the job will fail, and the next step will not be run.\nAs an example, if any of the pre-scripts fail, the archive will not run, and the job status will report “Pre-Script Failed” as the status. If the job fails, the post-scripting will not run. If any of the post-scripts fail, then the job will report “Post-Script Failed”."
        open={scriptingInfoOpen}
        onCancel={handleCloseScriptingInfo}
      />
      {openSelectSource && (
      <FolderSelectSingle
        targetValue=""
        onSubmit={(newFolder: string) => {
          if (newFolder) {
            setInputValue(newFolder);
          }
          setOpenSelectSource(false);
        }}
        pathParts={[]}
        clientMachine={project?.clientmachineId}
        open={openSelectSource}
        onClose={() => setOpenSelectSource(() => false)}
      />
      )}
    </SectionDiv>
  );
};

export default Scripting;
