/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import PropTypes from 'prop-types';
import { styled, useTheme } from '@material-ui/core/styles';

const LiveChart = styled('div')(
  (() => ({
    padding: '16px 8px'
  }))
);

interface ProjectStatsLiveGraphProps {
  stats: any;
  filteredData: any;
}

export const ProjectStatsGraphsLivechart: FC<ProjectStatsLiveGraphProps> = (props) => {
  const { stats, filteredData } = props;

  // state
  const theme = useTheme();
  const [failed, setFailed] = useState([]);
  const [success, setSuccess] = useState([]);
  const [warning, setWarning] = useState([]);
  const [categories, setCategories] = useState([]);
  const [yAxisValue, setYAxisValue] = useState([]);

  useEffect(() => {
    // eslint-disable-next-line
    setFailed([0, isNaN(filteredData?._accumulated?.failed) ? 0 : filteredData?._accumulated?.failed]);
    // eslint-disable-next-line
    setSuccess([0, isNaN(filteredData?._accumulated?.success) ? 0 : filteredData?._accumulated?.success]);
    // eslint-disable-next-line
    setWarning([0, isNaN(filteredData?._accumulated?.warning) ? 0 : filteredData?._accumulated?.warning]);
    setCategories([0, 1]);
    setYAxisValue([filteredData?._accumulated?.failed, filteredData?._accumulated?.success, filteredData?._accumulated?.warning]);
  }, [filteredData?._accumulated]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      // eslint-disable-next-line
    setFailed([0, isNaN(filteredData?._accumulated?.failed) ? 0 : filteredData?._accumulated?.failed]);
      // eslint-disable-next-line
    setSuccess([0, isNaN(filteredData?._accumulated?.success) ? 0 : filteredData?._accumulated?.success]);
      // eslint-disable-next-line
    setWarning([0, isNaN(filteredData?._accumulated?.warning) ? 0 : filteredData?._accumulated?.warning]);
    }, 300000);

    return () => {
      clearInterval(apiCall);
    };
  }, [filteredData?._accumulated]);

  const chartOptions: ApexOptions = {
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      floating: true,
      offsetY: -6,
      fontFamily: 'Inter'
    },
    chart: {
      background: 'transparent',
      stacked: false,
      toolbar: {
        show: false
      },
      zoom: {
        enabled: false
      }
    },
    colors: ['#27AB6E', '#FFB547', '#EC4C47'],
    dataLabels: {
      enabled: false
    },
    fill: {
      type: 'solid'
    },
    grid: {
      borderColor: theme.palette.divider,
      xaxis: {
        lines: {
          show: true,
        },
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    stroke: {
      curve: 'straight'
    },
    theme: {
      mode: theme.palette.mode
    },
    tooltip: {
      theme: theme.palette.mode
    },
    xaxis: {
      axisBorder: {
        color: theme.palette.divider,
        show: true
      },
      axisTicks: {
        color: theme.palette.divider,
        show: true,
      },
      categories,
      labels: {
        style: {
          colors: '#65676E',
          fontFamily: 'Inter',
        }
      },
      tickAmount: 21,
      title: {
        text: 'Minutes ago',
        style: {
          fontFamily: 'Inter',
          fontSize: '14px'
        }
      },
    },
    yaxis: {
      min: 0,
      max: Math.max(...yAxisValue) + 10,
      tickAmount: 5,
      labels: {
        offsetX: -12,
        style: {
          colors: '#65676E',
          fontFamily: 'Inter',
        }
      }
    }
  };

  return (
    <LiveChart>
      <Chart
        sx={{ outline: '1px solid red' }}
        height="250"
        options={chartOptions}
        series={[
          {
            data: success,
            type: 'line',
            name: 'Success'
          },
          {
            data: warning,
            type: 'line',
            name: 'Warning'
          },
          {
            data: failed,
            type: 'line',
            name: 'Failure'
          }
        ]}
        type="area"
      />
    </LiveChart>
  );
};

ProjectStatsGraphsLivechart.propTypes = {
  stats: PropTypes.any,
  filteredData: PropTypes.any
};
