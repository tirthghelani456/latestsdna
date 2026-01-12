import { useState, useEffect } from 'react';
import { Box, Checkbox, FormControl, FormControlLabel, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';

const SectionDiv = styled('div')(
  (() => ({
    // display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const DownloadResolution = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [isResolutionDownloaded, setIsResolutionDownloaded] = useState(data?.value === 'true');
  const [isDownloadOriginalChecked, setIsDownloadOriginalChecked] = useState(input?.checkboxSelection.value === 'true');
  const [selectResolution, setSelectResolution] = useState(input?.resolutionDropdown.value);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isResolutionDownloaded !== (data?.value === 'true')) {
      handleChangeData(false);
    } else if (isDownloadOriginalChecked !== (input?.checkboxSelection.value === 'true')) {
      handleChangeData(false);
    } else if (selectResolution !== input?.resolutionDropdown.value) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isResolutionDownloaded, isDownloadOriginalChecked, selectResolution]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        downloadFrameioResolutionEnabled: `${isResolutionDownloaded}`,
        downloadFrameioOriginal: `${isDownloadOriginalChecked}`,
        downloadFrameioResolution: `${selectResolution}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      {/* <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}> */}
      <Box sx={{ mb: '20px' }}>
        <Typography variant="h6" fontWeight="500">Download Frame.IO Resolution</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Download an alternative resolution of the file from Frame.IO</Typography>
      </Box>
      {/* <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}> */}
      <Box>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isResolutionDownloaded}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectResolution(input?.resolutionDropdown.value);
                setIsDownloadOriginalChecked(input?.checkboxSelection.value === 'true');
              } else {
                setIsResolutionDownloaded(false);
              }
              if (e.target.checked && selectResolution === '') {
                setSelectResolution(input?.resolutionDropdown.default);
              }
              if (!isResolutionDownloaded) {
                setIsResolutionDownloaded(e.target.checked);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will allow for an alternate resolution to be downloaded from Frame.IO</Typography>
        </Box>

        <FormControlLabel
          label="If selected resolution does not exist, download the orignal version of the file"
          control={
            (
              <Checkbox
                disabled={!isResolutionDownloaded}
                checked={isDownloadOriginalChecked}
                onChange={(e) => {
                  setIsDownloadOriginalChecked(e.target.checked);
                }}
              />
            )
          }
          sx={{ p: '20px 16px 0px' }}
        />

        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '24px' }}>
          <FormControlLabel
            label="Select Resolution:"
            labelPlacement="start"
            sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
            control={(
              <FormControl
                disabled={!isResolutionDownloaded}
                sx={{ ml: '12px', width: '100%' }}
              >
                <Select size="small" value={selectResolution} onChange={(e) => setSelectResolution(e.target.value)}>
                  {
                    input?.resolutionDropdown.constraints.split(',').map((item) => (
                      <MenuItem value={item} key={item}>{item}</MenuItem>
                    ))
                  }
                </Select>
              </FormControl>
            )}
          />
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default DownloadResolution;
