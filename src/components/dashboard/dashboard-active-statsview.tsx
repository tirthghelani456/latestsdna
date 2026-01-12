import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Card, CardContent, CardHeader, Divider, Grid } from '@material-ui/core';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { styled } from '@material-ui/core/styles';
import { webSocketUrl } from 'src/api/auth';
import { useWebSocket } from 'react-use-websocket/dist/lib/use-websocket';
import debounce from 'src/shared/utils/debounce';
import { ResourceUnavailable } from '../resource-unavailable';
import { ProjectStatusActiveCounts } from './project-status-active-counts';
import { ProjectStatsActiveBarGraphs } from './project-stats-active-bar-graphs';
import { ProjectStatsActiveLineGraphs } from './dashboard-stats-active-line-graphs';
import { ActionsMenu } from '../actions-menu';

const LiveTrend = styled('div')(() => ({
  fontWeight: 600,
  fontSize: '24px',
  lineHeight: '150%',
}));

const UpdatedTimeInterval = styled('div')(() => ({
  fontWeight: 400,
  fontSize: '12px',
  lineHeight: '160%',
  color: 'rgba(255, 255, 255, 0.7)',
  letterSpacing: '0.15px',
}));

interface DataForHeader {
  data?: any[];
  isLoading: boolean;
}

export const DashboardActiveStatsview: FC = () => {
  // state
  const mounted = useMounted();
  const { logout } = useAuth();
  const [dataForHeader, setDataForHeader] = useState<DataForHeader>({ isLoading: true, data: [] });
  const [machine, setMachine] = useState('All Data Managers');
  const [isClicked, setIsclicked] = useState(false);
  const [machineData, setMachineData] = useState<Array<any>>([
    {
      label: 'All Data Managers',
      onClick: () => {
        setMachine('All Data Managers');
      },
    },
  ]);

  // socket state stuff
  const socketUrl = webSocketUrl();
  const { lastMessage } = useWebSocket(socketUrl);

  // api get ActiveProjects Once
  const getActiveProjectsOnce = async () => {
    try {
      const result = await projectApi.getActiveProjects({
        filters: [],
        page: null,
        pageSize: 20,
        query: '',
        sort: 'desc',
        sortBy: 'createdAt',
        statusView: 'activejobs',
      });

      const activeProjectsFilteredData = machine !== 'All Data Managers'
        ? result?.projects?.filter((project) => project.clientMachine === machine)
        : result?.projects;

      if (mounted?.current) {
        setDataForHeader({
          isLoading: false,
          data: activeProjectsFilteredData,
        });
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }
    }
  };

  const updateProject = async () => {
    if (lastMessage === null) {
      return;
    }

    // populate updateData from websocket msg and jobMonitoring
    let jobIdToUpdate = lastMessage.data;

    try {
      jobIdToUpdate = JSON.parse(lastMessage.data).jobId;
      if (!jobIdToUpdate) {
        console.log(`invalid data from websocket: ${lastMessage.data}`);
        return;
      }
    } catch (err) {
      console.log(`invalid data from websocket: ${lastMessage.data}`);
      return;
    }
    let updateData;
    try {
      updateData = await projectApi.getJobMonitoring(jobIdToUpdate);
    } catch (err) {
      if (err?.response?.status === 401) { await logout(); }
    }

    let isUpdatedProjectNew = true;
    const newProjects = dataForHeader?.data?.filter((project) => {
      if (project?.jobId === jobIdToUpdate) {
        if (updateData?.isActive) {
          isUpdatedProjectNew = false;
          return true;
        }
        isUpdatedProjectNew = true;
        return false;
      }

      return true;
    });

    if (isUpdatedProjectNew) {
      debounce(() => getActiveProjectsOnce(), 500);
    } else {
      setIsclicked(true);
      setDataForHeader({
        isLoading: false,
        data: newProjects,
      });
    }
  };

  useEffect(() => {
    updateProject();
  }, [lastMessage]);

  useEffect(() => {
    getActiveProjectsOnce().catch(console.error);
  }, [machine]);

  useEffect(() => {
    if (dataForHeader?.data.length) {
      const machineList = dataForHeader?.data?.map((ele) => ({
        label: ele?.clientMachine,
        onClick: () => {
          setMachine(ele.clientMachine);
        }
      })).filter(
        (data, index) => index === dataForHeader?.data.findIndex(
          (other) => data?.label === other?.clientMachine
        )
      );
      if (!isClicked) { setMachineData((prev) => [...prev, ...machineList]); }
    }
  }, [dataForHeader, isClicked]);

  return (
    <>
      <Card
        variant="outlined"
        sx={{
          paddingBottom: '10px',
          mt: 2,
          backgroundColor: '#2B2F3C',
          boxShadow: '0px 0px 0px 1px #65676E',
        }}
      >
        <CardHeader
          sx={{ py: 1 }}
          title="Active Summary"
          action={(
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '6px' }}>
              <ActionsMenu
                actions={machineData}
                label={
                  machineData?.length && machineData?.length
                    ? machineData.filter((ele) => ele?.label === machine)[0]?.label
                    : 'All Data Managers'
                }
                size="small"
                variant="text"
                trendsType="machine"
                component="active"
                machine={machine}
                setIsclicked={setIsclicked}
              />
            </div>
          )}
        />
        <Divider sx={{ borderColor: '#7E7F86' }} />
        <CardContent style={{ padding: '0px 16px' }}>
          {dataForHeader.isLoading ? (
            <ResourceUnavailable />
          ) : (
            <>
              <div>
                <ProjectStatusActiveCounts data={dataForHeader.data} />
              </div>

              <Grid container spacing={2} sx={{ pt: '10px' }}>
                {/* top 5 Bandwidth */}
                <Grid item lg={6}>
                  <Card sx={{ height: '277px', backgroundColor: '#1B1B23' }}>
                    <ProjectStatsActiveBarGraphs
                      title="Top 5 Bandwidth"
                      allData={dataForHeader.data}
                    />
                  </Card>
                </Grid>

                {/* top 5 Streams graphs */}
                <Grid item lg={6}>
                  <Card sx={{ height: '277px', backgroundColor: '#1B1B23' }}>
                    <ProjectStatsActiveBarGraphs
                      title="Top 5 Streams"
                      allData={dataForHeader.data}
                    />
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>
      <Card
        variant="outlined"
        sx={{ backgroundColor: '#2B2F3C', boxShadow: '0px 0px 0px 1px #65676E', mt: 2 }}
      >
        <Card
          sx={{
            py: 1,
            display: 'flex',
            justifyContent: 'space-between',
            backgroundColor: '#2B2F3C',
            height: '50px',
            px: 3,
            alignItems: 'center',
          }}
        >
          <LiveTrend>Live Trend</LiveTrend>
          <UpdatedTimeInterval>Update every 30 secs</UpdatedTimeInterval>
        </Card>
        <Divider sx={{ borderColor: '#7E7F86' }} />
        <CardContent style={{ padding: '10px 16px' }}>
          <Card sx={{ backgroundColor: '#1B1B23' }}>
            <ProjectStatsActiveLineGraphs
              title="Job Count"
              stats={dataForHeader && dataForHeader.data}
            />
          </Card>

          <Card sx={{ backgroundColor: '#1B1B23', my: 1.3 }}>
            <ProjectStatsActiveLineGraphs
              title="Bandwidth MB/s"
              stats={dataForHeader && dataForHeader.data}
            />
          </Card>

          <Card sx={{ backgroundColor: '#1B1B23' }}>
            <ProjectStatsActiveLineGraphs
              title="Streams"
              stats={dataForHeader && dataForHeader.data}
            />
          </Card>
        </CardContent>
      </Card>
    </>
  );
};
