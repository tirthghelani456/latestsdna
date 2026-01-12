import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import { BandWidth as BandWidthIcon } from 'src/icons/bandwidth';
import { JobCount as JobCountIcon } from 'src/icons/job-count';
import PropTypes from 'prop-types';
import { Streams as StreamsIcon } from 'src/icons/streams';

interface ProjectStatusActiveCountsProps {
  data?: any[];
}

export const ProjectStatusActiveCounts: FC<ProjectStatusActiveCountsProps> = (props) => {
  const { data } = props;

  const [header, setHeader] = useState({ bandwidth: 0, streams: 0 });

  useEffect(() => {
    let bandwidth = 0;
    let streams = 0;
    if (data?.length) {
      data.forEach((row) => {
        bandwidth += row.bandwidth;
        streams += row.numStreams;
      });
    }
    setHeader({ bandwidth, streams });
  }, [data]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      let bandwidth = 0;
      let streams = 0;
      if (data?.length) {
        data.forEach((row) => {
          bandwidth += row.bandwidth;
          streams += row.numStreams;
        });
      }
      setHeader({ bandwidth, streams });
    }, 30000);

    return () => {
      clearInterval(apiCall);
    };
  }, [data]);

  const bandwidthFormat = (bits: number): string => {
    if (!bits && bits !== 0) {
      return 'n/a';
    }
    // if (!bits) return '0';
    let res = bits;
    // const units = ['bits', 'Kbits', 'Mbits', 'Gbits', 'Tbits'];
    // let unitIndex = 0;
    // while (unitIndex <= units.length - 1 && res >= 1024) {
    //   res /= 1024;
    //   ++unitIndex;
    // }

    res = bits / 1048576; // to convert in Mb

    const numFixed = Number(res)?.toFixed(2);
    const numDisplay = numFixed === '0.00' ? '0' : numFixed;
    // return `${numDisplay} ${units[unitIndex]}/s`;
    return `${numDisplay} Mbits/s`;
  };

  const titleForStats = [
    { label: 'JOB COUNT', value: data?.length || 0, icon: <JobCountIcon /> },
    { label: 'BANDWIDTH', value: `${data?.length ? bandwidthFormat(header.bandwidth) : 0}`, icon: <BandWidthIcon /> },
    { label: 'STREAMS', value: header.streams, icon: <StreamsIcon /> },
  ];
  const dataArray = titleForStats.map((box) => (
    <Grid item key={box.label} xs={4} style={{ paddingTop: '0px' }}>
      <Box
        sx={{
          backgroundColor: '#000000',
          border: 'none',
          alignItems: 'center',
          borderRadius: 1,
          px: 3,
          py: 2,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', flexDirection: 'row', alignItems: 'center', width: 54, height: 54, background: '#1070CA', borderRadius: '64px' }}>{box.icon}</div>
          <div>
            <Typography
              color="#1070CA"
              variant="overline"
              fontSize={16}
            >
              {box.label}
            </Typography>
            <Typography
              color="textPrimary"
              variant="h6"
              fontSize={18}
            >
              {box.value}
            </Typography>
          </div>
        </div>
      </Box>
    </Grid>
  ));

  return (
    <Grid
      container
      spacing={2}
      sx={{ marginTop: '10px' }}
    >
      {dataArray}
    </Grid>
  );
};

ProjectStatusActiveCounts.propTypes = {
  data: PropTypes.array,
};
