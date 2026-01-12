import React, { useState, useEffect } from 'react';
import { Box, IconButton, styled, Switch, Typography } from '@material-ui/core';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { InfoOutlined } from '@material-ui/icons';
import { useDialog } from 'src/hooks/use-dialog';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const PreservePermissions = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [preservePermissionsInfoOpen, handleOpenPreservePermissionsInfo, handleClosePreservePermissionsInfo] = useDialog();

  const [isChecked, setIsChecked] = useState(data?.value === 'true');
  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  useEffect(() => {
    if (isChecked !== (data?.value === 'true')) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [isChecked]);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        permissionsEnabled: `${isChecked}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500" sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          Preserve Permissions

          <IconButton onClick={handleOpenPreservePermissionsInfo}>
            <InfoOutlined sx={{ fontSize: '20px', color: '#506176' }} />
          </IconButton>
        </Typography>

        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Preserve source file permission as files are copied from source to the target.</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex' }}>
          <Switch checked={isChecked} data-testid="preservePermissionEnable" onChange={(e) => setIsChecked(e.target.checked)} color="success" />
          <Typography variant="subtitle2" ml="18px" fontWeight="light">Enabling this option will preserve permissions</Typography>
        </Box>
      </Box>
      <ConfirmationDialog
        message="As part of any job where files from a file-system source are copied to a target file-system or object store, DNAfabric can also extract and store permissions. These permissions are re-applied when files are restored back.\nNOTE: Permissions are stored when used with object extents as well. MAC Permissions: For Mac data managers, user/group permissions are stored and retrieved.\nLINUX Permissions: For Linux data managers, user/group and full ACL permissions are stored and retrieved"
        open={preservePermissionsInfoOpen}
        onCancel={handleClosePreservePermissionsInfo}
      />
    </SectionDiv>
  );
};

export default PreservePermissions;
