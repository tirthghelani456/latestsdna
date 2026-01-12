/* eslint-disable @typescript-eslint/no-unused-vars */
import type { FC } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@material-ui/core/styles';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';

interface ProjectStatsGraphCountsProps {
  stats: any;
  status: string;
  maxVal: number;
}

const computeGraphData = (stats, status) => {
  const dataLen = 5; // we want the top 5

  const top = Object.keys(stats)
    .filter((key) => key !== '_accumulated')
    .map((proj) => ({ project: proj, value: stats[proj][status] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, dataLen);

  const series = top.map((p) => p.value);

  const categories = top.map((p, i) => (series[i].value === 0 ? '-' : p.project));

  if (categories.length < dataLen) {
    categories.push(...Array(dataLen - categories.length).fill('-'));
  }
  if (series.length < dataLen) {
    series.push(...Array(dataLen - series.length).fill(0));
  }

  return { categories, series };
};

export const ProjectStatsGraphSuccess: FC<ProjectStatsGraphCountsProps> = (props) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const {
    stats, status, maxVal
  } = props;

  const graphData = computeGraphData(stats, status);

  const getChartOptions = (categories, text) => ({
    title: {
      text,
      style: {
        fontFamily: 'Inter',
        fontSize: '16px',
        fontWeight: 500,
        lineHeight: '175%',
      }
    },
    chart: {
      events: {
        dataPointSelection: (event, chartContext, config) => {
          navigate(`/dashboard/projects/${stats[categories[config.dataPointIndex]]?.jobGuid}/history`);
        },
      },
      align: 'left',
      background: 'transparent',
      toolbar: {
        show: false
      }
    },
    stacked: false,
    // colors: Array(5).fill('#27AB6E'),
    colors: ['#27AB6E'],
    dataLabels: {
      enabled: false
    },
    grid: {
      borderColor: theme.palette.divider,
      xaxis: {
        lines: {
          show: true
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: '50%',
        distributed: true
      }
    },
    theme: {
      mode: theme.palette.mode
    },
    legend: {
      show: true,
      fontFamily: 'Inter',
      showForSingleSeries: true,
    },
    xaxis: {
      axisBorder: {
        color: theme.palette.divider,
        show: true
      },
      axisTicks: {
        color: theme.palette.divider,
        show: true
      },
      categories,
      labels: {
        style: {
          colors: '#65676E',
          fontFamily: 'Inter'
        }
      },
      // max: maxX,
      tickAmount: 5, // number of ticks
    },
    yaxis: {
      labels: {
        style: {
          colors: 'silver',
          fontFamily: 'Inter',
          fontSize: '12'
        },
      }
    }
  });

  return (
    <div style={{ padding: '16px 24px' }}>
      <Chart
        options={getChartOptions(graphData?.categories, `Top 5 ${status}es`)}
        // series={[{ name: 'Success', data: graphData?.series }]}
        series={[{ name: 'Success', data: graphData.series }, {}]}
        type="bar"
        width="100%"
        height="240px"
      />
    </div>
  );
};

ProjectStatsGraphSuccess.defaultProps = {
  stats: null,
  status: '',
  maxVal: 100,
};

ProjectStatsGraphSuccess.propTypes = {
  stats: PropTypes.any,
  status: PropTypes.string,
  maxVal: PropTypes.number,
};
