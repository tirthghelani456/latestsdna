import { FC, useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { styled, useTheme } from '@material-ui/core/styles';
import PropTypes from 'prop-types';

const LiveChart = styled('div')(
  (() => ({
    padding: '16px 8px'
  }))
);

interface ProjectStatsGraphsActiveProps {
  title: string;
  stats?: any[];
}

export const ProjectStatsActiveLineGraphs: FC<ProjectStatsGraphsActiveProps> = (props) => {
  // state
  const theme = useTheme();
  const [liveChartData, setLiveChartData] = useState([]);
  const [categories, setCategories] = useState([]);

  const { title, stats } = props;

  const chartData = () => {
    let bandwidth = 0;
    let streams = 0;
    if (stats?.length) {
      stats.forEach((row) => {
        bandwidth += row.bandwidth;
        streams += row.numStreams;
      });
    }
    return { bandwidth, streams };
  };

  const bandwidthFormat = (bits: number) => {
    if (!bits && bits !== 0) {
      return 0;
    }
    let res = bits;
    let unitIndex = 0;
    while (unitIndex <= 2) {
      res /= 1024;
      ++unitIndex;
    }

    const numFixed = +res.toFixed(2);
    const numDisplay = numFixed === 0 ? 0 : numFixed;
    return numDisplay;
  };

  useEffect(() => {
    if (title === 'Job Count') {
      setLiveChartData((liveChartValues) => [...liveChartValues, stats?.length]);
    } else if (title === 'Streams') {
      const { streams } = chartData();
      setLiveChartData((liveChartValues) => [...liveChartValues, streams]);
    } else if (title === 'Bandwidth MB/s') {
      const { bandwidth } = chartData();
      setLiveChartData((liveChartValues) => [...liveChartValues, bandwidthFormat(bandwidth)]);
    }
    setCategories([...categories, '']);
  }, [stats]);

  useEffect(() => {
    const apiCall = setInterval(() => {
      if (title === 'Job Count') {
        setLiveChartData((liveChartValues) => [...liveChartValues, stats?.length]);
      } else if (title === 'Streams') {
        const { streams } = chartData();
        setLiveChartData((liveChartValues) => [...liveChartValues, streams]);
      } else if (title === 'Bandwidth MB/s') {
        const { bandwidth } = chartData();
        setLiveChartData((liveChartValues) => [...liveChartValues, bandwidthFormat(bandwidth)]);
      }
      setCategories((oldCategories) => {
        let interval = 5;
        const updatedCategories = oldCategories?.map(() => {
          const newValue = interval;
          interval += 5;
          return `${newValue}`;
        });
        const reArrangeCategories = updatedCategories.reverse();
        return [...reArrangeCategories, 'now'];
      });
    }, 30000);

    return () => {
      clearInterval(apiCall);
    };
  }, [stats]);

  const lineChartColour = (type) => {
    let chartColor;
    if (type === 'Bandwidth MB/s') {
      chartColor = '#13B6AC';
    } else if (type === 'Streams') {
      chartColor = '#8638AB';
    } else if (type === 'Job Count') {
      chartColor = '#3C4693';
    }
    return chartColor;
  };

  const chartOptions: ApexOptions = {
    title: {
      text: title,
      style: {
        fontFamily: 'Inter',
        fontWeight: 500,
        fontSize: '16px',
      }
    },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      floating: true,
      offsetY: -6,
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
    colors: Array(5).fill(lineChartColour(title)),
    dataLabels: {
      enabled: false
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 0.6,
        opacityFrom: 0.8,
        opacityTo: 0.3,
        stops: [0, 90, 100]
      }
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
        height="250"
        options={chartOptions}
        series={[
          {
            data: liveChartData,
            type: 'line',
            name: 'Success'
          }
        ]}
        type="area"
      />
    </LiveChart>
  );
};

ProjectStatsActiveLineGraphs.propTypes = {
  title: PropTypes.string,
  stats: PropTypes.array
};
