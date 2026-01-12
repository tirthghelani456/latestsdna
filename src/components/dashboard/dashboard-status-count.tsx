import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Grid } from '@material-ui/core';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { format as dateFormat } from 'date-fns';
import { useAuth } from 'src/hooks/use-auth';
import { LoadingObject } from 'src/types/loading-object';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { ProjectStatusCounts } from 'src/components/dashboard/project-status-counts';

export const DashboardStatusCount: FC = () => {
  // state
  const mounted = useMounted();
  const { logout } = useAuth();
  const [range] = useState<number>(0);
  const [stats, setStats] = useState<LoadingObject<any>>({ isLoading: true });

  // api
  const getStats = async () => {
    setStats(() => ({ isLoading: true }));

    try {
      // determine minStartDate from range state. 0: all time
      const minStartDate = new Date((new Date()).getTime() - 1000 * 60 * 60 * 24 * range);
      const result = await projectApi.getProjectHistoryByFilter({
        minStartDate: range === 0 ? '0' : dateFormat(minStartDate, 'yyyy-MM-dd HH:mm:ss')
      });

      // get max failed/success value, this is to make the graphs' tick intervals consistent
      let maxValLocal = 0;
      Object.keys(result).forEach((proj) => {
        if (proj === '_accumulated') return;
        maxValLocal = Math.max(maxValLocal, result[proj].success, result[proj].failed);
      });

      if (mounted.current) {
        setStats(() => ({ isLoading: false, data: result }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }

      if (mounted.current) {
        setStats(() => ({ isLoading: false, error: err.message }));
      }
    }
  };

  // lifecycle hooks
  useEffect(() => {
    getStats().catch(console.error);
  }, [range]);

  return (
    <>
      {stats.isLoading ? <ResourceUnavailable /> : (
        <Grid
          container
          sx={{
            justifyContent: 'center',
          }}
        >
          {/* status counts (the boxes) */}
          <Grid item md={12} sx={{ pt: 1 }}>
            <ProjectStatusCounts {...stats.data._accumulated} />
          </Grid>
        </Grid>
      )}
    </>
  );
};
