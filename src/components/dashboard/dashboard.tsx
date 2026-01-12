import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Helmet } from 'react-helmet-async';
import { Box, Button, Divider, Typography } from '@material-ui/core';
import { DashboardActiveListview } from 'src/components/dashboard/dashboard-active-listview';
import { DashboardAllStatsview } from 'src/components/dashboard/dashboard-all-statsview';
import { useLocation, useNavigate } from 'react-router-dom';
import useToast from 'src/hooks/use-toast';
import { ProjectsFilterStatusTabs } from './projects-filter-status-tabs';
import { ProjectsFilterListingTabs } from './project-filter-listing-tabs';
import { Plus as PlusIcon } from '../../icons/plus';
import { DashboardAllListview } from './dashboard-all-listview';
import { DashboardActiveStatsview } from './dashboard-active-statsview';
import { DashboardFailureListview } from './dashboard-failure-listview';
import { DashboardOverviewListview } from './dashboard-overview-listview';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure' | 'analysis';

interface Controller {
  statusView: StatusView;
  listingView: 'list' | 'stats' | string;
}

export const Dashboard: FC = () => {
  const { state, pathname }: { state?: any, pathname?: string } = useLocation();
  const navigate = useNavigate();
  const [controller, setController] = useState<Controller>({
    statusView: 'allJobs',
    listingView: 'list'
  });
  const [loading, setLoading] = useState(true);
  const { Toast, handleOpen: handleToastOpen, handleToastClose } = useToast();

  useEffect(() => {
    if (localStorage.getItem('dashboardPage') === 'failure') {
      setController({
        statusView: 'failure',
        listingView: 'list'
      });
    } else if (localStorage.getItem('dashboardPage') === 'analysis') {
      setController({
        statusView: 'analysis',
        listingView: 'list'
      });
    } else if (localStorage.getItem('dashboardPage') === 'active') {
      setController({
        statusView: 'activeJobs',
        listingView: localStorage.getItem('activeViewType') || 'list'
      });
    } else {
      setController({
        statusView: 'allJobs',
        listingView: localStorage.getItem('allViewType') || 'list'
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (state?.locator !== 'localNav') {
      if (pathname === '/dashboard/home/all') {
        localStorage.setItem('dashboardPage', 'all');
        setController({
          statusView: 'allJobs',
          listingView: localStorage.getItem('allViewType') || 'list'
        });
      } else if (pathname === '/dashboard/home/analysis') {
        localStorage.setItem('dashboardPage', 'analysis');
        setController({
          statusView: 'analysis',
          listingView: 'list'
        });
      } else if (pathname === '/dashboard/home/active') {
        localStorage.setItem('dashboardPage', 'active');
        setController({
          statusView: 'activeJobs',
          listingView: localStorage.getItem('activeViewType') || 'list'
        });
      } else if (pathname === '/dashboard/home/failure') {
        localStorage.setItem('dashboardPage', 'failure');
        setController({
          statusView: 'failure',
          listingView: 'list'
        });
      } else if (pathname === '/dashboard/home/analysis') {
        localStorage.setItem('dashboardPage', 'analysis');
        setController({
          statusView: 'analysis',
          listingView: 'list'
        });
      }
    }
  }, [pathname]);

  const handleStatusViewChange = (newStatusView: StatusView): void => {
    setController({
      ...controller,
      statusView: newStatusView
    });
  };

  const handleListingViewChange = (newListingView: 'list' | 'stats'): void => {
    setController({
      ...controller,
      listingView: newListingView
    });
  };

  return (
    <>
      <Toast />
      <Helmet>
        <title>Dashboard | DNAfabric</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          flexGrow: 1,
          width: '100%'
        }}
      >
        <Box sx={{ py: 3.4 }}>
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex'
            }}
          >
            <Typography
              color="textPrimary"
              variant="h3"
            >
              Dashboard
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              size="large"
              startIcon={<PlusIcon fontSize="small" />}
              variant="contained"
              onClick={() => {
                navigate('/dashboard/projects/create');
                localStorage.removeItem('workflowFilterSearch');
                localStorage.removeItem('selectedWorkflowTab');
              }}
            >
              Create Workflow
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between' }}>
            <ProjectsFilterStatusTabs
              disabled={loading}
              onStatusViewChange={handleStatusViewChange}
              statusView={controller.statusView}
            />
            {!['failure', 'analysis'].includes(controller.statusView)
              && (
                <ProjectsFilterListingTabs
                  disabled={loading}
                  onListingViewChange={handleListingViewChange}
                  listingView={controller.listingView}
                />
              )}
          </Box>

          <Divider sx={{ borderColor: '#7E7F86' }} />

          {controller.statusView === 'allJobs' && controller.listingView === 'list'
            && <DashboardAllListview setLoading={setLoading} handleToastOpen={handleToastOpen} handleToastClose={handleToastClose} />}

          {controller.statusView === 'allJobs' && controller.listingView === 'stats'
            && <DashboardAllStatsview />}

          {controller.statusView === 'activeJobs' && controller.listingView === 'list'
            && <DashboardActiveListview setLoading={setLoading} handleToastOpen={handleToastOpen} handleToastClose={handleToastClose} />}

          {controller.statusView === 'activeJobs' && controller.listingView === 'stats'
            && <DashboardActiveStatsview />}

          {controller.statusView === 'failure'
            && <DashboardFailureListview setLoading={setLoading} handleToastOpen={handleToastOpen} handleToastClose={handleToastClose} />}

          {controller.statusView === 'analysis'
            && <DashboardOverviewListview setLoading={setLoading} handleToastOpen={handleToastOpen} handleToastClose={handleToastClose} />}

        </Box>
      </Box>
    </>
  );
};
