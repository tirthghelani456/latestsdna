import { Box, Checkbox, FormControlLabel, FormGroup, InputAdornment, MenuItem, OutlinedInput, Select, styled, Switch, Typography } from '@material-ui/core';
import { FormControl } from '@mui/material';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { ScrollIntoSectionById } from 'src/utils/scroll-into-section-by-id';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

export const DataStoreAndTransferQuotas = (props) => {
  const { selectedSectionId } = props;

  const [isMaximumDataWrittenInTimeFrame, setIsMaximumDataWrittenInTimeFrame] = useState(true);
  const [isMaximumDataReadInTimeFrame, setIsMaximumDataReadInTimeFrame] = useState(true);
  const [isMaximumFileWrittenInTimeFrame, setIsMaximumFileWrittenInTimeFrame] = useState(true);
  const [isMaximumFileReadInTimeFrame, setIsMaximumFileReadInTimeFrame] = useState(true);
  const [isMaximumFileScannedInTimeFrame, setIsMaximumFileScannedInTimeFrame] = useState(true);
  const [isDataFromAWS, setIsDataFromAws] = useState(true);
  const [isDataFromAZURE, setIsDataFromAZURE] = useState(true);

  useEffect(() => {
    ScrollIntoSectionById(selectedSectionId);
  }, [selectedSectionId]);

  return (
    <>
      <SectionDiv id="Data Write Quotas">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">Data Write Quotas</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the amount of data that can be written to the target in a certain window of time.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isMaximumDataWrittenInTimeFrame} onChange={(event) => setIsMaximumDataWrittenInTimeFrame(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Maximum data that can be written in a selected time frame</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
            <FormControl sx={{ width: '220px' }} variant="outlined">
              <OutlinedInput spellCheck={false} size="small" disabled={!isMaximumDataWrittenInTimeFrame} endAdornment={<InputAdornment position="end">GB</InputAdornment>} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Data count" id="data-count" />
            </FormControl>

            <FormControlLabel
              label="Per"
              labelPlacement="start"
              sx={{ ml: '28px', whiteSpace: 'nowrap', width: '140px' }}
              control={(
                <FormControl disabled={!isMaximumDataWrittenInTimeFrame} sx={{ ml: '12px', width: '100%' }}>
                  <Select size="small" displayEmpty defaultValue="" disabled={!isMaximumDataWrittenInTimeFrame}>
                    <MenuItem disabled value="">month</MenuItem>
                    <MenuItem value="day">day</MenuItem>
                    <MenuItem value="week">week</MenuItem>
                    <MenuItem value="month">month</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="Data Read Quotas">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">Data Read Quotas</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the amount of data that can be written to the target in a certain window of time.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isMaximumDataReadInTimeFrame} onChange={(event) => setIsMaximumDataReadInTimeFrame(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Maximum data that can be read in a selected time frame</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
            <FormControl sx={{ width: '220px' }} variant="outlined">
              <OutlinedInput spellCheck={false} size="small" disabled={!isMaximumDataReadInTimeFrame} endAdornment={<InputAdornment position="end">GB</InputAdornment>} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="Data count" id="data-count" />
            </FormControl>

            <FormControlLabel
              label="Per"
              labelPlacement="start"
              sx={{ ml: '28px', whiteSpace: 'nowrap', width: '140px' }}
              control={(
                <FormControl disabled={!isMaximumDataReadInTimeFrame} sx={{ ml: '12px', width: '100%' }}>
                  <Select size="small" displayEmpty defaultValue="" disabled={!isMaximumDataReadInTimeFrame}>
                    <MenuItem disabled value="">month</MenuItem>
                    <MenuItem value="day">day</MenuItem>
                    <MenuItem value="week">week</MenuItem>
                    <MenuItem value="month">month</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="File Count Write Quotas">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">File Count Write Quotas</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the number of files/objects that can be written to the target in a certain window of time.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isMaximumFileWrittenInTimeFrame} onChange={(event) => setIsMaximumFileWrittenInTimeFrame(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Maximum number of files that can be written in a selected time frame</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
            <FormControl sx={{ width: '220px' }} variant="outlined">
              <OutlinedInput spellCheck={false} size="small" disabled={!isMaximumFileWrittenInTimeFrame} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="File count" id="data-count" />
            </FormControl>

            <FormControlLabel
              label="Per"
              labelPlacement="start"
              sx={{ ml: '28px', whiteSpace: 'nowrap', width: '140px' }}
              control={(
                <FormControl disabled={!isMaximumFileWrittenInTimeFrame} sx={{ ml: '12px', width: '100%' }}>
                  <Select size="small" displayEmpty defaultValue="" disabled={!isMaximumFileWrittenInTimeFrame}>
                    <MenuItem disabled value="">month</MenuItem>
                    <MenuItem value="day">day</MenuItem>
                    <MenuItem value="week">week</MenuItem>
                    <MenuItem value="month">month</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="File Count Read Quotas">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">File Count Read Quotas</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the number of files/objects that can be read from the source in a certain window of time.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isMaximumFileReadInTimeFrame} onChange={(event) => setIsMaximumFileReadInTimeFrame(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Maximum number of files that can be read in a selected time frame</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
            <FormControl sx={{ width: '220px' }} variant="outlined">
              <OutlinedInput spellCheck={false} size="small" disabled={!isMaximumFileReadInTimeFrame} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="File count" id="data-count" />
            </FormControl>

            <FormControlLabel
              label="Per"
              labelPlacement="start"
              sx={{ ml: '28px', whiteSpace: 'nowrap', width: '140px' }}
              control={(
                <FormControl disabled={!isMaximumFileReadInTimeFrame} sx={{ ml: '12px', width: '100%' }}>
                  <Select size="small" displayEmpty defaultValue="" disabled={!isMaximumFileReadInTimeFrame}>
                    <MenuItem disabled value="">month</MenuItem>
                    <MenuItem value="day">day</MenuItem>
                    <MenuItem value="week">week</MenuItem>
                    <MenuItem value="month">month</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="Source Files Scan Count Quotas">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">Source Files Scan Count Quotas</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the number of files that can be scanned on the source (to determine file changes) in a certain window of time.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isMaximumFileScannedInTimeFrame} onChange={(event) => setIsMaximumFileScannedInTimeFrame(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Maximum number of files that can be scanned in a selected time frame</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
            <FormControl sx={{ width: '220px' }} variant="outlined">
              <OutlinedInput spellCheck={false} size="small" disabled={!isMaximumFileScannedInTimeFrame} inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }} placeholder="File count" id="data-count" />
            </FormControl>

            <FormControlLabel
              label="Per"
              labelPlacement="start"
              sx={{ ml: '28px', whiteSpace: 'nowrap', width: '140px' }}
              control={(
                <FormControl disabled={!isMaximumFileScannedInTimeFrame} sx={{ ml: '12px', width: '100%' }}>
                  <Select size="small" displayEmpty defaultValue="" disabled={!isMaximumFileScannedInTimeFrame}>
                    <MenuItem disabled value="">month</MenuItem>
                    <MenuItem value="day">day</MenuItem>
                    <MenuItem value="week">week</MenuItem>
                    <MenuItem value="month">month</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="AWS Data Retrievals">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">AWS Data Retrievals</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the type of retrievals allowed from AWS S3 Glacier/Glacier Deep.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={isDataFromAWS} onChange={(event) => setIsDataFromAws(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Data retrieval options from AWS tiers</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '18px' }}>
            <FormControlLabel label="Standard" control={(<Checkbox disabled={!isDataFromAWS} />)} />
            <FormControlLabel label="Bulk" control={(<Checkbox disabled={!isDataFromAWS} />)} />
            <FormControlLabel label="Expedited" control={(<Checkbox disabled={!isDataFromAWS} />)} />
          </FormGroup>
        </Box>
      </SectionDiv>

      <SectionDiv id="Azure Data Retrievals">
        <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
          <Typography variant="h6" fontWeight="500">Azure Data Retrievals</Typography>
          <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Limit the type of retrievals allowed from Azure Blob Archive.</Typography>
        </Box>
        <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex' }}>
            <Switch color="success" defaultChecked={!isDataFromAZURE} onChange={(event) => setIsDataFromAZURE(() => event.target.checked)} />
            <Typography variant="subtitle2" ml="18px" fontWeight="light">Data retrieval options from AZURE tiers</Typography>
          </Box>

          <FormGroup sx={{ display: 'flex', flexDirection: 'row', gap: '20px', mt: '18px' }}>
            <FormControlLabel label="Standard" control={(<Checkbox disabled={!isDataFromAZURE} />)} />
            <FormControlLabel label="High" control={(<Checkbox disabled={!isDataFromAZURE} />)} />
          </FormGroup>
        </Box>
      </SectionDiv>
    </>
  );
};

DataStoreAndTransferQuotas.propTypes = {
  selectedSectionId: PropTypes.string,
};
