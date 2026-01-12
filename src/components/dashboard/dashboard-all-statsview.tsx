/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Card, CardContent, CardHeader, Divider, Grid } from '@material-ui/core';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { format as dateFormat } from 'date-fns';
import { useAuth } from 'src/hooks/use-auth';
import { LoadingObject } from 'src/types/loading-object';
import { styled } from '@material-ui/core/styles';
import { ActionsMenu } from '../actions-menu';
import { ProjectStatsGraphIssues } from './project-stats-graph-issues';
import { ProjectStatsGraphsLivechart } from './project-stats-graphs-livechart';
import { ProjectStatsGraphPiechart } from './project-stats-graph-piechart';
import { ResourceUnavailable } from '../resource-unavailable';
import { ProjectStatusCounts } from './project-status-counts';
import { ProjectStatsGraphSuccess } from './project-stats-graph-success';

const LiveTrend = styled('div')(
  (() => ({
    fontWeight: 500,
    fontSize: '16px',
    lineHeight: '150%'
  }))
);

const CustomCard = styled(Card)(
  (() => ({
    backgroundColor: '#1B1B23'
  }))
);

const UpdatedTimeInterval = styled('div')(
  (() => ({
    fontWeight: 400,
    fontSize: '12px',
    lineHeight: '160%',
    color: 'rgba(255, 255, 255, 0.7)',
    letterSpacing: '0.15px'
  }))
);

interface LabelMaps {
  email_address: string,
  id: number,
  first_name: string,
  last_name: string,
  description: string
}

export const DashboardAllStatsview: FC = () => {
  // state
  const mounted = useMounted();
  const userRole = localStorage.getItem('userRole').toLowerCase();
  const firstName = localStorage.getItem('Name').split(' ')[0];
  const lastName = localStorage.getItem('Name').split(' ')[1];
  const userId = localStorage.getItem('userName');
  const { logout } = useAuth();
  const [userList, setUserList] = useState([]);
  const [machineLabelMap, setMachineLabelMap] = useState<LabelMaps[]>();
  const [range, setRange] = useState<number>(0);
  const [user, setUser] = useState(userRole?.includes('admin') ? null : firstName);
  const [machine, setMachine] = useState<Object>(null);
  const [stats, setStats] = useState<LoadingObject<any>>({ isLoading: true });
  const [statsForLiveChart, setStatsForLivechart] = useState<LoadingObject<any>>({ isLoading: true });
  const [maxVal, setMaxVal] = useState<number>(-1);
  const [userData, setUserData] = useState<Object[]>();
  const [machineData, setMachineData] = useState<Object[]>();
  const [allMachinePusedData, setAllMachinePusedData] = useState<Array<any>>([]);
  const [allUserPusedData, setAllUserPusedData] = useState<Array<any>>([]);

  // api
  const rangeLabelMap = new Map<number, string>([
    [1, 'past 24 hours'],
    [7, 'past week'],
    [30, 'past month'],
    [365, 'past year'],
    [0, 'All Time'],
  ]);

  const getUserForFilter = async () => {
    try {
      const result = await projectApi.getUser();
      setUserList(result);
      if (result[0].jobid) {
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  useEffect(() => {
    if (userRole.includes('admin')) {
      getUserForFilter().catch(console.error);
    } else {
      setUserList([{ email_address: userId,
        id: 1,
        first_name: firstName,
        last_name: lastName,
        description: 'single user' }]);
    }
  }, []);

  // api
  const getMachineForFilter = async () => {
    try {
      const result = await projectApi.getMachineForUser();
      setMachineLabelMap(result);
      // if (result[0].id) {
      //   window.location.reload();
      // }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    }
  };

  useEffect(() => {
    getMachineForFilter().catch(console.error);
  }, []);

  // api
  let result1 = [];
  const getStats = async () => {
    setStats(() => ({ isLoading: true }));
    setStatsForLivechart(() => ({ isLoading: true }));

    try {
      // determine minStartDate from range state. 0: all time
      const minStartDate = new Date((new Date()).getTime() - 1000 * 60 * 60 * 24 * range);
      result1 = await projectApi.getProjectHistoryByFilter({
        minStartDate: 0, userId: userRole.includes('admin') ? null : userId,
      });

      const result = await projectApi.getProjectHistoryByFilter({
        minStartDate: range === 0 ? '0' : dateFormat(minStartDate, 'yyyy-MM-dd HH:mm:ss'),
        userId: userRole.includes('admin') ? user : userId,
        clientmachineId: machine
      });

      // get max failed/success value, this is to make the graphs' tick intervals consistent
      let maxValLocal = 0;
      Object.keys(result).forEach((proj) => {
        if (proj === '_accumulated') return;
        maxValLocal = Math.max(maxValLocal, result[proj].success, result[proj].failed);
      });

      Object.keys(result1).forEach((proj) => {
        if (proj === '_accumulated') return;
        maxValLocal = Math.max(maxValLocal, result1[proj].success, result1[proj].failed);
      });

      if (mounted?.current) {
        setStats(() => ({ isLoading: false, data: result }));
        setStatsForLivechart(() => ({ isLoading: false, data: result1 }));
        setMaxVal(() => maxValLocal);
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setStats(() => ({ isLoading: false, error: err.message }));
        setStatsForLivechart(() => ({ isLoading: false, error: err.message }));
      }
    }
  };

  // lifecycle hooks
  useEffect(() => {
    getStats().catch(console.error);
  }, [range, user, machine]);

  // render
  const ranges = Array.from(rangeLabelMap.entries()).map(([value, _label]) => ({ label: _label, onClick: () => { setRange(value); } }));

  useEffect(() => {
    if (userList?.length) {
      const userValues = userList?.map((ele) => ([ele.email_address, ele.first_name]));
      const allUser = userRole.includes('admin') ? [...userValues, [null, 'All Users']] : [...userValues];
      setAllUserPusedData(allUser);

      const users = allUser.map(([value, _label]) => ({ label: _label, onClick: () => { setUser(value); } }));
      setUserData(users);
    }
  }, [userList]);

  useEffect(() => {
    if (machineLabelMap?.length) {
      const machineValues = machineLabelMap?.map((ele) => ([ele?.id, ele?.description]));
      const allMachine = [...machineValues, [null, 'All Data Managers']];
      setAllMachinePusedData(allMachine);

      const machines = allMachine.map(([value, _label]) => ({ label: _label, onClick: () => { setMachine(value); } }));
      setMachineData(machines);
    }
  }, [machineLabelMap]);

  return (
    <>
      <Card variant="outlined" sx={{ mt: 2, backgroundColor: '#2B2F3C', boxShadow: '0px 0px 0px 1px #65676E' }}>
        <CardHeader
          sx={{ py: 1 }}
          title="All Trends"
          action={(
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '6px' }}>
              <ActionsMenu
                actions={userData}
                label={userRole.includes('admin') ? 'All Users' : user}
                size="small"
                variant="text"
                trendsType="users"
                component="all"
              />
              <ActionsMenu
                actions={machineData}
                label={allMachinePusedData.length ? allMachinePusedData?.filter(([key]) => key === machine)[0][1] : 'All Data Managers'}
                size="small"
                variant="text"
                trendsType="machine"
                component="all"
              />
              <ActionsMenu
                actions={ranges}
                label={rangeLabelMap.get(range)}
                size="small"
                variant="text"
                trendsType="ranges"
                component="all"
              />
            </div>
          )}
        />
        <Divider sx={{ borderColor: '#7E7F86' }} />
        <CardContent style={{ padding: '10px 16px' }}>
          {stats.isLoading ? <ResourceUnavailable /> : (
            <>
              {/* status counts (the boxes) */}
              <Grid item md={12}>
                <ProjectStatusCounts {...stats?.data?._accumulated} />
              </Grid>

              <Grid
                container
                spacing={2}
                sx={{ pt: '10px' }}
              >
                {/* run summary (pie chart) */}
                <Grid item lg={4}>
                  <CustomCard>
                    <ProjectStatsGraphPiechart stats={stats.data} />
                  </CustomCard>
                </Grid>

                {/* top 5 issues graphs */}
                <Grid item lg={4}>
                  <CustomCard>
                    <ProjectStatsGraphIssues stats={stats.data} status="failed" maxVal={maxVal} />
                  </CustomCard>
                </Grid>

                {/* success job graph */}
                <Grid item lg={4}>
                  <CustomCard>
                    <ProjectStatsGraphSuccess stats={stats.data} status="success" maxVal={maxVal} />
                  </CustomCard>
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>
      <Card variant="outlined" sx={{ backgroundColor: '#2B2F3C', boxShadow: '0px 0px 0px 1px #65676E', mt: 2 }}>
        <Card sx={{ py: 1, display: 'flex', justifyContent: 'space-between', backgroundColor: '#2B2F3C', height: '50px', px: 3, alignItems: 'center' }}>
          <LiveTrend>Live Trend</LiveTrend>
          <UpdatedTimeInterval>Updated every 5mins</UpdatedTimeInterval>
        </Card>
        <Divider sx={{ borderColor: '#7E7F86' }} />
        <CardContent style={{ padding: '10px 16px' }}>
          <Card sx={{ backgroundColor: '#1B1B23' }}>
            <ProjectStatsGraphsLivechart stats={statsForLiveChart.data} filteredData={stats.data} />
          </Card>
        </CardContent>
      </Card>
    </>
  );
};
