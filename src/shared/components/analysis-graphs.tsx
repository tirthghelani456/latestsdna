/* eslint-disable @typescript-eslint/no-unused-vars */
import { FC, useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import { useTheme } from '@material-ui/core/styles';
import PropTypes from 'prop-types';
import { ApexOptions } from 'apexcharts';
import { Box, MenuItem, Select, Typography } from '@material-ui/core';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { AnalysisChartHeader } from './analysis-chart-header';

interface ProjectStatsGraphCountsProps {
  analysisType?: string;
  graphData?: any;
  setViewType?: (id: string) => void;
  setSelectedJobRunTime?: (id: string) => void;
  setSelectedFileOption?: (id: string) => void;
  duration?: string;
}

const chartBgColor = '#1B1B23';
const apiRunTimeKey = {
  probe: 'jobRunTime',
  duplication: 'runDate',
  storage: 'runDate',
  jobHistory: 'date'
};
const durationOptions = [
  {
    name: 'Last 24 hrs',
    value: 'last24hrs'
  },
  {
    name: 'Last Week',
    value: 'lastWeek'
  },
  {
    name: 'Last Month',
    value: 'lastMonth'
  },

];
const durationDays = {
  last24hrs: 1,
  lastWeek: 7,
  lastMonth: 30,
  lastYear: 365,
};

const reverseSortedDates = (data, key) => {
  const temp = [...data];
  temp?.sort((a, b) => {
    const prev = new Date(a[key]);
    const next = new Date(b[key]);
    if (prev > next) {
      return 1;
    } if (prev < next) {
      return -1;
    }
    return null;
  });
  return temp;
};

export const AnalysisGraph: FC<ProjectStatsGraphCountsProps> = ({ graphData: graphDetails = [], analysisType, setViewType, setSelectedJobRunTime, setSelectedFileOption }) => {
  const theme = useTheme();
  const [graphData, setGraphData] = useState([]);
  const [duration, setDuration] = useState('lastYear');
  const bytesToGbValue = 1024 * 1024 * 1024;
  const [optimalColumnwidth, setOptimalColumnWidth] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [bandwidthArr, setBandwidthArr] = useState([]);
  const [noDataMsg, setNoDataMsg] = useState(null);

  // Probe Series
  const totalScanned = graphData?.map((summary) => summary.selectedPreEmptiveScan);
  const md5ProbeFailed = graphData?.map((summary) => summary.md5ProbeFailed);
  const mDataProbeFailed = graphData?.map((summary) => summary.mDataProbeFailed);
  const totalSucceeded = graphData?.map((summary) => summary.selectedPreEmptiveScan - summary.md5ProbeFailed - summary.mDataProbeFailed);

  // Duplication Series
  const duplicateFilesArray = graphData?.map((summary) => summary.duplicateFiles);
  const uniqueFilesArray = graphData?.map((summary) => summary.totalFiles - summary.duplicateFiles);
  const totalFilesArray = graphData?.map((summary) => summary.totalFiles);

  const duplicateSizeArray = graphData?.map((summary) => +(+summary.duplicateSizeInBytes / bytesToGbValue).toFixed(0));
  const uniqueSizeArray = graphData?.map((summary) => +(+(+summary.totalSizeInBytes - +summary.duplicateSizeInBytes) / bytesToGbValue).toFixed(0));
  const totalSizeArray = graphData?.map((summary) => +(+summary.totalSizeInBytes / bytesToGbValue).toFixed(0));

  // Storage Series
  const storageFilesArray = graphData?.map((summary) => summary.totalFilesCount);
  const storageSizeArray = graphData?.map((summary) => +(+summary.totalFilesSize).toFixed(0));

  // Job History Series
  const totalScannedJobHistory = graphData?.map((job) => +job?.numFiles?.split('/')[0]);
  const totalSelectedJobHistory = graphData?.map((job) => +job?.numFiles?.split('/')[1]);
  const totalTransferredJobHistory = graphData?.map((job) => +job?.numFiles?.split('/')[2]);
  const totalDeletedJobHistory = graphData?.map((job) => +job?.numFiles?.split('/')[3]);

  const getSeries = (seriesType) => {
    let series = [];
    if (seriesType === 'probeAnalysis') {
      series = [
        {
          name: 'Succeeded',
          type: 'column',
          data: [...totalSucceeded]
        }, {
          name: 'MD5 Failed',
          type: 'column',
          data: [...md5ProbeFailed]
        }, {
          name: 'MData Failed',
          type: 'column',
          data: [...mDataProbeFailed]
        }
      ];
    }

    if (seriesType === 'duplicationFilesCount') {
      series = [{
        name: 'Duplicate',
        type: 'column',
        data: [...duplicateFilesArray]
      }, {
        name: 'Unique',
        type: 'column',
        data: [...uniqueFilesArray]
      }, {
        name: 'Duplicate Files Trend',
        type: 'line',
        data: [...duplicateFilesArray],
      }];
    }

    if (seriesType === 'duplicationFilesSize') {
      series = [{
        name: 'Duplicate',
        type: 'column',
        data: [...duplicateSizeArray]
      }, {
        name: 'Unique',
        type: 'column',
        data: [...uniqueSizeArray]
      }, {
        name: 'Duplicate Size Trend',
        type: 'line',
        data: [...duplicateSizeArray],
      }];
    }

    if (seriesType === 'storageFilesCount') {
      series = [{
        name: 'File Count',
        type: 'column',
        data: [...storageFilesArray]
      }, {
        name: 'File Count Trend',
        type: 'line',
        data: [...storageFilesArray]
      }];
    }

    if (seriesType === 'storageFilesSize') {
      series = [{
        name: 'File Size (GB)',
        type: 'column',
        data: [...storageSizeArray]
      }, {
        name: 'File Size Trend',
        type: 'line',
        data: [...storageSizeArray]
      }];
    }

    if (seriesType === 'jobHistoryFiles') {
      series = [{
        name: 'Scanned',
        type: 'column',
        data: [...totalScannedJobHistory]
      }, {
        name: 'Selected',
        type: 'column',
        data: [...totalSelectedJobHistory]
      }, {
        name: 'Processed',
        type: 'column',
        data: [...totalTransferredJobHistory]
      },
      {
        name: 'Deleted',
        type: 'column',
        data: [...totalDeletedJobHistory]
      }, {
        name: 'Processed Trend',
        type: 'line',
        data: [...totalTransferredJobHistory]
      }
      ];
    }

    if (seriesType === 'jobHistoryBandwidth') {
      series = [{
        name: 'Bandwidth',
        type: 'column',
        data: [...bandwidthArr]
      }, {
        name: 'Bandwidth Trend',
        type: 'line',
        data: [...bandwidthArr]
      }];
    }

    return series;
  };

  const getMaxValue = (seriesType) => {
    let maxValue = 0;
    if (seriesType === 'probeAnalysis') maxValue = Math.max(...totalScanned);
    if (seriesType === 'duplicationFilesCount') maxValue = Math.max(...totalFilesArray);
    if (seriesType === 'duplicationFilesSize') maxValue = Math.max(...totalSizeArray);
    if (seriesType === 'storageFilesCount') maxValue = Math.max(...storageFilesArray);
    if (seriesType === 'storageFilesSize') maxValue = Math.max(...storageSizeArray);
    if (seriesType === 'jobHistoryFiles') maxValue = Math.max(...totalScannedJobHistory);
    if (seriesType === 'jobHistoryBandwidth') maxValue = Math.max(...bandwidthArr);

    return maxValue;
  };

  const dynamicWidth = (seriesType) => getMaxValue(seriesType)?.toString()?.length * 5 + 50 || 60;

  const getBarColor = (seriesType) => {
    let colors = [];
    if (seriesType === 'probeAnalysis') colors = ['#61ECFF', '#6D4BCE', '#C576E6'];
    if (seriesType === 'duplicationFilesCount') colors = ['#4898FE', '#6D4BCE', '#EA7369'];
    if (seriesType === 'duplicationFilesSize') colors = ['#4898FE', '#6D4BCE', '#EA7369'];
    if (seriesType === 'storageFilesCount') colors = ['#AF4BCE', '#EA7369'];
    if (seriesType === 'storageFilesSize') colors = ['#1976D2', '#EA7369'];
    if (seriesType === 'jobHistoryFiles') colors = ['#4898FE', '#6D4BCE', '#61ECFF', '#AF4BCE', '#EA7369']; //
    if (seriesType === 'jobHistoryBandwidth') colors = ['#319463', '#EA7369'];
    return colors;
  };

  const getFormattedDate = () => {
    const runDateArray = [...graphData.map((summary) => {
      const tempRunDate = summary[apiRunTimeKey[analysisType]];
      // const obj = tempRunDate.split(' ');
      return tempRunDate;
    })];
    return [...runDateArray];
  };

  const createChartData = (chartTitle, seriesType = '') => {
    const chartOptions: ApexOptions = {
      series: getSeries(seriesType),
      chart: {
        events: {
          dataPointSelection: (event, chartContext, config) => {
            if (graphData.length > 0) {
              const { dataPointIndex, w: { config: { xaxis: { categories }, title: { text = '' } } } } = config;
              if (analysisType === 'storage') {
                setSelectedFileOption(chartTitle.toLowerCase().includes('count') ? 'fileCount' : 'fileSize');
                localStorage.setItem('storageViewType', 'list');
              }
              setSelectedJobRunTime(categories[dataPointIndex]);
              setViewType('list');
              localStorage.setItem(analysisType === 'probe' ? 'probeViewType' : 'duplicationViewType', 'list');
            }
          }
        },
        parentHeightOffset: 0,
        type: 'line',
        stacked: false,
        toolbar: {
          show: false,
        },
      },
      colors: getBarColor(seriesType),
      plotOptions: {
        bar: {
          columnWidth: `${optimalColumnwidth / (((seriesType === 'jobHistoryFiles' ? 5 : 4) - getSeries(seriesType).length) || 1)}%`,
          distributed: false,
          dataLabels: {
            position: 'top',
          }
        }
      },
      grid: {
        padding: {
          top: -10
        },
        borderColor: theme.palette.divider,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          },
        },
      },
      stroke: {
        show: true,
        curve: 'straight',
        lineCap: 'butt',
        width: 3,
      },
      dataLabels: {
        enabled: false,
      },
      title: {
        text: '',
        align: 'left',
        style: { color: 'silver', fontFamily: 'Inter', fontWeight: 500, fontSize: '15px' },
      },
      xaxis: {
        // type: 'datetime',
        categories: getFormattedDate(),
        offsetY: 1,
        axisBorder: { show: false },
        axisTicks: {
          show: false,
        },
        labels: {
          style: { colors: 'gray' },
          rotate: 0,
          show: true
        }
      },
      yaxis: [
        {
          show: false,
          min: 0,
          max: getMaxValue(seriesType) + 10,
          tickAmount: 5,
          labels: {
            style: { colors: 'gray' }
          }
        },
      ],
      tooltip: {
        theme: 'dark',
        // followCursor: true,
        fixed: {
          enabled: graphData?.length === 1 && true,
          position: 'topRight',
        },
      },
      legend: {
        // labels: { colors: 'silver' },
        // position: 'top',
        // horizontalAlign: 'right',
        show: false,
        showForSingleSeries: true,
        // offsetY: -40,
      }
    };

    return chartOptions;
  };

  const createYAxis = (seriesType) => {
    const chartOptions: ApexOptions = {
      series: [],
      chart: {
        parentHeightOffset: 0,
        type: 'line',
        stacked: false,
      },
      grid: {
        padding: {
          top: 0
        },
        xaxis: {
          lines: {
            show: false
          }
        },
        yaxis: {
          lines: {
            show: false
          },
        },
      },
      xaxis: {
        categories: [],
        axisBorder: { show: false },
        axisTicks: {
          show: false,
        },
        labels: {
          show: false
        }
      },
      yaxis: [
        {
          min: 0,
          max: getMaxValue(seriesType) + 10,
          tickAmount: 5,
          labels: {
            style: { colors: 'gray' }
          },
        },
      ],
    };

    return chartOptions;
  };

  useEffect(() => {
    setIsLoading(true);
    if (graphDetails?.length > 0) {
      const minDate = new Date();
      const maxDate = new Date(new Date().setDate(new Date().getDate() - +durationDays[duration]));
      const arr = [];
      const temp = reverseSortedDates(graphDetails, apiRunTimeKey[analysisType]);
      temp?.forEach((item) => {
        const jobRunTime = item?.[apiRunTimeKey[analysisType]];
        const dateParts = jobRunTime?.split(' ');
        const runDate = new Date(dateParts[0]);
        if ((runDate < minDate) && (runDate > maxDate)) {
          arr.push(item);
        }
      });

      if (analysisType === 'jobHistory') {
        const BandwidthArray = arr?.map((job) => {
          const [bandwidth, unit = ' '] = job.bandwidth.split(' ');
          let finalBandwidth = 0;
          if (unit.includes('bits')) finalBandwidth = +bandwidth / 1024 / 1024;
          if (unit.includes('Kbits')) finalBandwidth = +bandwidth / 1024;
          if (unit.includes('Mbits')) finalBandwidth = +bandwidth;
          if (unit.includes('Gbits')) finalBandwidth = +bandwidth * 1024;
          return finalBandwidth;
        });
        setBandwidthArr(BandwidthArray);
      }

      setGraphData(arr);
      if (arr.length === 0) {
        setNoDataMsg('noData');
      } else {
        setNoDataMsg('haveData');
      }
      setOptimalColumnWidth(50 + (10 / (1 + 30 * Math.exp(-arr.length * 2))));
    } else {
      setNoDataMsg('noData');
    }
    setIsLoading(false);
  }, [duration, graphDetails]);

  useEffect(() => {
    // Smooth scroll to the end of each chart container when data changes
    const scrollToEnd = () => {
      document.querySelectorAll('.chart-container').forEach((element) => {
        const container = element as HTMLDivElement;
        const endPosition = container.scrollWidth;
        container.scrollTo({
          left: endPosition,
          behavior: 'smooth',
        });
      });
    };

    // Ensure the charts have been rendered
    // setTimeout(scrollToEnd, 100); // Adjust the timeout if necessary
    scrollToEnd();
  }, [graphData]);

  return (
    <>
      {
        !isLoading && (
          <Box display="flex" alignItems="center" justifyContent="flex-start" marginBottom="16px">
            <Typography fontSize="small" marginRight="10px">
              {`Select ${analysisType === 'jobHistory' ? 'Date' : 'Run Date'} Duration :`}
            </Typography>
            <Select size="small" value={duration} onChange={(event) => setDuration(() => event?.target?.value)} sx={{ width: '250px' }}>
              {
                durationOptions.map((item) => <MenuItem key={item.value} value={item.value}>{item.name}</MenuItem>)
              }
              <MenuItem value="lastYear">Last Year</MenuItem>
            </Select>
          </Box>
        )
      }

      <Box sx={{ overflowY: 'auto' }}>

        {/* Probe Analysis Graph */}
        {
          !isLoading && graphData?.length > 0 && analysisType === 'probe' && (
            <>
              <AnalysisChartHeader
                graphTitle="Probe Files"
                colors={getBarColor('probeAnalysis')}
                legends={['Succeeded', 'MD5 Failed', 'MData Failed']}
              />

              <Box display="flex" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                <Box style={{
                  padding: '5px',
                  // marginBottom: '10px',
                  backgroundColor: chartBgColor,
                  height: '280px',
                  width: dynamicWidth('probeAnalysis')
                }}
                >
                  <Chart
                    options={createYAxis('probeAnalysis')}
                    series={[]}
                    type="bar"
                    height="235px"
                    width="100%"
                  />
                </Box>
                <Box
                  className="chart-container" style={{
                    padding: '5px',
                    backgroundColor: chartBgColor,
                    height: '280px',
                    width: '100%',
                    overflowX: 'scroll'
                  }}
                >
                  <Chart
                    options={createChartData('Probe Files', 'probeAnalysis')}
                    series={getSeries('probeAnalysis')}
                    type="bar"
                    height="250px"
                    width={`${totalScanned?.length * 150}px`}
                  />
                </Box>
              </Box>
            </>
          )
        }

        {/* Duplication Analysis Graph */}
        {
          !isLoading && graphData?.length > 0 && analysisType === 'duplication' && (
            <>
              <Box>
                <AnalysisChartHeader
                  graphTitle="Duplicate Files"
                  colors={getBarColor('duplicationFilesCount')}
                  legends={['Duplicate', 'Unique', 'Duplicate Files Trend']}
                />
                <Box display="flex" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box style={{
                    padding: '5px',
                    height: '280px',
                    width: dynamicWidth('duplicationFilesCount')
                  }}
                  >
                    <Chart
                      options={createYAxis('duplicationFilesCount')}
                      series={[]}
                      type="bar"
                      height="250px"
                      width="100%"
                    />
                  </Box>
                  <Box
                    className="chart-container" style={{
                      padding: '5px',
                      // marginBottom: '10px',
                      // backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('Duplicate Files', 'duplicationFilesCount')}
                      series={getSeries('duplicationFilesCount')}
                      type="bar"
                      height="250px"
                      width={`${duplicateFilesArray?.length * 150}px`}
                    />
                  </Box>
                </Box>
              </Box>

              <Box>
                <AnalysisChartHeader
                  graphTitle="Duplicate Size (GB)"
                  colors={getBarColor('duplicationFilesSize')}
                  legends={['Duplicate', 'Unique', 'Duplicate Files Trend']}
                />
                <Box display="flex" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box style={{
                    padding: '5px',
                    height: '280px',
                    width: dynamicWidth('duplicationFilesSize')
                  }}
                  >
                    <Chart
                      options={createYAxis('duplicationFilesSize')}
                      series={[]}
                      type="bar"
                      height="250px"
                      width="100%"
                    />
                  </Box>
                  <Box
                    className="chart-container" style={{
                      padding: '5px',
                      // backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('Duplicate Size (GB)', 'duplicationFilesSize')}
                      series={getSeries('duplicationFilesSize')}
                      type="bar"
                      height="250px"
                      width={`${duplicateFilesArray?.length * 150}px`}
                    />
                  </Box>
                </Box>
              </Box>
            </>
          )
        }

        {/* Storage Analysis Graph */}
        {
          !isLoading && graphData?.length > 0 && analysisType === 'storage' && (
            <>
              <Box>
                <AnalysisChartHeader
                  graphTitle="File Count"
                  colors={getBarColor('storageFilesCount')}
                  legends={['File Count', 'File Count Trend']}
                />
                <Box display="flex" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box style={{
                    padding: '5px',
                    height: '280px',
                    width: dynamicWidth('storageFilesCount')
                  }}
                  >
                    <Chart
                      options={createYAxis('storageFilesCount')}
                      series={[]}
                      type="bar"
                      height="250px"
                      width="100%"
                    />
                  </Box>
                  <Box
                    className="chart-container" style={{
                      padding: '5px',
                      marginBottom: '10px',
                      backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('File Count', 'storageFilesCount')}
                      series={getSeries('storageFilesCount')}
                      type="bar"
                      height="250px"
                      width={`${storageFilesArray?.length * 150}px`}
                    />
                  </Box>
                </Box>
              </Box>
              <Box>
                <AnalysisChartHeader
                  graphTitle="File Size (GB)"
                  colors={getBarColor('storageFilesSize')}
                  legends={['File Size (GB) ', 'File Size Trend']}
                />
                <Box display="flex" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box style={{
                    padding: '5px',
                    height: '280px',
                    width: dynamicWidth('storageFilesSize')
                  }}
                  >
                    <Chart
                      options={createYAxis('storageFilesSize')}
                      series={[]}
                      type="bar"
                      height="250px"
                      width="100%"
                    />
                  </Box>
                  <div
                    className="chart-container" style={{
                      padding: '5px',
                      backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('File Size (GB)', 'storageFilesSize')}
                      series={getSeries('storageFilesSize')}
                      type="bar"
                      height="250px"
                      width={`${storageSizeArray?.length * 150}px`}
                    />
                  </div>
                </Box>
              </Box>
            </>
          )
        }

        {/* Job History Graph */}
        {
          !isLoading && graphData?.length > 0 && analysisType === 'jobHistory' && (
            <>
              <Box borderRadius="0px 0px 7px 7px">
                <AnalysisChartHeader
                  graphTitle="Files"
                  colors={getBarColor('jobHistoryFiles')}
                  legends={['Scanned', 'Selected', 'Processed', 'Deleted', 'Processed Trend']}
                />
                <Box display="flex" borderRadius="0px 0px 0px 7px" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box
                    borderRadius="0px 0px 0px 7px" style={{
                      padding: '5px',
                      height: '280px',
                      width: dynamicWidth('jobHistoryFiles')
                    }}
                  >
                    <Chart
                      options={createYAxis('jobHistoryFiles')}
                      series={[]}
                      type="bar"
                      height="235px"
                      width="100%"
                    />
                  </Box>
                  <Box
                    className="chart-container" style={{
                      padding: '5px',
                      marginBottom: '10px',
                      backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('File Scanned', 'jobHistoryFiles')}
                      series={getSeries('jobHistoryFiles')}
                      type="bar"
                      height="250px"
                      width={`${totalScannedJobHistory?.length * 150}px`}
                    />
                  </Box>
                </Box>
              </Box>

              <Box borderRadius="0px 0px 7px 7px">
                <AnalysisChartHeader
                  graphTitle="Bandwidth"
                  colors={getBarColor('jobHistoryBandwidth')}
                  legends={['MBits/s', 'Bandwidth Trend']}
                />
                <Box display="flex" borderRadius="0px 0px 0px 7px" bgcolor={chartBgColor} paddingRight={2} marginBottom="10px">
                  <Box
                    borderRadius="0px 0px 0px 7px" style={{
                      padding: '5px',
                      height: '280px',
                      width: dynamicWidth('jobHistoryBandwidth')
                    }}
                  >
                    <Chart
                      options={createYAxis('jobHistoryBandwidth')}
                      series={[]}
                      type="bar"
                      height="240px"
                      width="100%"
                    />
                  </Box>
                  <Box
                    className="chart-container" style={{
                      padding: '5px',
                      marginBottom: '10px',
                      backgroundColor: chartBgColor,
                      height: '280px',
                      width: '100%',
                      overflowX: 'scroll'
                    }}
                  >
                    <Chart
                      options={createChartData('Bandwidth', 'jobHistoryBandwidth')}
                      series={getSeries('jobHistoryBandwidth')}
                      type="bar"
                      height="250px"
                      width={`${totalScannedJobHistory?.length * 150}px`}
                    />
                  </Box>
                </Box>
              </Box>
            </>
          )
        }
      </Box>
      {
        noDataMsg === 'noData' && (
          <div style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div>No Job-Run-Date Available</div>
          </div>
        )
      }
    </>
  );
};

AnalysisGraph.propTypes = {
  analysisType: PropTypes.string,
  graphData: PropTypes.any,
  setViewType: PropTypes.func,
  setSelectedJobRunTime: PropTypes.func,
  setSelectedFileOption: PropTypes.func,
};
