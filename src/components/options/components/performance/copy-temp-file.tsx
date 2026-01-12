import { useContext, useEffect, useState } from 'react';

import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, styled, Switch, Typography } from '@material-ui/core';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { SdInput } from 'src/shared/components/sd-input';
import { ProjectContext } from 'src/contexts/project-context';
import { darkDisabled } from 'src/colors';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);
const CopyTempFile = ({ data, input, isNewChangesGet, setIsNewChangesGet, isSaveChangesClicked, getData }: any) => {
  const [isFileToFirstCopied, setIsFileToFirstCopied] = useState(data?.value === 'true');
  const [alternativePath, setAlternativePath] = useState(input?.value);
  const [openSelectSource, setOpenSelectSource] = useState<boolean>(false);
  const [isCheckedAlternatePath, setIsCheckedAlternatePath] = useState<boolean>(!!input?.value?.length);
  const { project } = useContext(ProjectContext);

  const isSaveChangeDisableOrNot = !!(true);
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isCheckedAlternatePath && (alternativePath !== input?.value) && alternativePath?.length) {
      handleChangeData(false);
    } else if (isCheckedAlternatePath !== (!!input?.value?.length) && (isCheckedAlternatePath && alternativePath?.length)) {
      handleChangeData(false);
    } else if (isFileToFirstCopied && (isCheckedAlternatePath !== (!!input?.value?.length)) && (isCheckedAlternatePath ? alternativePath?.length : true)) {
      handleChangeData(false);
    } else if (isFileToFirstCopied !== (data?.value === 'true') && (isCheckedAlternatePath ? alternativePath?.length : true)) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [alternativePath, isFileToFirstCopied, isCheckedAlternatePath]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        useDiskCacheAlternate: (isFileToFirstCopied && isCheckedAlternatePath) ? `${alternativePath}` : '',
        useDiskCacheEnabled: `${isFileToFirstCopied}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id="use-disk-cache-enabled">
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">{data?.display}</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Write to a temp file on target</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success" data-testid="copyToTempEnable" checked={isFileToFirstCopied} onChange={(event) => {
              setAlternativePath(input?.value);
              setIsFileToFirstCopied(() => event.target.checked);
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will cause the file to first be copied to a temp file and renamed to the final file name</Typography>
        </Box>
        <FormGroup sx={{ mt: '10px' }}>
          <Box sx={{ display: 'flex', gap: '8px' }}>
            <FormControlLabel
            // label="Ensure the alternate path is on the same volume as the target as a move will be performed on the temp file"
              label="Use alternate cache path" control={(
                <Checkbox
                  disabled={!isFileToFirstCopied}
                  data-testid="copyToTempPath"
                  checked={isCheckedAlternatePath}
                  onChange={(event) => {
                    setIsCheckedAlternatePath(() => event.target.checked);
                  }}
                />
                )}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <FormControlLabel
              label=""
              sx={{ whiteSpace: 'nowrap', width: '100%', mr: '10px', flexGrow: 1 }}
              disabled={!isFileToFirstCopied}
              control={(
                <FormControl sx={{ width: '100%', ml: '10px' }} disabled={!isFileToFirstCopied}>
                  <SdInput
                    error={isFileToFirstCopied && isCheckedAlternatePath && !alternativePath}
                    disabled={(isFileToFirstCopied && (!isCheckedAlternatePath)) || (!isFileToFirstCopied)}
                    variant="outlined"
                    data-testid="coptToTemp"
                    helperText={isFileToFirstCopied && isCheckedAlternatePath && (alternativePath ? '' : 'Path is Required')}
                    value={alternativePath}
                    onChange={(e) => {
                      setAlternativePath(e.target.value);
                      if (!e.target.value?.length) setIsCheckedAlternatePath(false);
                    }}
                    spellCheck={false}
                    size="small"
                    placeholder="Browse through the directory to add scripting"
                  />
                </FormControl>
              )}
            />
            <Button
              variant="outlined"
              disabled={(isFileToFirstCopied && (!isCheckedAlternatePath)) || (!isFileToFirstCopied)}
              onClick={() => setOpenSelectSource(true)}
              data-testid="copyToTempBrowse"
            >
              Browse
            </Button>
          </Box>
          {/* <FormControlLabel
            label="Use an alternate location for temp files "
            labelPlacement="top"
            sx={{ ml: 0, alignItems: 'flex-start' }}
            control={(
              <FormControl fullWidth variant="outlined" disabled={!isFileToFirstCopied} sx={{ mt: '5px' }}>
                <OutlinedInput spellCheck={false} size="small" placeholder="Add the alternate path details" id="path-details" value={alternativePath} onChange={(e) => setAlternativePath(e.target.value)} />
              </FormControl>
            )}
          /> */}
        </FormGroup>
        <Typography variant="subtitle2" color={!isFileToFirstCopied ? darkDisabled.contrast : 'text.secondary'} sx={{ mt: '10px' }} fontWeight="light">The cache path must be on the same volume as the target</Typography>

        {openSelectSource && (
        <FolderSelectSingle
          targetValue=""
          onSubmit={(newFolder: string) => {
            if (newFolder) {
              setAlternativePath(newFolder);
            }
            setOpenSelectSource(false);
          }}
          pathParts={[]}
          clientMachine={project?.clientmachineId}
          open={openSelectSource}
          onClose={() => setOpenSelectSource(() => false)}
        />
        )}

      </Box>
    </SectionDiv>
  );
};

export default CopyTempFile;
