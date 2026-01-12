/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { AppBar, Box, MenuItem, Typography, styled } from '@material-ui/core';
import { useEffect, useState } from 'react';
import { darkBackground } from 'src/colors';
import { StorageService } from 'src/api/storage-service';
import { SdSelect } from 'src/shared/components/sd-select';
import { Checkbox } from '@mui/material';

interface IFilterTapes {
  filterTapes?: any,
  setFilterTapes?: (clientMachineDesc: object) => void,
}

const HiddenScrollDiv = styled('div')(
  () => ({
    overflow: 'auto',
    '&::-webkit-scrollbar': {
      width: 0
    },
  })
);

export const FilterTapeAlerts = (props: IFilterTapes) => {
  const { filterTapes, setFilterTapes } = props;
  const [dataManager, setDataManager] = useState([]);
  const [allModuleList, setAllModuleList] = useState([]);

  const moduleList = [
    { label: 'ARCHIVE', value: 'Archive' },
    { label: 'RESTORE', value: 'Restore' },
    { label: 'DUPLICATE', value: 'Duplicate' },
    { label: 'FORMAT', value: 'Format' },
    { label: 'BULK FORMAT', value: 'Bulk Format' },
    { label: 'MIGRATION', value: 'Migration' },
  ];

  const severityList = [
    { label: 'Informational', value: 'info' },
    { label: 'Warning', value: 'warning' },
    { label: 'Critical', value: 'critical' },
  ];

  const eventStatus = [
    { label: 'Read', value: 'read' },
    { label: 'Unread', value: 'unread' },
  ];

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getClientMachine();
        // const machinesWithTapes = result?.filter((i) => i?.dnaltinstall === 'true' && i?.clienttype === 'EVO');
        const machinesWithTapes = result?.filter((i) => i?.clienttype === 'EVO');
        setDataManager(machinesWithTapes);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const result = await StorageService.getTapeAlertsList({ hitsPerPage: 500 });
        setAllModuleList([...new Set(result?.lists?.map((e) => e?.module)?.filter((e) => e))]);
      } catch (error) {
        console.error(error);
      }
    })();
  }, []);

  return (
    <Box sx={{ display: 'flex', minWidth: '250px', flexDirection: 'column', backgroundColor: darkBackground.paper, height: '100%' }}>
      <HiddenScrollDiv sx={{ backgroundColor: '#1E212A', height: '100%' }}>
        <AppBar component="nav" position="sticky" sx={{ boxShadow: 'none' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', lineHeight: 'unset', p: '6px 24px', backgroundColor: 'rgba(80, 97, 118, 0.5)' }}>
            <Typography variant="subtitle1">
              Filter Alert
            </Typography>
          </Box>
          <Box>

            {/* Data Manager filter */}
            {/* <Box padding="10px 12px">
              <SdSelect
                multiple
                id="dataManager"
                name="dataManager"
                variant="outlined"
                size="small"
                placeholder="By Data Manager"
                value={filterTapes.clientName}
                renderValue={(selected: any) => (selected?.length === 0
                  ? <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300', opacity: 0.5 }}>By Data Manager</Typography>
                  : selected?.join(', '))}
                onChange={(e: any) => {
                  if (!e?.target?.value?.includes('all')) {
                    setFilterTapes({ ...filterTapes, clientName: e?.target?.value });
                  }
                }}
                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              >
                <MenuItem
                  value="all" key="all" onClick={() => {
                    if (!filterTapes?.clientName?.length) {
                      setFilterTapes({ ...filterTapes, clientName: dataManager?.map((e) => e?.clientdesc)?.filter((e) => e) });
                    } else {
                      setFilterTapes({ ...filterTapes, clientName: [] });
                    }
                  }}
                >
                  <Checkbox
                    sx={{ padding: '2px 6px 2px 0px' }}
                    checked={filterTapes?.clientName?.length === dataManager?.length}
                    indeterminate={filterTapes?.clientName?.length > 0 && filterTapes?.clientName?.length !== dataManager?.length}
                  />
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>Show All</Typography>
                </MenuItem>
                {dataManager?.length > 0 && dataManager?.map((element) => (
                  <MenuItem value={element.clientdesc}>
                    <Checkbox sx={{ padding: '2px 6px 2px 0px' }} checked={filterTapes?.clientName?.includes(element?.clientdesc)} />
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element.clientdesc}</Typography>
                  </MenuItem>
                ))}
              </SdSelect>
            </Box> */}

            {/* Module filter */}
            <Box padding="10px 12px">
              <SdSelect
                multiple
                label="Module"
                id="module"
                name="module"
                variant="outlined"
                size="small"
                placeholder="By Module"
                value={filterTapes.module}
                renderValue={(selected: any) => (selected?.length === 0
                  ? <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300', opacity: 0.5 }}>By Module</Typography>
                  // : moduleList?.map((e) => selected?.includes(e?.value) && e?.label)?.filter((e) => e)?.join(', '))}
                  : selected?.join(', '))}
                onChange={(e: any) => {
                  if (!e?.target?.value?.includes('all')) {
                    setFilterTapes({ ...filterTapes, module: e?.target?.value });
                  }
                }}
              >
                {allModuleList?.length > 0 && (
                <MenuItem
                  value="all" key="all" onClick={() => {
                    if (!filterTapes?.module?.length) {
                      setFilterTapes({ ...filterTapes, module: allModuleList });
                    } else {
                      setFilterTapes({ ...filterTapes, module: [] });
                    }
                  }}
                >
                  <Checkbox
                    sx={{ padding: '2px 6px 2px 0px' }}
                    checked={filterTapes?.module?.length === allModuleList?.length}
                    indeterminate={filterTapes?.module?.length > 0 && filterTapes?.module?.length !== allModuleList?.length}
                  />
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>Show All</Typography>
                </MenuItem>
                )}
                {/* {moduleList.map((element) => (
                  <MenuItem value={element?.value}>
                    <Checkbox sx={{ padding: '2px 6px 2px 0px' }} checked={filterTapes?.module?.includes(element?.value)} />
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element?.label}</Typography>
                  </MenuItem>
                ))} */}
                {allModuleList?.map((element) => (
                  <MenuItem value={element}>
                    <Checkbox sx={{ padding: '2px 6px 2px 0px' }} checked={filterTapes?.module?.includes(element)} />
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element}</Typography>
                  </MenuItem>
                ))}
              </SdSelect>
            </Box>

            {/* Severity filter */}
            <Box padding="10px 12px">
              <SdSelect
                multiple
                label="Severity"
                id="severity"
                name="severity"
                variant="outlined"
                size="small"
                placeholder="By Severity"
                value={filterTapes.severity}
                renderValue={(selected: any) => (selected?.length === 0
                  ? <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300', opacity: 0.5 }}>By Severity</Typography>
                  : severityList?.map((e) => selected?.includes(e?.value) && e?.label)?.filter((e) => e)?.join(', '))}
                onChange={(e: any) => {
                  if (!e?.target?.value?.includes('all')) {
                    setFilterTapes({ ...filterTapes, severity: e?.target?.value });
                  }
                }}
              >
                <MenuItem
                  value="all" key="all" onClick={() => {
                    if (!filterTapes?.severity?.length) {
                      setFilterTapes({ ...filterTapes, severity: severityList?.map((e) => e?.value)?.filter((e) => e) });
                    } else {
                      setFilterTapes({ ...filterTapes, severity: [] });
                    }
                  }}
                >
                  <Checkbox
                    sx={{ padding: '2px 6px 2px 0px' }}
                    checked={filterTapes?.severity?.length === severityList?.length}
                    indeterminate={filterTapes?.severity?.length > 0 && filterTapes?.severity?.length !== severityList?.length}
                  />
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>Show All</Typography>
                </MenuItem>
                {severityList.map((element) => (
                  <MenuItem value={element?.value}>
                    <Checkbox sx={{ padding: '2px 6px 2px 0px' }} checked={filterTapes?.severity?.includes(element?.value)} />
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{element?.label}</Typography>
                  </MenuItem>
                ))}
              </SdSelect>
            </Box>

            {/* Read status Filter */}
            <Box padding="10px 12px">
              <SdSelect
                multiple
                label="Read/Unread Alerts"
                id="readStatus"
                name="readStatus"
                variant="outlined"
                size="small"
                placeholder="By Read/Unread Alerts"
                value={filterTapes.readStatus}
                renderValue={(selected: any) => (selected?.length === 0
                  ? <Typography variant="subtitle2" color="white" sx={{ fontWeight: '300', opacity: 0.5 }}>By Read/Unread Alerts</Typography>
                  : eventStatus?.map((e) => selected?.includes(e?.value) && e?.label)?.filter((e) => e)?.join(', '))}
                onChange={(e: any) => {
                  if (!e?.target?.value?.includes('all')) {
                    setFilterTapes({ ...filterTapes, readStatus: e?.target?.value });
                  }
                }}
              >
                <MenuItem
                  value="all" key="all" onClick={() => {
                    if (!filterTapes?.readStatus?.length) {
                      setFilterTapes({ ...filterTapes, readStatus: ['read', 'unread'] });
                    } else {
                      setFilterTapes({ ...filterTapes, readStatus: [] });
                    }
                  }}
                >
                  <Checkbox
                    sx={{ padding: '2px 6px 2px 0px' }}
                    checked={filterTapes?.readStatus?.includes('read') && filterTapes?.readStatus?.includes('unread')}
                    indeterminate={filterTapes?.readStatus?.length === 1}
                  />
                  <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>Show All</Typography>
                </MenuItem>
                {eventStatus?.map((e) => (
                  <MenuItem value={e?.value} key={e?.value}>
                    <Checkbox sx={{ padding: '2px 6px 2px 0px' }} checked={filterTapes?.readStatus?.includes(e?.value)} />
                    <Typography variant="subtitle2" color="white" sx={{ fontWeight: '400' }}>{e?.label}</Typography>
                  </MenuItem>
                ))}
              </SdSelect>
            </Box>

          </Box>
        </AppBar>
      </HiddenScrollDiv>
    </Box>
  );
};
