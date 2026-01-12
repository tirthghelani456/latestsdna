/* eslint-disable no-param-reassign */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Chip, Grid, IconButton, InputAdornment, MenuItem, Slider, styled, Tooltip, Typography } from '@material-ui/core';
import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { SdSelect } from 'src/shared/components/sd-select';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridValueGetterParams, GridFooterContainer, GridSortModel, GridPagination } from '@mui/x-data-grid-pro';
import { darkPrimary, lightNeutral } from 'src/colors';
import { fileOptionStorage, operatorsKey } from 'src/shared/utils/analysis-data';
import { projectApi } from 'src/api/project';
import { CustomLegend } from 'src/containers/project-storage-analysis';
import debounce from 'src/shared/utils/debounce';
import { useSettings } from 'src/contexts/settings-context';
import { applySort, convertToBytes, formateSize } from 'src/shared/utils/commonFunctions';
import { Filter } from 'src/icons/filter';
import { SdAnalysisDashboardFilterDialog } from 'src/shared/components/sd-analysis-dashboard-filter-dialog';
import { useNavigate } from 'react-router-dom';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import axios from 'axios';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import useToast from 'src/hooks/use-toast';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import type { Project } from '../../types/project';
import { SubmitCostAnalysis } from '../settings/submit-cost-analysis';

interface DashboardOverviewListviewProps {
  setLoading: (boolean) => void;
  handleToastOpen?: (result?: any) => void;
  handleToastClose?: () => void
}

interface LegendOption {
  label: string;
  color: string;
}
interface CustomLegendProps {
  legendData: LegendOption[]
}

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: 'inherit',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

const analysisTypes = [
  { label: 'Storage Analysis', value: 'storage' },
  { label: 'Duplication Analysis', value: 'duplicate' }
];

const legends = {
  age: [
    {
      label: '< 1 wk',
      color: '#E7E34E',
      apiLabel: 'lessThan1Wk'
    },
    {
      label: '> 1 wk to 1 mo',
      color: '#EE9A3A',
      apiLabel: '1WkTo1Mo'
    },
    {
      label: '> 1 mo to 6 mo',
      color: '#EA7369',
      apiLabel: '1MoTo6Mo'
    },
    {
      label: '> 6 mo to 1 yr',
      color: '#19AADE',
      apiLabel: '6MoTo1Yr'
    },
    {
      label: '> 1 yr',
      color: '#AF4BCE',
      apiLabel: 'moreThan1Yr'
    }
  ],
  range: [
    {
      label: '< 500 kb',
      color: '#6500CB',
      apiLabel: 'lessThan500kb'
    },
    {
      label: '> 500 kb to 1 mb',
      color: '#C54A77',
      apiLabel: '500KbTo1Mb'
    },
    {
      label: '> 1 mb to 10 mb',
      color: '#19AADE',
      apiLabel: '1MbTo10Mb'
    },
    {
      label: '> 10 mb to 100 mb',
      color: '#25764E',
      apiLabel: '10MbTo100Mb'
    },
    {
      label: '> 100 mb to 500 mb',
      color: '#EA7369',
      apiLabel: '100MbTo500Mb'
    },
    {
      label: '> 500 mb to 1 gb',
      color: '#AF4BCE',
      apiLabel: '500MbTo1Gb'
    },
    {
      label: '> 1 gb to 10 gb',
      color: '#EE9A3A',
      apiLabel: '1GbTo10Gb'
    },
    {
      label: '> 10 gb to 20 gb',
      color: '#1BD4D4',
      apiLabel: '10GbTo20Gb'
    },
    {
      label: '> 20 gb',
      color: '#E7E34E',
      apiLabel: 'moreThan20Gb'
    }
  ],
  extension: [
    {
      label: 'ext 1',
      color: '#4A3EDA',
      apiLabel: 'extension1Ext'
    },
    {
      label: 'ext 2',
      color: '#C576E6',
      apiLabel: 'extension2Ext'
    },
    {
      label: 'ext 3',
      color: '#8B1BA7',
      apiLabel: 'extension3Ext'
    },
    {
      label: 'ext 4',
      color: '#8E7BDA',
      apiLabel: 'extension4Ext'
    },
    {
      label: 'other(s)',
      color: '#672ACB',
      apiLabel: 'extensionOtherExt'
    }
  ]
};

const propertiesForStorage = [
  {
    label: 'Path',
    name: 'sdnaSourcePath',
    type: 'string'
  },
  {
    label: 'File Count',
    name: 'filesCount',
    type: 'number'
  },
  {
    label: 'File Size',
    name: 'filesSize',
    type: 'number'
  },
  {
    label: 'Run date',
    name: 'runDate',
    type: 'date'
  },
];

const propertiesForDuplicate = [
  {
    label: 'File Name',
    name: 'fileName',
    type: 'string'
  },
  {
    label: 'Source Path',
    name: 'fullSourcePath',
    type: 'string'
  },
  {
    label: 'No. of Instances',
    name: 'instances',
    type: 'number'
  },
  {
    label: 'Size',
    name: 'fileSizeBytes',
    type: 'number'
  },
];

const extensionTooltip = (str) => {
  const splitString = str.split(' ').filter((itm) => itm);
  const tooltipTitle = splitString.length >= 12 ? splitString.slice(0, 12).join(', ').concat(` +${splitString.length - 12} More`) : splitString.join(',');
  return tooltipTitle;
};

const selectedLegend = {
  fileAgeCount: legends.age,
  fileAgeSize: legends.age,
  fileRangeCount: legends.range,
  fileRangeSize: legends.range,
  fileExtensionCount: legends.extension,
  fileExtensionSize: legends.extension,
};

const bytesToGbValue = 1024 * 1024 * 1024;

const filterPayload = (filtersData, analysisType) => {
  const payload = filtersData?.reduce((acc, itm) => {
    acc[itm?.property?.name] = { [`${operatorsKey[itm?.operator?.value]}`]: itm?.property?.type === 'number'
      ? ((itm?.property?.name?.toLowerCase()?.includes('size'))
        ? convertToBytes(itm?.value) : +itm?.value)
      : (itm?.property?.name === 'runDate' ? new Date(itm?.value) : itm?.value) };
    return acc;
  }, {});
  return payload;
};

export const DashboardOverviewListview : FC<DashboardOverviewListviewProps> = (props) => {
  const { settings } = useSettings();
  const navigate = useNavigate();
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [analysisType, setAnalysisType] = useState('storage');
  const [filterType, setFilterType] = useState('fileCount');
  const [initialData, setInitialData] = useState([]);
  const [projects, setProjects] = useState<any>({
    isLoading: false,
    rowCount: 0,
    data: []
  });
  const [legend, setLegend] = useState([]);
  const [maxValue, setMaxValue] = useState(0);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedRange, setSelectedRange] = useState([0, 0]);
  const [maxDepth, setMaxDepth] = useState(20);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: settings?.pageSize || 100
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([{
    sort: 'asc',
    field: ''
  }]);
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({ filters: [], condition: 'and' });
  const [isEditFilterView, setIsEditFilterView] = useState(false);
  const [cancelToken, setCancelToken] = useState(null);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [isCostAnalysis, setIsCostAnalysis] = useState(false);
  const [checkedValue, setCheckedValue] = useState([]);

  const columnWidth = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

  const getOverviewData = async (analysis, reqBody) => {
    if (cancelToken) cancelToken.cancel();
    const newCancelToken = axios.CancelToken.source();
    setCancelToken(newCancelToken);
    const payload = { ...reqBody };
    if (!payload.sdnaSourceDepth?.gte && !payload.sdnaSourceDepth?.lte) delete payload.sdnaSourceDepth;
    setProjects({
      data: [],
      rowCount: 0,
      isLoading: true
    });

    try {
      const result = await projectApi.getDashboardOverviewData(`${analysis}Analysis`, payload, { cancelToken: newCancelToken.token });
      const allData = result?.finalResponse?.map((item, ind) => ([...item?.topRecords?.map((e, i) => ({ ...e, ...item, _id: `${ind}-${i}` }))]))?.flat();

      const extensionDetail = ({ sdna }) => ({
        extension1Ext: {
          count: sdna.extension1Files,
          size: sdna.extension1Size,
        },
        extension2Ext: {
          count: sdna.extension2Files,
          size: sdna.extension2Size,
        },
        extension3Ext: {
          count: sdna.extension3Files,
          size: sdna.extension3Size,
        },
        extension4Ext: {
          count: sdna.extension4Files,
          size: sdna.extension4Size,
        },
        extensionOtherExt: {
          count: sdna.extensionOtherFiles,
          size: sdna.extensionOtherSize,
        },
      });

      const projectData = analysis === 'storage' ? allData?.map((itm: any) => {
        delete itm?.topRecords;
        return { ...itm,
          extension: extensionDetail(itm),
          sdnaSourceDepth: +itm?.sdna?.sourceDepth,
          sourcePath: itm?.sdna?.sourcePath,
          filesCount: +itm?.files?.count,
          filesSize: +itm?.files?.size
        };
      }) : allData;

      setProjects({
        isLoading: false,
        data: projectData,
        rowCount: allData?.length
      });
      setInitialData(projectData);
      setMaxDepth(result?.maxSourceDepth);
    } catch (error) {
      console.error(error);
      if (error) {
        setInitialData([]);
        setProjects({
          isLoading: false,
          data: [],
          rowCount: 0
        });
      }
    }
  };

  const handleJump = (type, jobGuid) => {
    if (type === 'storage') {
      navigate(`/dashboard/projects/${jobGuid}/StorageAnalysis`);
    } else {
      navigate(`/dashboard/projects/${jobGuid}/duplicationAnalysis`);
    }
  };

  const StorageAnalysisGraph = ({ data, maxVal, total }: any) => {
    const { key, age = null, range = null, extension = null, sdna } = data;
    const parentWidth = (total * 100) / maxVal;
    return (
      <>
        {
          (total > 0) && (total < 1)
            ? (
              <Tooltip title={total} arrow>
                <Box
                  style={{
                    width: '2px',
                    height: '10px',
                    backgroundColor: 'silver',
                    cursor: 'pointer'
                  }}
                />
              </Tooltip>
            )
            : (
              <Box width={`${parentWidth}%`} display="flex" padding="10px 0px">
                {
                  (age || range || extension) && Object.entries(age || range || extension).map(([ageKey, ageValue]) => (
                    <Tooltip title={`${extension ? extensionTooltip(sdna?.[ageKey]) : ageKey} : ${key === 'size' ? +(+ageValue[key] / bytesToGbValue) : +ageValue[key]}`} arrow>
                      <Box
                        style={{
                          cursor: 'pointer',
                          width: `${((key === 'size' ? +(+ageValue[key] / bytesToGbValue) : +ageValue[key]) / total) * 100}%`,
                          height: '10px',
                          backgroundColor: legends[(age && 'age') || (range && 'range') || (extension && 'extension')].find((itm) => itm.apiLabel === ageKey).color
                        }}
                      />
                    </Tooltip>
                  ))
                }
              </Box>
            )
        }
      </>
    );
  };

  const columnsForStorage = useMemo(() => {
    if (filterType) {
      if (selectedRow && filterType?.includes('Extension')) {
        const data = selectedLegend[filterType];
        const result = data?.map((itm) => ({
          ...itm,
          label: itm?.apiLabel === 'extensionOtherExt'
            ? (selectedRow[itm?.apiLabel] ? <Tooltip title={extensionTooltip(selectedRow[itm?.apiLabel] || '')}><span>other(s)</span></Tooltip> : null)
            : selectedRow[itm?.apiLabel]
        })).filter((itm) => itm?.label);
        setLegend(result);
      } else {
        setLegend(selectedLegend[filterType] ?? []);
      }

      if (filterType.includes('Count')) {
        const values = projects?.data?.length > 0 && projects?.data?.map((itm) => +((+itm?.files?.count)?.toFixed(2)));
        if (projects?.data?.length > 0) setMaxValue(() => Math.max(...values || 0));
      } else if (filterType.includes('Size')) {
        const values = projects?.data?.length > 0 && projects?.data?.map((itm) => +((+itm?.files?.size / bytesToGbValue)?.toFixed(2)));
        if (projects?.data?.length > 0) setMaxValue(() => Math.max(...values || 0));
      }

      const columnArray: GridColDef[] = [
        // Source Deapth
        {
          field: 'sdnaSourceDepth',
          headerName: 'Depth',
          width: columnWidth?.overview?.Depth || 100,
          disableColumnMenu: false,
          resizable: false,
          valueGetter: (params) => (params?.row?.sdna?.sourceDepth || 0),
          renderCell: (params: GridValueGetterParams) => {
            const { row }: any = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {row?.sdna?.sourceDepth || 0}
              </Typography>
            );
          },
        },

        {
          field: 'repoDisplayName',
          headerName: 'Job Name',
          width: columnWidth?.overview?.['Job Name'] || 230,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { repoDisplayName } } = params;
            return (
              <Tooltip title={repoDisplayName || ''} arrow>
                <Typography
                  variant="subtitle2"
                  fontWeight={400}
                  noWrap
                >
                  {repoDisplayName}
                </Typography>
              </Tooltip>
            );
          },
        },

        // Full Source Path
        {
          field: 'sourcePath',
          headerName: 'Path',
          description: 'Source path',
          width: columnWidth?.overview?.Path || 270,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row } = params;

            return (
              <Tooltip title={row?.sdna?.sourcePath || ''} arrow>
                <Typography
                  variant="subtitle2"
                  fontWeight={400}
                  noWrap
                >
                  {row?.sdna?.sourcePath}
                </Typography>
              </Tooltip>
            );
          },
        },

        // Flow Description
        {
          field: 'description',
          headerName: 'Flow Description',
          width: columnWidth?.overview?.['Flow Description'] || 200,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { description } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {description}
              </Typography>
            );
          },
        },

        // File Count
        {
          field: 'filesCount',
          headerName: 'File Count',
          width: columnWidth?.overview?.['File Count'] || 140,
          disableColumnMenu: false,
          valueGetter: (params) => (params?.row?.files?.count),
          renderCell: (params: GridValueGetterParams) => {
            const { row } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {row?.files?.count}
              </Typography>
            );
          },
        },

        // File Size
        {
          field: 'filesSize',
          headerName: 'File Size',
          width: columnWidth?.overview?.['File Size'] || 140,
          disableColumnMenu: false,
          valueGetter: (params) => (+params?.row?.files?.size),
          renderCell: (params: GridValueGetterParams) => {
            const { row } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${+((+row?.files?.size / bytesToGbValue)?.toFixed(2))} GB`}
              </Typography>
            );
          },
        },

        // Graphs
        {
          field: 'details',
          headerName: fileOptionStorage?.find((itm) => itm.value === filterType).label,
          width: 420,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { files, filesSizeAge: age, fileSizeRanges: range, sdna, extension } } = params;
            const graphWidth = filterType === 'fileCount' ? (+files?.count * 100) / (maxValue) : (+(+files?.size / bytesToGbValue) * 100) / maxValue;

            const currGraphData = {
              fileAgeCount: { age, key: 'count' },
              fileAgeSize: { age, key: 'size' },
              fileRangeCount: { range, key: 'count' },
              fileRangeSize: { range, key: 'size' },
              fileExtensionCount: { extension, key: 'count', sdna },
              fileExtensionSize: { extension, key: 'size', sdna },
            };

            return (
              <>
                {
                  (filterType === 'fileCount') || (filterType === 'fileSize') ? (
                    <Box display="flex" flexDirection="column" padding="10px 0px" width="100%">
                      <Box display="flex" alignItems="center" justifyContent="start">
                        <div
                          style={{
                            height: '10px',
                            width: `calc(${graphWidth}% + 2px)`,
                            backgroundColor: !graphWidth ? 'silver' : (filterType === 'fileCount' ? '#AF4BCE' : '#1976D2'),
                            marginRight: '8px',
                            cursor: 'pointer'
                          }}
                        />
                      </Box>
                    </Box>
                  ) : <StorageAnalysisGraph data={currGraphData[filterType]} maxVal={maxValue} total={filterType.includes('Count') ? +files?.count : +(+files?.size / bytesToGbValue)} />
                }
              </>
            );
          },
        },

        // Navigate
        {
          field: 'location',
          headerName: 'Location',
          resizable: false,
          sortable: false,
          minWidth: 70,
          width: 70,
          renderCell: (params: GridValueGetterParams) => {
            const { row } = params;
            return (
              <IconButton onClick={() => handleJump('storage', row?.jobGuid)}>
                <OpenInNewIcon sx={{ opacity: 0.7 }} />
              </IconButton>
            );
          },
        },
      ];
      return columnArray.filter((itm) => (filterType.includes('Count') ? itm.headerName !== 'File Size' : itm.headerName !== 'File Count'));
    }
    return [];
  }, [filterType, maxValue, selectedRow, projects, analysisType]);

  const columnsForDuplicate = useMemo(() => {
    const columns = [
      {
        field: 'repoDisplayName',
        headerName: 'Job Name',
        width: columnWidth?.overview?.['Job Name'] || 230,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { repoDisplayName } } = params;
          return (
            <Tooltip title={repoDisplayName || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {repoDisplayName}
              </Typography>
            </Tooltip>
          );
        },
      },
      // Flow Description
      {
        field: 'description',
        headerName: 'Flow Description',
        width: columnWidth?.overview?.['Flow Description'] || 200,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { description } } = params;
          return (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {description}
            </Typography>
          );
        },
      },
      // Instances
      {
        field: 'fileName',
        headerName: 'File Name',
        width: columnWidth?.overview?.['File Name'] || 200,
        disableColumnMenu: false,
      },
      // Source Path
      {
        field: 'fullSourcePath',
        headerName: 'Source Path',
        width: columnWidth?.overview?.['Source Path'] || 400,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { fullSourcePath } = row;

          return (
            <Tooltip title={fullSourcePath || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {fullSourcePath}
              </Typography>
            </Tooltip>
          );
        },
      },
      // Instances
      {
        field: 'instances',
        headerName: 'No. of Instances',
        width: columnWidth?.overview?.['No. of Instances'] || 150,
        sortable: true,
        disableColumnMenu: false,
      },
      // Size
      {
        field: 'fileSizeBytes',
        headerName: 'Size',
        width: columnWidth?.overview?.Size || 130,
        sortable: false,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { fileSizeBytes } = row;

          return (
            <Typography>
              {formateSize(fileSizeBytes)}
            </Typography>
          );
        },
      },
      // Navigate
      {
        field: 'location',
        headerName: 'Location',
        resizable: false,
        sortable: false,
        minWidth: 80,
        width: 80,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          return (
            <IconButton onClick={() => handleJump('duplicate', row?.jobGuid)}>
              <OpenInNewIcon sx={{ opacity: 0.7 }} />
            </IconButton>
          );
        },
      }
    ];

    return columns;
  }, [projects, analysisType]);

  const columns = useMemo(() => {
    if (analysisType === 'storage') {
      return columnsForStorage;
    } if (analysisType === 'duplicate') {
      return columnsForDuplicate;
    }
    return []; // Fallback in case of an unexpected analysisType
  }, [analysisType, columnsForStorage, columnsForDuplicate]);

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('dashboardColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      overview: {
        ...existingData.overview,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('dashboardColumnWidth', JSON.stringify(mergedData));
  };

  function CustomFooter({ legendData }: CustomLegendProps): JSX.Element {
    return (
      <GridFooterContainer sx={{ width: '100%' }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
          {
            (projects?.data?.length > 0 && analysisType === 'storage')
            && <CustomLegend legendData={legendData} />
          }
        </Box>
        <Box sx={{ minWidth: 'fit-content' }}>
          <CustomPagination />
        </Box>

      </GridFooterContainer>
    );
  }

  const handleChangeRange = (range) => {
    const payload = {
      sdnaSourceDepth: { gte: range[0], lte: range[1] },
      condition: appliedFilters?.condition,
      ...(filterPayload(appliedFilters?.filters, analysisType))
    };
    debounce(() => {
      getOverviewData('storage', payload);
    }, 1000);
  };

  const handleChangeSortModel = (model) => {
    setSortModel(model);
    if (model?.length > 0) {
      const sortedProjects = applySort(projects?.data?.map((e) => ({ ...e, filesSize: +e?.filesSize, filesCount: +e?.filesCount, sdnaSourceDepth: +e?.sdnaSourceDepth })), model[0]?.sort, model[0]?.field);
      setProjects((prev) => ({ ...prev, data: sortedProjects }));
    } else {
      setProjects((prev) => ({ ...prev, data: initialData }));
    }
  };

  const applyFilter = async (filters, condition) => {
    const payload = {
      sdnaSourceDepth: { gte: selectedRange[0], lte: selectedRange[1] },
      condition,
      ...filterPayload(filters, analysisType)
    };
    setAppliedFilters({ filters, condition });
    setOpenFilterDialog(false); setIsEditFilterView(false);
  };

  useEffect(() => {
    const payload = {
      sdnaSourceDepth: { gte: selectedRange[0], lte: selectedRange[1] },
      condition: appliedFilters?.condition,
      ...(filterPayload(appliedFilters?.filters, analysisType))
    };
    getOverviewData(analysisType, payload);
  }, [appliedFilters, analysisType]);

  const handleDeleteChip = (index) => {
    const temp = appliedFilters?.filters?.filter((e, i) => i !== index);
    setAppliedFilters({ ...appliedFilters, filters: temp });
  };

  const handleResetPayload = () => {
    setAppliedFilters({ filters: [], condition: 'and' });
    setSelectedRange([0, 0]);
    setSortModel([{ sort: 'asc', field: '' }]);
    setPaginationModel({ page: 0, pageSize: settings?.pageSize || 100 });
  };

  const getAnalysisPayload = () => {
    const payload = {
      sdnaSourceDepth: { gte: selectedRange[0], lte: selectedRange[1] },
      condition: appliedFilters?.condition,
      ...(filterPayload(appliedFilters?.filters, analysisType))
    };
    if (!payload.sdnaSourceDepth?.gte && !payload.sdnaSourceDepth?.lte) delete payload.sdnaSourceDepth;
    return payload;
  };

  return (
    <Box>
      <Toast />
      <SdPageContainer sx={{ maxHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', width: '100%', flexDirection: analysisType === 'storage' ? 'column' : 'row' }}>
          <Box sx={{ display: 'flex', gap: 2, width: analysisType === 'storage' ? '100%' : '50%' }}>
            <Box sx={{ width: '100%', minWidth: '300px' }}>
              <SdSelect
                value={analysisType}
                onChange={(e: any) => {
                  setAnalysisType(e.target.value);
                  handleResetPayload();
                }}
                width="100%"
              >
                {analysisTypes.map((e) => <MenuItem key={e?.value} value={e?.value}>{e?.label}</MenuItem>)}
              </SdSelect>
            </Box>
            {analysisType === 'storage' && (
            <Box sx={{ width: '100%' }}>
              <SdSelect
                value={filterType}
                onChange={(e: any) => setFilterType(e.target.value)}
                // width="185px"
              >
                {
                fileOptionStorage?.filter((e) => e?.value !== 'all')?.map((option) => <MenuItem disabled={['size', 'count'].includes(option.value)} sx={{ pl: ['size', 'count'].includes(option.value) ? '10px' : '30px' }} key={option.value} value={option.value}>{option.label}</MenuItem>)
              }
              </SdSelect>
            </Box>
            )}
            {analysisType === 'storage' && (
            <Box sx={{ width: '100%' }} display="flex" alignItems="center">
              <Tooltip title="Source Depth">
                <Typography marginRight="16px">
                  Depth
                </Typography>
              </Tooltip>
              <Slider
                valueLabelDisplay="auto"
                sx={{ mr: 1, }}
                size="small"
                value={selectedRange}
                // onChange={(e: any) => debounce(() => setSelectedRange(e.target.value), 500)}
                onChange={(e: any) => { setSelectedRange(e.target.value); handleChangeRange(e.target.value); }}
                marks
                step={1}
                min={0}
                max={maxDepth > 0 ? maxDepth : 10}
              />
            </Box>
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 2, width: analysisType === 'storage' ? '100%' : 'calc(100% - 320px)' }}>
            <Box sx={{ width: analysisType === 'storage' ? 'calc(100% - 240px)' : '100%' }}>
              <Button
                variant="outlined"
                sx={{ width: '100%',
                  height: '38px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: lightNeutral[900],
                  ':hover': {
                    backgroundColor: lightNeutral[900]
                  }
                }}
              >
                <Box sx={{ display: 'flex', width: 'inherit' }}>
                  <Filter
                    viewBox="0 0 20 20" sx={{ marginRight: '0px', color: '#7b61ff' }}
                    onClick={() => {
                      setIsEditFilterView(false);
                      setOpenFilterDialog(true);
                    }}
                  />
                  <QueryRoot
                    onClick={() => {
                      setIsEditFilterView(true);
                      setOpenFilterDialog(true);
                    }}
                  >
                    {appliedFilters?.filters?.length > 0 && appliedFilters?.filters?.map((filter, index) => (
                      <Tooltip title={filter?.value || ''}>
                        <Chip style={{ cursor: 'pointer' }} label={filter?.value} onDelete={() => handleDeleteChip(index)} sx={{ ml: 1, backgroundColor: lightNeutral[700], height: '24px', borderRadius: '6px' }} />
                      </Tooltip>
                    ))}
                  </QueryRoot>
                </Box>
              </Button>
            </Box>
            {analysisType === 'storage' && (
            <Box>
              <Button
                disabled={rowSelectionModel?.length !== 1}
                sx={{ minWidth: '220px', p: '6px 8px' }}
                onClick={() => { setIsCostAnalysis(true); setRowSelectionModel([]); }}
                startIcon={<MonetizationOnIcon fontSize="medium" />}
              >
                Submit for Cost Analysis
              </Button>
            </Box>
            )}
          </Box>
        </Box>
        <Box sx={{ mt: '24px', height: '100%' }}>
          <SdTable
            loading={projects?.isLoading}
            rows={projects?.isLoading ? [] : projects?.data}
            columns={columns}
            keepNonExistentRowsSelected
            getRowId={(row) => `${row?._id}`}
            headerColor={darkPrimary.dark}
            autoHeight={false}
            onColumnResize={(newColumns) => handleColumnResize(newColumns)}
            onCellClick={(params) => setSelectedRow(params?.row?.sdna)}
            onRowSelectionModelChange={(selectionModel: string[]) => {
              setRowSelectionModel(selectionModel);
              const selectedRows = projects?.data.filter((row) => selectionModel.includes(row?._id));
              setCheckedValue(selectedRows);
            }}
            rowSelectionModel={rowSelectionModel}
            // paginationMode="server"
            paginationModel={paginationModel}
            onPaginationModelChange={(e) => setPaginationModel(e)}
            sortModel={sortModel}
            onSortModelChange={(e) => handleChangeSortModel(e)}
            checkboxSelection={false}
            disableMultipleRowSelection
            // disableRowSelectionOnClick
            onRowDoubleClick={(params, event) => {
              if (!event.defaultMuiPrevented) {
                if (analysisType === 'storage') {
                  navigate(`/dashboard/projects/${params?.row?.jobGuid}/StorageAnalysis`);
                } else {
                  navigate(`/dashboard/projects/${params?.row?.jobGuid}/duplicationAnalysis`);
                }
              }
            }}
            slots={{
              footer: () => <CustomFooter legendData={legend} />
            }}
          />
        </Box>
      </SdPageContainer>

      {openFilterDialog && (
      <SdAnalysisDashboardFilterDialog
        open={openFilterDialog}
        handleClose={() => { setOpenFilterDialog(false); setIsEditFilterView(false); }}
        appliedFilters={appliedFilters}
        isEditFilterView={isEditFilterView}
        applyFilter={applyFilter}
        analysisType={analysisType}
        properties={(analysisType === 'storage' ? propertiesForStorage : propertiesForDuplicate)}
      />
      )}

      {!!showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        handleToastOpen={handleToastOpen}
        data={[
          {
            jsonData: getAnalysisPayload(),
            url: `/${analysisType}Analysis/dashboardOverview`,
          }
        ]}
      />
      )}
      {isCostAnalysis && (
        <SubmitCostAnalysis
          isCostAnalysis={isCostAnalysis}
          handleCostClose={() => { setIsCostAnalysis(false); }}
          projectName={checkedValue[0]?.repoDisplayName}
          url=""
          path={checkedValue[0]?.sdna?.sourcePath}
          fileCount={Number(checkedValue[0]?.files?.count)}
          fileSize={Number(checkedValue[0]?.files?.size).toFixed(2)}
          isCost={false}
        />
      )}
    </Box>
  );
};
