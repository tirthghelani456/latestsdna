import { useEffect, useState, useCallback, useContext } from 'react';
import { Box, Tab, Tabs } from '@material-ui/core';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { StorageService } from 'src/api/storage-service';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ClientMachineInfoContext } from 'src/contexts/clients-machine-info-context';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { ClientMachineList } from './client-machine-list';
import { ReportedIpList } from './reported-ip';

const sortByClientId = (a, b) => {
  // converting to uppercase to have case-insensitive comparison
  const clientid1 = a.clientid;
  const clientid2 = b.clientid;

  let comparison = 0;

  if (clientid1 > clientid2) {
    comparison = 1;
  } else if (clientid1 < clientid2) {
    comparison = -1;
  }
  return comparison;
};

export const Clients = () => {
  const location: any = useLocation();
  const { selectedClientInfo, setSelectedClientInfo, setClientMachineInfo, isMachineUpdated } = useContext(ClientMachineInfoContext);
  const [sortedClientMachines, setSortedClientMachines] = useState([]);
  const [selectedClientMachineDesc, setSelectedClientMachineDesc] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const tabs = [
    {
      href: '/dashboard/dataManager/general-info',
      label: 'General Info',
    },
    {
      href: '/dashboard/dataManager/license-info',
      label: 'License Info',
    },
  ];

  useEffect(() => {
    setSelectedClientMachineDesc(localStorage.getItem('clientMachine'));
  }, [sortedClientMachines]);

  // api
  const getClientMachine = useCallback(async () => {
    setIsLoading(true);
    const result = await StorageService.getClientMachine();
    const sortedDataRes = result.sort(sortByClientId);
    setIsLoading(false);
    setSortedClientMachines(sortedDataRes);
    if (!localStorage.getItem('clientMachine') && sortedDataRes?.length) {
      localStorage.setItem('clientMachine', sortedDataRes[0]?.clientdesc);
    }
    setClientMachineInfo(sortedDataRes);
    setSelectedClientInfo((prev) => ({
      ...prev,
      clientdesc: localStorage.getItem('clientMachine')
        ? localStorage.getItem('clientMachine')
        : sortedDataRes[0]?.clientdesc,
    }));
  }, [localStorage.getItem('clientMachine')]);

  useEffect(() => {
    getClientMachine();
  }, [isMachineUpdated]);

  useEffect(() => {
    if (sortedClientMachines?.length) {
      // eslint-disable-next-line array-callback-return
      sortedClientMachines?.filter((item) => {
        if (item?.clientdesc === selectedClientMachineDesc) {
          setSelectedClientInfo({
            auto_lan_mappings: item?.auto_lan_mappings || '',
            clientdesc: item?.clientdesc || '',
            clientguid: item?.clientguid || '',
            defaultuser: item?.defaultuser || '',
            clientid: item?.clientid || '',
            clientname: item?.clientname || '',
            isenabled: item?.isenabled || '',
            opersystem: item?.opersystem || '',
            connected: item?.connected || '',
            ostype: item?.ostype || '',
            connected_ip: item?.connected_ip || '',
            version: item?.version || '',
            licenseexpires: item?.licenseexpires || '',
            portalfolder: item?.portalfolder || '',
            external_port: item?.external_port || '',
            user_mappings: item?.user_mappings || '',
            licensekey: item?.licensekey || '',
            owners: item?.owners || '',
            dnaltinstall: item?.dnaltinstall || '',
            quickinstall: item?.quickinstall || '',
            licensetype: item?.licensetype || '',
            emailnotification: item?.emailnotification || '',
            users: item?.users || [],
          });
        }
      });
    }
  }, [selectedClientMachineDesc, sortedClientMachines, isMachineUpdated]);

  return (
    <>
      <SdPageHeader header="Data Managers" />

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          justifyContent: 'space-between',
        }}
      >
        <Tabs
          allowScrollButtonsMobile
          sx={{ pl: '24px' }}
          value={tabs.findIndex((tab) => tab.href === location.pathname)}
          variant="scrollable"
        >
          {tabs?.map((item) => (
            <Tab
              component={Link}
              key={`tab-${item.label}`}
              label={item.label}
              to={item.href}
              style={{ marginRight: '16px' }}
            />
          ))}
        </Tabs>
      </Box>
      <SdPageContainer
        sx={{
          display: 'flex',
          flexDirection: 'row',
          padding: '0px',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', overflow: 'auto' }}>
          <Outlet />
        </Box>

        <Box display="flex" flexDirection="column">
          <Box height="60%">
            <ClientMachineList
              parentComponent="dataManager"
              clientMachine={sortedClientMachines}
              isLoading={isLoading}
              setSelectedClientMachineDesc={setSelectedClientMachineDesc}
              getClientMachine={getClientMachine}
            />
          </Box>
          <Box height="40%">
            <ReportedIpList selectedClientInfo={selectedClientInfo} isLoading={isLoading} />
          </Box>
        </Box>
      </SdPageContainer>
    </>
  );
};
