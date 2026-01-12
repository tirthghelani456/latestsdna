import { useState, useEffect, useContext } from 'react';
import { Box, Button, Checkbox, FormControl, FormControlLabel, IconButton, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { FolderSelectSingle } from 'src/components/misc/folder-select-single';
import { SdInput } from 'src/shared/components/sd-input';
import { ProjectContext } from 'src/contexts/project-context';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const CreateSoftHardLinks = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const { project } = useContext(ProjectContext);
  const [isOptionCreateLinks, setIsOptionCreateLinks] = useState(data?.value === 'true');
  const [isProxiesCheckbox, setIsPoxiesCheckbox] = useState(input?.proxiesCheckbox?.value === 'true');
  const [linkTypeDropdown, setLinkTypeDropdown] = useState(input?.linkTypeDropdown?.value);
  const [sourceDir, setsourceDir] = useState(input?.sourceDir?.value);
  const [filterInput, setFilterInput] = useState(input?.filterInput?.value);
  const [softHardLinksInfoOpen, handleOpenSoftHardLinksInfo, handleCloseSoftHardLinksInfo] = useDialog();
  const [openSelectSource, setOpenSelectSource] = useState<boolean>(false);

  const isSaveChangeDisableOrNot = !!(isOptionCreateLinks ? !!(linkTypeDropdown && sourceDir && filterInput) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isOptionCreateLinks !== (data?.value === 'true')) {
      handleChangeData(false);
    } else if ((isOptionCreateLinks && ((isProxiesCheckbox !== (input?.proxiesCheckbox.value === 'true') || linkTypeDropdown !== input?.linkTypeDropdown.value || sourceDir !== input?.sourceDir.value || filterInput !== input?.filterInput.value) && linkTypeDropdown && sourceDir && filterInput))) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [linkTypeDropdown, sourceDir, filterInput, isProxiesCheckbox]);

  useEffect(() => {
    if (isSaveChangesClicked && sourceDir && filterInput) {
      const optionData = {
        jobOptionLinkCreationEnabled: `${isOptionCreateLinks}`,
        jobOptionLinkCreationType: `${isOptionCreateLinks === false ? '0' : linkTypeDropdown}`,
        jobOptionLinkCreateProxies: `${isOptionCreateLinks ? isProxiesCheckbox : false}`,
        jobOptionLinkSourceDir: `${sourceDir}`,
        jobOptionLinkFilter: `${filterInput}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Create Soft/Hard Links

          <IconButton onClick={handleOpenSoftHardLinksInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Create a soft or hard link of the source file to another folder for further processing after a source file has been processed</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column', rowGap: '5px' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isOptionCreateLinks}
            data-testid="softHardLinkEnable"
            onChange={(e) => {
              if (e.target.checked) {
                setIsPoxiesCheckbox(input?.proxiesCheckbox.value === 'true');
                setLinkTypeDropdown(input?.linkTypeDropdown.value);
                setsourceDir(input?.sourceDir?.value);
                setFilterInput(input?.filterInput?.value);
              } else {
                setIsOptionCreateLinks(false);
              }
              if (e.target.checked && input?.linkTypeDropdown.value === '0') {
                setLinkTypeDropdown('1');
              }
              if (!e.target.checked) {
                setLinkTypeDropdown('0');
              }
              if (!isOptionCreateLinks) {
                setIsOptionCreateLinks(e.target.checked);
              }
              if ((`${e.target.checked}` !== (data?.value)) && linkTypeDropdown && sourceDir && filterInput) {
                handleChangeData(false);
              }
              if ((`${e.target.checked}` === data?.value) && linkTypeDropdown && sourceDir && filterInput) {
                if (input?.linkTypeDropdown.value === '0') {
                  setLinkTypeDropdown('1');
                } else if (input?.linkTypeDropdown.value !== '0') {
                  setLinkTypeDropdown(input?.linkTypeDropdown.value);
                } else {
                  setLinkTypeDropdown('');
                }
                setIsPoxiesCheckbox(false);
                handleChangeData(true);
              } else {
                handleChangeData(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will create links</Typography>
        </Box>

        {
          isOptionCreateLinks && (
            <>
              <FormControlLabel
                label="Create links for proxy generation"
                control={(
                  <Checkbox
                    disabled={!isOptionCreateLinks}
                    data-testid="proxyGeneration"
                    checked={isProxiesCheckbox}
                    onChange={(event) => {
                      setIsPoxiesCheckbox(() => event.target.checked);
                    }}
                  />
                )}
                sx={{ mt: '12px' }}
              />

              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '24px' }}>
                <FormControlLabel
                  label="Select Link Type:"
                  labelPlacement="start"
                  sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                  control={(
                    <FormControl
                      disabled={!isOptionCreateLinks}
                      sx={{ ml: '12px', width: '100%' }}
                    >
                      <Select
                        size="small"
                        value={linkTypeDropdown}
                        data-testid="linkType"
                        onChange={(e) => setLinkTypeDropdown(e.target.value)}
                        disabled={!isOptionCreateLinks}
                      >
                        <MenuItem disabled value="">Select link type</MenuItem>
                        {
                          input?.linkTypeDropdown.constraints.split(',').map((item, index) => (
                            <MenuItem value={`${index + 1}`} data-testid={`link-type-${item}`} key={item}>{item}</MenuItem>
                          ))
                        }
                      </Select>
                    </FormControl>
                  )}
                />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '20px', mt: '10px' }}>
                <FormControlLabel
                  label="Select Directory:"
                  labelPlacement="start"
                  sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                  control={(
                    <FormControl
                      disabled={!isOptionCreateLinks}
                      sx={{ ml: '12px', width: '100%' }}
                    >
                      <SdInput
                        disabled={!isOptionCreateLinks}
                        variant="outlined"
                        data-testid="softHardDirectory"
                        value={sourceDir}
                        onChange={(event) => setsourceDir(() => event.target.value)}
                        error={!sourceDir && isOptionCreateLinks}
                        helperText={!sourceDir && isOptionCreateLinks ? 'Directory is required' : ''}
                        placeholder="Select the directory where links will be created"
                      />
                    </FormControl>
                  )}
                />

                <Button
                  variant="outlined"
                  disabled={!isOptionCreateLinks}
                  onClick={() => setOpenSelectSource(true)}
                  data-testid="softHardBrowse"
                >
                  Browse
                </Button>

                {openSelectSource && (
                <FolderSelectSingle
                  targetValue=""
                  onSubmit={(newFolder: string) => {
                    setsourceDir(newFolder);
                    setOpenSelectSource(false);
                  }}
                  pathParts={[]}
                  clientMachine={project?.clientmachineId}
                  open={openSelectSource} onClose={() => setOpenSelectSource(() => false)}
                />
                )}

              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
                <FormControlLabel
                  label="Include Only Filters:"
                  labelPlacement="start"
                  sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
                  control={(
                    <FormControl
                      disabled={!isOptionCreateLinks}
                      sx={{ ml: '12px', width: '100%' }}
                    >
                      <SdInput
                        disabled={!isOptionCreateLinks}
                        variant="outlined"
                        value={filterInput}
                        data-testid="softHardFilter"
                        onChange={(event) => setFilterInput(() => event.target.value)}
                        error={!filterInput && isOptionCreateLinks}
                        helperText={!filterInput && isOptionCreateLinks ? 'Filters is required' : ''}
                        placeholder="Add filters e.g. *.mov, *.docx"
                      />
                    </FormControl>
                  )}
                />
              </Box>
            </>
          )
        }
      </Box>
      <ConfirmationDialog
        message="Link creation creates a link (symlink/hardlink) in an alternate directory once a file has been successfully processed.
          Alternatively, the file can be moved to another directory. This can be useful to trigger watch folder based 3rd party applications like transcoding.\nLinks are created in a flat folder structure in the target directory specified."
        open={softHardLinksInfoOpen}
        onCancel={handleCloseSoftHardLinksInfo}
      />
    </SectionDiv>
  );
};

export default CreateSoftHardLinks;
