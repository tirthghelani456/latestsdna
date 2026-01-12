/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Tab, Tabs } from '@mui/material';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdPageHeader } from 'src/shared/components/sd-page-header';

const tabs = [
  {
    href: '/dashboard/storage/tape/tape-devices',
    label: 'Tape Devices',
  },
  {
    href: '/dashboard/storage/tape/all-tapes',
    label: 'All Tapes',
  },
  {
    href: '/dashboard/storage/tape/tape-alerts',
    label: 'Tape Alerts',
  },
];

export const Tape = () => {
  const location: any = useLocation();

  return (

    <>
      <SdPageHeader
        header="Tape Connectivity & Management"
      />
      <Box sx={{ display: 'flex', flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
        <Tabs
          allowScrollButtonsMobile
          sx={{ pl: '24px' }}
          value={tabs.findIndex((tab) => tab.href === location.pathname)}
          variant="scrollable"
        >
          {
            tabs?.map((item) => (
              <Tab
                component={Link}
                key={`tab-${item.label}`}
                label={item.label}
                to={item.href}
                style={{ marginRight: '16px' }}
              />
            ))
          }
        </Tabs>
      </Box>
      <SdPageContainer sx={{ display: 'flex', flexDirection: 'row', padding: '0px', maxHeight: 'calc(100vh - 160px)', height: 'calc(100vh - 160px)' }}>
        <Box sx={{ display: 'flex', width: '100%', overflow: 'auto' }}>
          <Outlet />
        </Box>

      </SdPageContainer>
    </>
  );
};
