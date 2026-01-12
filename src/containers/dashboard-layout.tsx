import { useEffect, FC, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Container, useMediaQuery } from '@material-ui/core';
import type { Theme } from '@material-ui/core';
import { styled } from '@material-ui/core/styles';
import ErrorBoundary from 'src/components/error-boundary';
import WarningIcon from '@material-ui/icons/Warning';
import { projectApi } from 'src/api/project';
import { StorageService } from 'src/api/storage-service';
import { Footer } from '../components/footer';
import { DashboardSidebar } from '../components/dashboard-sidebar';
import { useSettings } from '../contexts/settings-context';

const DashboardLayoutRoot = styled('div')(
  ({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    height: '100%',
    paddingTop: 0
  })
);

const OutletContainer = styled('div')(
  () => ({
    flex: 1,
    width: '100%'
  })
);

const DashboardLayoutContent = styled('div')(
  () => ({
    display: 'flex',
    flexDirection: 'column',
    height: '100%'
  })
);

export const DashboardContainer = styled(Container)(
  ({ theme }) => ({
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    '@media (min-width: 1440px)': {
      paddingRight: theme.spacing(10),
      paddingLeft: theme.spacing(10),
      maxWidth: '2000px'
    }
  })
);

export const DashboardLayout: FC = () => {
  const mdDown = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));
  const { settings, saveSettings } = useSettings();
  const [getliecenceExpireData, setGetLiecenceExpireData] = useState<any>({});

  const handlePinSidebar = (): void => {
    saveSettings({
      ...settings,
      pinSidebar: !settings.pinSidebar
    });
  };

  const getClientMachine = async (data) => {
    try {
      const result = await StorageService.getClientMachine();
      if (result && result?.length > 0) {
        if (localStorage.getItem('selectedClientMachine') && result?.length) {
          // setSelectedDataManager(localStorage.getItem('selectedClientMachine'));
        } else {
          // setSelectedDataManager(result[0]?.clientguid);
        }
        const matchData = data?.find((item) => (item?.clientGuid === localStorage.getItem('selectedClientMachine') ? localStorage.getItem('selectedClientMachine') : result[0]?.clientguid));
        setGetLiecenceExpireData(matchData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getLiecenceExpiration = async () => {
    try {
      const result = await projectApi.getClientExpiringData();
      getClientMachine((result?.data || []));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getLiecenceExpiration();
  }, []);

  return (
    <DashboardLayoutRoot>
      {!mdDown && (
        <DashboardSidebar
          onPin={handlePinSidebar}
          pinned={settings.pinSidebar}
          disabled={settings.disabled}
        />
      )}
      <DashboardLayoutContent
        sx={{
          backgroundColor: 'background.default',
          ml: {
            md: settings.pinSidebar ? '270px' : '73px'
          }
        }}
      >
        {getliecenceExpireData?.daysRemaining && getliecenceExpireData?.daysRemaining > 0 && (
        <Box className="static-banner" sx={{ background: getliecenceExpireData?.daysRemaining <= 7 ? '#B22222' : '#e57a1b' }}>
          <WarningIcon sx={{ color: '#d7d213' }} fontSize="small" />
          {' '}
          {' '}
          Your license will expire in
          {' '}
          {`${getliecenceExpireData?.daysRemaining || 0}`}
          {' '}
          days
        </Box>
        )}
        <DashboardContainer
          maxWidth="xl"
          disableGutters
        >
          <OutletContainer>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </OutletContainer>
          <Footer />
        </DashboardContainer>
      </DashboardLayoutContent>
    </DashboardLayoutRoot>
  );
};
