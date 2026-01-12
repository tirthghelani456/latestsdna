import React, { useEffect, useState } from 'react';
import { Box, FormControl, MenuItem, Select, styled, Typography } from '@material-ui/core';
import { useMounted } from 'src/hooks/use-mounted';
import { projectApi } from 'src/api/project';

const SectionDiv = styled('div')(
  (() => ({
    display: 'flex',
    padding: '14px 40px 16px',
    borderBottom: '1px solid #2A2F3C'
  }))
);

const Ownership = ({ data, setIsNewChangesGet, isNewChangesGet, isSaveChangesClicked,
  getData }: any) => {
  const [ownership, setOwnership] = useState({
    groups: [],
    users: []
  });
  const [ownershipData, setOwnershipData] = useState(data?.value);
  const mounted = useMounted();

  // api
  const getUserGroups = async () => {
    try {
      const owners = await projectApi.getUserGroups();

      if (mounted.current) {
        setOwnership(owners);
      }
    } catch (err) {
      console.error(err.message);
      if (mounted) {
        setOwnership({
          groups: [],
          users: []
        });
      }
    }
  };

  const handleChangeData = (value) => {
    if (isNewChangesGet.find((i) => i.name)) {
      setIsNewChangesGet(isNewChangesGet.map((i) => (i.name === data?.display ? { name: data?.display, value } : i)));
    } else {
      setIsNewChangesGet((pre) => [...pre, { name: data?.display, value }]);
    }
  };

  // lifecycle hooks
  useEffect(() => {
    if (data?.value !== ownershipData) {
      handleChangeData(false);
    } else {
      handleChangeData(true);
    }
  }, [ownershipData]);

  useEffect(() => {
    getUserGroups().catch(console.error);
  }, []);

  useEffect(() => {
    if (isSaveChangesClicked) {
      const optionData = {
        sdnaOwner: `${ownershipData}`
      };
      getData(optionData);
    }
  }, [isSaveChangesClicked]);

  return (
    <SectionDiv id={data?.key}>
      <Box sx={{ width: '45%', display: 'flex', flexDirection: 'column', pr: '16px' }}>
        <Typography variant="h6" fontWeight="500">DNAfabric Ownership</Typography>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="light">Specify DNAfabric user that will own the job</Typography>
      </Box>
      <Box sx={{ width: '55%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', mt: '10px' }}>
          <Typography variant="subtitle2" mr="10px" fontWeight="light" sx={{ whiteSpace: 'nowrap', width: '110px' }}>Select user: </Typography>

          <FormControl sx={{ width: '220px' }}>
            <Select size="small" value={ownershipData} onChange={(e) => setOwnershipData(e.target.value)} data-testid="ownership">
              <MenuItem disabled value="">users</MenuItem>
              {
                ownership.users.map((item) => (
                  <MenuItem value={item.username} data-testid={`${item?.username}-user-ownership`} sx={{ pl: '30px' }}>{item.username}</MenuItem>
                ))
              }
              <MenuItem disabled value="">groups</MenuItem>
              {
                ownership.groups.map((item) => (
                  <MenuItem value={item.groupname} data-testid={`${item?.groupname}-group-ownership`} sx={{ pl: '30px' }}>{item.groupname}</MenuItem>
                ))
              }
            </Select>
          </FormControl>
        </Box>
      </Box>
    </SectionDiv>
  );
};

export default Ownership;
