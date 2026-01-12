/* eslint-disable no-nested-ternary */
import React, { useState, useEffect, useContext } from 'react';
import { Box, FormControl, FormControlLabel, FormGroup, IconButton, MenuItem, Select, styled, Switch, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';
import { ProjectContext } from 'src/contexts/project-context';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

export const ChecksumValues = [{ value: '1', display: 'QuickHash' }, { value: '2', display: 'XXHash' },
  { value: '3', display: 'MD5Hash' },
  // { value: '4', display: 'C4Hash' }
];

const ltoChecksumValues = [{ value: '2', display: 'XXHash' },
  { value: '3', display: 'MD5Hash' }];

const ComputeChecksum = ({ data, input, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [computeChecksumInfoOpen, handleOpenComputeChecksumInfo, handleCloseComputeChecksumInfo] = useDialog();
  const [checksumOpen, handleOpenChecksum, handleCloseChecksum] = useDialog();
  const [preventDisableOpen, handleOpenPreventDisable, handleClosePreventDisable] = useDialog();
  const [isComputeChecksum, setIsComputeChecksum] = useState(!!(data?.value === 'true'));
  const [checksumDropdown, setChecksumDropdown] = useState(input?.value);
  const { project } = useContext(ProjectContext);

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (`${checksumDropdown}` !== input?.value) {
      handleChangeData(false);
    } else if (isComputeChecksum !== (data?.value === 'true')) { handleChangeData(false); } else {
      handleChangeData(true);
    }
  }, [isComputeChecksum, checksumDropdown]);

  const handleConfirmComputeChecksum = () => {
    setIsComputeChecksum(!isComputeChecksum);
    if (!isComputeChecksum) {
      setChecksumDropdown(input?.value);
    }
    handleCloseChecksum();
  };

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        computeChecksumEnabled: `${isComputeChecksum}`,
        computeChecksumLevel: `${isComputeChecksum ? checksumDropdown : 0}`,
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  useEffect(() => {
    if (checksumDropdown === '0') {
      if (isComputeChecksum !== (data?.value === 'true')) {
        setChecksumDropdown('2');
      }
    }

    // if ([47, 48]?.includes(project?.projectTypeId)) setChecksumDropdown('3');
  }, [isComputeChecksum]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Compute Checksum

          <IconButton onClick={handleOpenComputeChecksumInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Computes a hash or checksum for every file</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch
            color="success"
            checked={isComputeChecksum}
            data-testid="computeChecksumEnable"
            onChange={(e) => {
              if (e.target.checked) {
                handleOpenChecksum();
              } else if (!['Index']?.includes(project?.projectPrefix)) {
                handleOpenPreventDisable();
                setIsComputeChecksum(true);
              } else {
                setChecksumDropdown('0');
                setIsComputeChecksum(false);
              }
            }}
          />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will enable a checksum to be computed</Typography>
        </Box>

        <FormGroup sx={{ display: 'flex', flexDirection: 'row', mt: '18px' }}>
          <FormControlLabel
            label="Checksum method:"
            labelPlacement="start"
            sx={{ ml: 0, whiteSpace: 'nowrap', width: '100%' }}
            control={(
              <FormControl disabled={!isComputeChecksum} sx={{ ml: '12px', width: '100%' }}>
                <Select fullWidth size="small" data-testid="checksumMethod" value={(isComputeChecksum && checksumDropdown === '0') ? '2' : (checksumDropdown)} onChange={(e) => setChecksumDropdown(e.target.value)}>
                  <MenuItem disabled value="">Checksum method</MenuItem>
                  {
                    [47, 48]?.includes(project?.projectTypeId) ? (
                      ltoChecksumValues?.map((item) => (
                        <MenuItem value={item.value} data-testid={`checksum-${item?.display}`}>{item.display}</MenuItem>
                      ))
                    )
                      : ChecksumValues?.map((item) => (
                        <MenuItem value={item.value} data-testid={`checksum-${item?.display}`}>{item.display}</MenuItem>
                      ))
                  }
                </Select>
              </FormControl>
            )}
          />
        </FormGroup>
      </Box>
      <ConfirmationDialog
        message="A hash can be generated for any file or object that has been transfered or indexed. This hash is stored with the catalog metadata of the file.\nOne of three file signatures can be selected: Quick Hash: A partial file hash computed using 1 MB of the header, 1 MB of footer and file size. Applicable for Index Only jobs. MD5: A complete hash of the file using the MD5 algorithm. xxHash: A complete hash of the file using the xxHash algorithm.\nNOTE: For object targets, the hash is generated based on what each cloud provider supports.\nThe following should be considered when selecting a hash: Hashing can result in an addition to computing resources and an extra load on any system. Hashing will also prolong indexing jobs. Since hashes are computed in parallel when transferring data, it will have less of an impact in transfer jobs.\nKeep the following in mind when selecting the hash in different scenarios:
      + Quick hash provides the best balance in indexing jobs if a hash is required. It is computed by hashing the first 1 MB and last 1 MB of the file along with the file size. However, it is not as precise as doing a full hash (MD5, xxHash) and must not be relied upon for media deletions or 3rd party exchange reports.
      + xxHash is the fastest full hash and quickly becoming a de-facto standard for hashing data. However, if you are looking to compare hashes, a number of applications only provide support for MD5.
      + MD5 is the most accepted hashing algorithm albeit it is not the fastest or the safest."
        open={computeChecksumInfoOpen}
        onCancel={handleCloseComputeChecksumInfo}
      />
      <ConfirmationDialog
        message="Computing hashes and checksum can increase system load, index and/or transfer time. Are you sure?"
        onCancel={handleCloseChecksum}
        onConfirm={handleConfirmComputeChecksum}
        open={checksumOpen}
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
        message="You cannot disable the checksum for this job."
        onCancel={handleClosePreventDisable}
        onConfirm={handleClosePreventDisable}
        open={preventDisableOpen}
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

export default ComputeChecksum;
