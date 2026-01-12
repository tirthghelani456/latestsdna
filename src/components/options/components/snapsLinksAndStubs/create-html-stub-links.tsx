/* eslint-disable no-nested-ternary */
import { useState, useEffect } from 'react';
import { Box, Checkbox, FormControl, FormControlLabel, FormGroup, IconButton, InputAdornment, styled, Switch, Typography } from '@material-ui/core';
import { InfoOutlined } from '@material-ui/icons';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { SdInput } from 'src/shared/components/sd-input';
import InfoIcon from '@mui/icons-material/Info';
import { darkSecondary } from 'src/colors';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const CreateHtmlStubLinks = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData, isTransferEnable }: any) => {
  const [isHtmlStubLinks, setIsHtmlStubLinks] = useState(data?.value === 'true');
  const [isCreateStubs, setIsCreateStubs] = useState(input?.stubLinkRetentionEnabled?.value === 'true');
  const [stubsDays, setStubsDays] = useState(input?.stubLinkRetentionDays?.value !== '0' ? input?.stubLinkRetentionDays?.value : '');
  const [htmlStubLinksInfoOpen, handleOpenHtmlStubLinksInfo, handleCloseHtmlStubLinksInfo] = useDialog();
  const [hostnamePortInfoOpen, handleOpenHostnamePortInfo, handleCloseHostnamePortInfo] = useDialog();
  const [htmlStubLinksOpen, handleOpenHtmlStubLinks, handleCloseHtmlStubLinks] = useDialog();
  const [port, setPort] = useState(input?.hyperLinkIpPort?.value !== '0' ? input?.hyperLinkIpPort?.value : '');
  const [deleteSourceOpen, handleOpenDeleteSource, handleCloseDeleteSource] = useDialog();
  const portRegex = /^(http|https):\/\//i;

  const isSaveChangeDisableOrNot = !!(isHtmlStubLinks ? !!(port) : true);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value, isDisable: isSaveChangeDisableOrNot } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value, isDisable: isSaveChangeDisableOrNot }]);
    }
  };

  useEffect(() => {
    if (isHtmlStubLinks !== (data?.value === 'true') && isHtmlStubLinks && port?.length && !port.match(portRegex)) {
      if (isCreateStubs && stubsDays <= 0) {
        handleChangeData(true);
      } else {
        handleChangeData(false);
      }
    } else if (isHtmlStubLinks !== (data?.value === 'true') && !isHtmlStubLinks) {
      handleChangeData(false);
    } else if (port !== input?.hyperLinkIpPort?.value && port?.length && !port.match(portRegex)) {
      if (isCreateStubs && stubsDays <= 0) {
        handleChangeData(true);
      } else {
        handleChangeData(false);
      }
    } else if (isCreateStubs && stubsDays !== input?.stubLinkRetentionDays?.value && port?.length && !port.match(portRegex)) {
      if (isCreateStubs && stubsDays <= 0) {
        handleChangeData(true);
      } else {
        handleChangeData(false);
      }
    } else if ((isCreateStubs.toString() !== (input?.stubLinkRetentionEnabled?.value)) && port?.length && !port.match(portRegex)) {
      if (isCreateStubs && stubsDays <= 0) {
        handleChangeData(true);
      } else {
        handleChangeData(false);
      }
    } else {
      handleChangeData(true);
    }
  }, [isHtmlStubLinks, port, isCreateStubs, stubsDays]);

  const handleConfirmHtmlStubLinks = () => {
    setIsHtmlStubLinks(!isHtmlStubLinks);
    handleCloseHtmlStubLinks();
  };

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        createHyperlinkEnable: `${isHtmlStubLinks}`,
        createHyperlinkIpPort: isHtmlStubLinks ? `${port}` : '0',
        stubLinkRetentionEnabled: isHtmlStubLinks ? `${isCreateStubs}` : 'false',
        stubLinkRetentionDays: isHtmlStubLinks ? `${!isCreateStubs ? '0' : stubsDays}` : '0'
      };
      // if (!isHtmlStubLinks) {
      //   delete optionData?.createHyperlinkIpPort;
      //   delete optionData?.stubLinkRetentionEnabled;
      //   delete optionData?.stubLinkRetentionDays;
      // }
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Create HTML Stub Links

          <IconButton onClick={handleOpenHtmlStubLinksInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Replaces source file after transfer with an HTML stub enabling user initiated retrievals</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isHtmlStubLinks}
            data-testid="stubLinkEnable"
            onChange={(e) => {
              if (isTransferEnable) {
                if (e.target.checked) {
                  handleOpenDeleteSource();
                  setIsHtmlStubLinks(false);
                } else {
                  setIsHtmlStubLinks(e.target.checked);
                }
              } else if (e.target.checked) {
                handleOpenHtmlStubLinks();
              } else {
                setIsHtmlStubLinks(e.target.checked);
              }
              // if (e.target.checked) {
              //   handleOpenHtmlStubLinks();
              // } else {
              //   setIsHtmlStubLinks(false);
              // }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will replace source files with HTML stubs</Typography>
        </Box>
        {
          isHtmlStubLinks && (
            <>
              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                  <FormControlLabel
                    label="Enter hostname/IP address and port number to be used to create the stub URL:"
                    labelPlacement="top"
                    sx={{ ml: 0, alignItems: 'baseline' }}
                    control={(
                      <FormControl
                        sx={{ ml: '10px' }} variant="outlined" fullWidth
                      >
                        <SdInput
                          variant="outlined"
                    // disabled={!isMultipleStream}
                          error={isHtmlStubLinks && (!port?.length || port.match(portRegex))}
                          helperText={isHtmlStubLinks && !port?.length ? 'This field is required' : (port.match(portRegex)) ? 'Please enter a url without "http://" or "https://"' : ''}
                          spellCheck={false}
                          size="small"
                          id="count"
                          data-testid="stubLinkIPPort"
                          value={port}
                          onChange={(e) => setPort(e.target.value)}
                          placeholder="<hostname:443>"
                          FormHelperTextProps={{ style: { position: 'unset', display: 'flex', alignSelf: 'end' } }}
                          InputProps={{
                            sx: { mt: '5px', pr: '0px' },
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton onClick={handleOpenHostnamePortInfo}>
                                  <InfoIcon sx={{ color: darkSecondary.main }} />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </FormControl>
              )}
                  />
                </Box>
              </FormGroup>

              <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '10px', ml: '10px' }}>
                <FormControlLabel
                  label="Create stubs after:"
                  control={(
                    <Checkbox
                      disabled={!isHtmlStubLinks}
                      checked={isCreateStubs}
                      data-testid="createStubs"
                      onChange={(e) => {
                        setIsCreateStubs(e.target.checked);
                        if (!e.target.checked) {
                          setStubsDays('0');
                        }
                      }}
                    />
  )}
                />
                <SdInput
                  disabled={(!isHtmlStubLinks || (isHtmlStubLinks && !isCreateStubs))}
                  variant="outlined"
                  value={stubsDays}
                  data-testid="stubsDays"
                  error={(!stubsDays && isHtmlStubLinks && isCreateStubs) || (isCreateStubs && +stubsDays <= 0)}
                  helperText={(!stubsDays && isHtmlStubLinks && (isCreateStubs ? 'This Field is required' : '')) || (isHtmlStubLinks && isCreateStubs && +stubsDays === 0 ? 'Must be greater than 0' : '')}
                  onChange={(e) => {
                    if (e.target.value && !!((e.target.value).match(/^[\d]+$/g))) {
                      setStubsDays(e.target.value);
                    } else if (!e.target.value) {
                      setStubsDays(e.target.value);
                    }
                  }}
                  InputProps={{
                    endAdornment: <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>day(s)</InputAdornment>
                  }}
                />
              </FormGroup>
            </>
          )
        }
      </Box>
      <ConfirmationDialog
        message="HTML stub files are smaller byte sized HTML files that can optionally be left behind on a source file-system. They provide a way to reclaim space and provide end users an easy way to self recall data.\nAfter a file has been successfully transferred, the original source file is replaced with an HTML stub file. When a user browses the source location, instead of missing files, they will see a familiar folder structure. Users can then click on the HTML file and initiate a restore of a single file, directory or the entire dataset."
        open={htmlStubLinksInfoOpen}
        onCancel={handleCloseHtmlStubLinksInfo}
      />
      <ConfirmationDialog
        message="The default hostname of the server will be used by default but it can be over-ridden with this option"
        open={hostnamePortInfoOpen}
        onCancel={handleCloseHostnamePortInfo}
      />
      <ConfirmationDialog
        message="Enabling this option will cause the original file to be deleted and replaced with a stub. Are you sure?"
        onCancel={handleCloseHtmlStubLinks}
        onConfirm={handleConfirmHtmlStubLinks}
        open={htmlStubLinksOpen}
        cancelText="No"
        confirmText="Yes"
        cancelBtnColor="error"
        cancelVariant="contained"
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />

      <ConfirmationDialog
        message="To enable HTML stub link you must disable the 'delete source' option."
        onCancel={handleCloseDeleteSource}
        onConfirm={handleCloseDeleteSource}
        open={deleteSourceOpen}
        cancelText=""
        confirmText="Ok"
        cancelBtnColor=""
        cancelVariant=""
        confirmBtncolor="success"
        confirmVariant="contained"
        title="Warning"
        variant="warning"
      />
    </SectionDiv>
  );
};

export default CreateHtmlStubLinks;
