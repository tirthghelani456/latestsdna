/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useContext, useEffect, useMemo, useState } from 'react';
import { Box, MenuItem, Select, Tooltip, Typography, Button, IconButton, } from '@material-ui/core';
import {
  GridColDef, GridFooterContainer, GridSortModel, GridValueGetterParams
} from '@mui/x-data-grid-pro';
import { darkPrimary, lightPrimary } from 'src/colors';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { useAuth } from 'src/hooks/use-auth';
import { ProbeAnalysisStats } from 'src/components/project/probe-analysis-stats';
import { AnalysisFilter } from 'src/components/analysisFilter/analysis-filter';
import { useSelection } from 'src/hooks/use-selection';
import { useParams } from 'react-router-dom';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { operatorsKey, probeFilterProperties } from 'src/shared/utils/analysis-data';
import { AnalysisGraph } from 'src/shared/components/analysis-graphs';
import { ProjectContext } from 'src/contexts/project-context';
import { convertToBytes, formateDateTime, formateSize, formatStatus } from 'src/shared/utils/commonFunctions';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { usePopover } from 'src/hooks/use-popover';
import { Menu } from '@mui/material';

import { FlagTrue } from 'src/icons/flagTrue';
import { FlagFalse } from 'src/icons/flagFalse';
import { FlagColumnIcon } from 'src/icons/flagColumnIcon';
import PathAction from 'src/components/path-actions';
import AddIcon from '@mui/icons-material/Add';
import { ExportAllIcon } from 'src/icons/exportAll';
import { ExportFlaggedIcon } from 'src/icons/exportFlagged';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { FlagBrowse } from 'src/icons/FlagBrowse';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import type { Filter } from '../types/filter';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure';

interface Controller {
  filters: Array<{ property: string; value: string; operator: string }>;
  page: number;
  pageSize: number;
  query: string;
  sort: 'asc' | 'desc';
  sortBy: string;
  statusView: StatusView;
  listingView: string;
}

const filterNumberKey = ['totalScanned', 'totalSelected'];

const getSortOrder = (model) => {
  if (model === 'desc') return -1;
  if (model === 'asc') return 1;
  if (model === '') return 0;
  return null;
};

export const ProjectProbeAnalysis = () => {
  const name = 'adsdasd';
  const settings: any = JSON.parse(localStorage.getItem('settings'));
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const { viewType, setViewType, project } = useContext(ProjectContext);
  const { jobGuid } = useParams();
  const { logout } = useAuth();
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [selectedRows, setSelectedrows] = useState([]);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [selectedJobRunTime, setSelectedJobRunTime] = useState('');
  const [summary, setSummary] = useState(null);
  const [condition, setCondition] = useState<any>('and');
  const [isUnflagAllDialogOpen, handleOpenUnflagAllDialog, handleCloseUnflagAll] = useDialog();
  const [filterList, setFilterList] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [exportDialog, setExportDialog] = useState({
    show: false,
    option: ''
  });
  const [flagRef, flagOpen, handleFlagOpen, handleFlagClose] = usePopover();

  const [projects, setProjects] = useState<any>({
    rowCount: 0,
    data: []
  });

  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: settings.pageSize || 20,
    query: '',
    sort: 'desc',
    sortBy: 'createdAt',
    statusView: 'allJobs',
    listingView: 'list'
  });

  const initialReqBody = {
    condition,
    startFrom: 0,
    rowsPerPage: controller?.pageSize,
    sortField: controller?.sortBy || '',
    sortOrder: getSortOrder(controller?.sort) || null,
    filterPayload: {}
  };

  const [reqBody, setReqBody] = useState(initialReqBody);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    {
      field: controller?.sortBy || '',
      sort: controller?.sort || 'asc',
    },
  ]);

  const [paginationModel, setPaginationModel] = useState({
    page: controller.page,
    pageSize: controller.pageSize,
  });

  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [runIdParam, setRunIdParam] = useState('');
  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const statusFilterData = [
    {
      name: 'All',
      value: 'all',
      payload: {}
    },
    {
      name: 'Failures and Warnings',
      value: 'failuresAndWarnings',
      payload: { mDataProbeStatus: { ne: 'PASS' } }
    },
    {
      name: 'Failures Only',
      value: 'failures',
      payload: { mDataProbeStatus: { eq: 'FAIL' } }
    }
  ];

  // useEffect(() => {
  //   setReqBody({ ...reqBody, condition });
  // }, [condition]);

  const [
    selectedProjects,
  ] = useSelection(projects.data?.projects);

  useEffect(() => {
    if (viewType) {
      setController({ ...controller, listingView: viewType });
    }
  }, [viewType]);

  useEffect(() => {
    if (controller.listingView === 'list') {
      if (rowSelectionModel) {
        const rows = [];
        rowSelectionModel.forEach((fileName) => {
          const data = projects?.data.filter((row) => row._id === fileName);
          rows.push(...data);
        });
        setSelectedrows(rows);
      }
    }
  }, [rowSelectionModel]);

  // Api Call
  const getProbeAnalysisData = async (payload) => {
    try {
      if (summary?.length > 0) {
        const { runId } = summary.find((item) => item.jobRunTime === selectedJobRunTime);
        // const tempJobGuid = '74772B8D-7901-E5D2-92C1-F635A738EDBD';
        const newPayload = { ...payload, ...payload?.filterPayload };
        delete newPayload.filterPayload;
        !newPayload.sortField && delete newPayload.sortField;
        !newPayload.sortOrder && delete newPayload.sortOrder;
        setIsLoading(true);
        const result = await projectApi.getProbeAnalysis(jobGuid, runId, newPayload);
        result.jobGuid = jobGuid;
        setProjects(() => ({
          data: result.results,
          rowCount: result.totalRecords
        }));
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getProbeAnalysisData(reqBody).catch(console.error);
  }, [selectedJobRunTime, reqBody]);

  const handleAddCustomExtension = async () => {
    try {
      let extString = '';
      selectedRows.forEach((row) => {
        extString += `${row.fileExtension},`;
      });
      const result = await projectApi.addCustomFileExtensions(extString);
      handleToastOpen({
        status: true,
        message: result.message
      });
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.message
      });
    }
  };

  // Filter Functionality

  const handleFiltersApply = (newFilters: Filter[], isClear = false, conditionType = condition) => {
    const payload = newFilters.reduce((prev, next) => {
      const obj = { ...prev };
      obj[next.property.name] = obj[next.property.name] ? [...obj[next.property.name], next] : [next];
      return obj;
    }, {});

    let filterParams = {};
    Object.entries(payload).forEach((e: any) => {
      const objKey = e[0];
      let objValues = [];
      objValues = [...e[1]];
      let tempObj = {};

      const getKeyValue = (obj) => {
        if (obj.operator.value === 'isPresent') return true;
        if (obj.operator.value === 'isBlank') return false;
        if (filterNumberKey.includes(objKey)) return +obj.value;
        if (!filterNumberKey.includes(objKey)) return obj.value;
        return '';
      };
      objValues.forEach((obj) => {
        tempObj = {
          ...tempObj,
          [operatorsKey[obj.operator.value]]: objKey === 'modTime' ? new Date(obj.value).toISOString()
            : (objKey?.toLowerCase()?.includes('size') ? convertToBytes(obj?.value) : getKeyValue(obj)),
        };
      });

      filterParams = {
        ...filterParams, [objKey]: tempObj
      };
    });
    delete filterParams[''];
    if (Object?.keys(filterParams)?.length > 0) {
      setSelectedStatusFilter('all');
    }

    // @ts-ignore
    setReqBody({ ...initialReqBody, filterPayload: { ...(isClear && {}) }, filterPayload: { ...filterParams }, condition: conditionType });
    setPaginationModel({ ...paginationModel, page: 0 });
    // @ts-ignore
    // getFilteredData({ ...initialReqBody, ...(isClear && {}), ...filterParams });
    // getStorageAnalysisData({ ...reqBody, ...filterParams });
  };

  // const getSavedFilters = async () => {
  //   try {
  //     const result = await projectApi.getSavedFilters('analysis', 'probe');
  //     result?.length > 0 && setFilterList(result);
  //   } catch (err) {
  //     handleToastOpen({
  //       status: false,
  //       message: err.data.message
  //     });
  //   }
  // };

  // useEffect(() => {
  //   // getSavedFilters();
  //   const filterParams = JSON.parse(localStorage.getItem('filters')) || null;
  //   filterParams?.storage?.length && handleFiltersApply(filterParams?.storage);
  // }, []);

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: []
    });
    setReqBody(initialReqBody);
    setPaginationModel({ ...paginationModel, page: 0 });
  };

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery
    });
  };

  // Summary Cards Functionality

  useEffect(() => {
    (async () => {
      try {
        // const tempJobGuid = '74772B8D-7901-E5D2-92C1-F635A738EDBD';
        const result = await projectApi.getProbeSummary(jobGuid);
        const newResult = result.map((itm) => ({ ...itm, jobRunTime: formateDateTime(itm.jobRunTime) }));
        newResult.sort((a, b) => new Date(b?.runDate)?.getTime() - new Date(a?.runDate)?.getTime());
        setSummary(newResult);
        setSelectedJobRunTime(newResult[0].jobRunTime);
      } catch (err) {
        console.error(err);
      } finally {
        setIsStatsLoading(false);
      }
    }
    )();
  }, []);

  const handleFlagOptions = async (option = '', list = rowSelectionModel) => {
    try {
      const { runId, jobGuid } = summary.find((item) => item.jobRunTime === selectedJobRunTime);
      handleClose();
      setIsLoading(true);
      let result: any;
      if (['flag', 'unflag', 'unflagAll'].includes(option)) {
        const payload = {
          flagType: option === 'unflagAll' ? 'all' : 'selected',
          listOfRecords: list,
          setFlag: !['unflag', 'unflagAll'].includes(option),
          ...(option === 'unflagAll') && { jobGuid },
          ...(option === 'unflagAll') && { runId },
          ...(option === 'unflagAll' && Object?.keys(reqBody?.filterPayload)?.length > 0) && { filterPayload: { ...reqBody?.filterPayload, condition: reqBody?.condition } }
        };
        result = await projectApi.applyFlag('probe', payload);
        // Update Local state. No instant api call
        const newData = projects?.data?.map((item) => {
          if (option === 'unflagAll') {
            return { ...item, flag: false };
          }
          if (list.includes(item?._id)) {
            return { ...item, flag: option === 'flag' };
          }
          return item;
        });
        handleToastOpen({
          status: true,
          message: result.message
        });

        setProjects({ ...projects, data: newData });
      } else if (['exportAll', 'exportFlagged', 'exportUnflagged'].includes(option)) {
        const { runId } = summary.find((item) => item.jobRunTime === selectedJobRunTime);
        const payload = {
          jobGuid: project.jobGuid,
          runId,
          projectName: project.jobName,
          flowType: project.projectFlowDescription,
          reportType: 'Probe Analysis',
          projectionFields: [],
          exportOption: option === 'exportFlagged' ? 'flag' : (option === 'exportUnflagged' ? 'unflag' : 'all'),
          ...(Object?.keys(reqBody?.filterPayload)?.length > 0) && { filterPayload: { ...reqBody?.filterPayload, condition: reqBody?.condition } }
        };
        result = await projectApi.exportReport(payload);
        handleToastOpen({
          status: true,
          message: result.message
        });
      }
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  // SD Table Functionality

  const getColums = useMemo(() => {
    const columnsForList: GridColDef[] = [
      {
        field: 'flagIcon',
        sortable: false,
        width: 50,
        resizable: false,
        renderHeader: () => (
          <FlagColumnIcon />
        ),
        renderCell: (params: GridValueGetterParams) => {
          const { row: { flag, _id } } = params;
          return (
            <>
              {
                flag ? <FlagTrue onClick={() => handleFlagOptions(flag ? 'unflag' : 'flag', [_id])} /> : <FlagFalse onClick={() => handleFlagOptions(flag ? 'unflag' : 'flag', [_id])} />
              }
            </>
          );
        }
      },
      // FILE NAME
      {
        field: 'fileName',
        headerName: 'File Name',
        width: columnWidth?.probe?.['File Name'] || 300,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { fileName } = row;

          return (
            <Tooltip title={fileName || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {fileName}
              </Typography>
            </Tooltip>
          );
        },
      },

      // FILE PATH
      {
        field: 'filePath',
        headerName: 'File Path',
        width: columnWidth?.probe?.['File Path'] || 500,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { filePath } = row;

          return (
            <Tooltip title={filePath || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {filePath}
              </Typography>
            </Tooltip>
          );
        },
      },

      // OVERALL STATUS
      {
        field: 'overAllStatus',
        headerName: 'Overall Status',
        width: columnWidth?.probe?.['Overall Status'] || 100,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { overAllStatus } = row;
          return (
            <Typography
              component="span"
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formatStatus(overAllStatus)}
            </Typography>
          );
        },
      },

      // HASH CHECK STATUS
      {
        field: 'hashCheckStatus',
        headerName: 'Hash Check Status',
        width: columnWidth?.probe?.['Hash Check Status'] || 150,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { hashCheckStatus } = row;
          return (
            <Typography
              component="span"
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formatStatus(hashCheckStatus)}
            </Typography>
          );
        },
      },

      // HASH VALUE
      {
        field: 'hashValue',
        headerName: 'HASH Value',
        width: columnWidth?.probe?.['HASH Value'] || 150,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { hashValue } = row;

          return (
            <Tooltip title={hashValue || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {hashValue}
              </Typography>
            </Tooltip>
          );
        },
      },

      // HASH CHECK DESCRIPTION
      {
        field: 'hashCheckDescription',
        headerName: 'HASH Check Description',
        width: columnWidth?.probe?.['HASH Check Description'] || 150,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { hashCheckDescription } = row;

          return (
            <Tooltip title={hashCheckDescription || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {hashCheckDescription}
              </Typography>
            </Tooltip>
          );
        },
      },

      // M-DATA PROBE STATUS
      {
        field: 'mDataProbeStatus',
        headerName: 'M-DATA PROBE STATUS',
        width: columnWidth?.probe?.['M-DATA PROBE STATUS'] || 150,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { mDataProbeStatus } = row;
          return (
            <Typography
              component="span"
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formatStatus(mDataProbeStatus)}
            </Typography>
          );
        },
      },

      // M-DATA PROBE DESCRIPTION
      {
        field: 'mDataProbeDescription',
        headerName: 'M-DATA PROBE DESCRIPTION',
        width: columnWidth?.probe?.['M-DATA PROBE DESCRIPTION'] || 150,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { mDataProbeDescription } = row;

          return (
            <Tooltip title={mDataProbeDescription || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {mDataProbeDescription}
              </Typography>
            </Tooltip>
          );
        },
      },

      //  SIZE
      {
        field: 'size',
        headerName: 'Size',
        width: columnWidth?.probe?.Size || 100,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { size } = row;
          return (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {formateSize(size)}
            </Typography>
          );
        },
      },

      // FILE EXTENSION
      {
        field: 'fileExtension',
        headerName: 'File Extension',
        width: columnWidth?.probe?.['File Extension'] || 120,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { fileExtension } = row;
          return (
            <Typography
              variant="subtitle2"
              fontWeight={400}
              noWrap
            >
              {fileExtension}
            </Typography>
          );
        },
      },

      // Modofied Time
      {
        field: 'modTime',
        headerName: 'Modified Time',
        width: columnWidth?.probe?.['Modified Time'] || 200,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { modTime } = row;

          return (
            <Tooltip title={modTime || ''} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {modTime}
              </Typography>
            </Tooltip>
          );
        },
      },

    ];
    return columnsForList;
  }, [projects]);

  // const columnsForStats: GridColDef[] = [
  //   // Project Name
  //   {
  //     field: 'projectName',
  //     headerName: 'Project Name',
  //     width: 300,
  //     sortable: true,
  //     disableColumnMenu: false,
  //     renderCell: () => (
  //       <Tooltip title={jobName || ''} arrow>
  //         <Typography
  //           variant="subtitle2"
  //           fontWeight={400}
  //           noWrap
  //         >
  //           {jobName}
  //         </Typography>
  //       </Tooltip>
  //     ),
  //   },

  //   // Job Run Time
  //   {
  //     field: 'jobRunTime',
  //     headerName: 'Job Run Time',
  //     width: 300,
  //     sortable: true,
  //     disableColumnMenu: false,
  //     renderCell: (params: GridValueGetterParams) => {
  //       const { row } = params;
  //       const { jobRunTime } = row;

  //       return (
  //         <Tooltip title={jobRunTime || ''} arrow>
  //           <Typography
  //             variant="subtitle2"
  //             fontWeight={400}
  //             noWrap
  //           >
  //             {jobRunTime}
  //           </Typography>
  //         </Tooltip>
  //       );
  //     },
  //   },

  //   // Details
  //   {
  //     field: 'details',
  //     headerName: 'Details',
  //     width: 700,
  //     sortable: true,
  //     disableColumnMenu: false,
  //     renderCell: (params: GridValueGetterParams) => {
  //       const { row } = params;
  //       const { selectedPreEmptiveScan: scanned, totalFilesFound: selected, md5ProbeFailed, mDataProbeFailed } = row;
  //       const maxValue = scanned > selected ? scanned : selected;
  //       const maxWidth = 400;
  //       const totalScannedWidth = (scanned * maxWidth) / maxValue;
  //       const totalSelectedWidth = (selected * maxWidth) / maxValue;
  //       const md5FailedWidth = (md5ProbeFailed * maxWidth) / maxValue;
  //       const mDataFailedWidth = (mDataProbeFailed * maxWidth) / maxValue;
  //       return (
  //         <Box display="flex" flexDirection="column" padding="8px 0px" width="100%">

  //           <Box display="flex" alignItems="center" justifyContent="start">
  //             <Typography variant="subtitle2" fontWeight={400} noWrap marginRight="8px" color={lightNeutral[600]}>
  //               Scanned
  //             </Typography>
  //             <div
  //               style={{
  //                 height: '10px',
  //                 maxWidth: `${totalScannedWidth}px`,
  //                 width: '100%',
  //                 backgroundColor: '#C576E6',
  //                 marginRight: '8px'
  //               }}
  //             />
  //             <Typography variant="subtitle2" fontWeight={400} noWrap>
  //               {scanned || ''}
  //             </Typography>
  //           </Box>

  //           <Box display="flex" alignItems="center" justifyContent="start">
  //             <Typography variant="subtitle2" fontWeight={400} noWrap marginRight="8px" color={lightNeutral[600]}>
  //               Selected
  //             </Typography>
  //             <div
  //               style={{
  //                 height: '10px',
  //                 maxWidth: `${totalSelectedWidth}px`,
  //                 width: '100%',
  //                 backgroundColor: '#7A61DA',
  //                 marginRight: '8px'
  //               }}
  //             />
  //             <Typography variant="subtitle2" fontWeight={400} noWrap>
  //               {selected || ''}
  //             </Typography>
  //           </Box>

  //           <Box display="flex" alignItems="center" justifyContent="start">
  //             <Typography variant="subtitle2" fontWeight={400} noWrap marginRight="8px" color={lightNeutral[600]}>
  //               MD5 Probe Failed
  //             </Typography>
  //             <div
  //               style={{
  //                 height: '10px',
  //                 maxWidth: `${md5FailedWidth}px`,
  //                 width: '100%',
  //                 backgroundColor: '#4898FE',
  //                 marginRight: '8px'
  //               }}
  //             />
  //             <Typography variant="subtitle2" fontWeight={400} noWrap>
  //               {md5ProbeFailed || '0'}
  //             </Typography>
  //           </Box>

  //           <Box display="flex" alignItems="center" justifyContent="start">
  //             <Typography variant="subtitle2" fontWeight={400} noWrap marginRight="8px" color={lightNeutral[600]}>
  //               M-Data Probe Failed
  //             </Typography>
  //             <div
  //               style={{
  //                 height: '10px',
  //                 maxWidth: `${mDataFailedWidth}px`,
  //                 width: '100%',
  //                 backgroundColor: '#57338D',
  //                 marginRight: '8px'
  //               }}
  //             />
  //             <Typography variant="subtitle2" fontWeight={400} noWrap>
  //               {mDataProbeFailed || ''}
  //             </Typography>
  //           </Box>

  //         </Box>
  //       );
  //     },
  //   }
  // ];

  const handlePaginationModelChange = (e) => {
    setReqBody({ ...reqBody, rowsPerPage: e.pageSize, startFrom: e.page * e.pageSize });
    // setController({ ...controller, page: e.page, pageSize: e.pageSize });
    setPaginationModel({ page: e.page, pageSize: e.pageSize });
  };

  const handleSortModelChange = (newSortModel) => {
    setSortModel(newSortModel);
    setController({ ...controller, sortBy: newSortModel[0]?.field, sort: newSortModel[0]?.sort });
    setReqBody({ ...reqBody, sortField: newSortModel[0]?.field, sortOrder: getSortOrder(newSortModel[0]?.sort) });
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      probe: {
        ...existingData?.probe,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const getProbeAnalysisPayload = () => {
    const newPayload = { ...reqBody, ...reqBody?.filterPayload };
    delete newPayload.filterPayload;
    !newPayload.sortField && delete newPayload.sortField;
    !newPayload.sortOrder && delete newPayload.sortOrder;
    return newPayload;
  };

  const CustomFooter = () => (
    <GridFooterContainer sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Tooltip title="Show JSON">
        <span>
          <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
            <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
          </IconButton>
        </span>
      </Tooltip>
      {projects?.rowCount > 10 && (
      <Box className="popper-target" sx={{ display: 'flex', flexDirection: 'column-reverse', height: '52px', width: '100%' }}>
        {CustomPagination()}
      </Box>
      )}
    </GridFooterContainer>
  );

  return (
    <SdPageContainer>
      <Toast />
      {
        controller.listingView === 'list'
        && <ProbeAnalysisStats isLoading={isStatsLoading} summary={summary?.length > 0 && summary.find((data) => data.jobRunTime === selectedJobRunTime)} />
      }
      {
        controller.listingView === 'list'
        && (
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pb: 2, pt: 2, gap: '10px' }}>
            <Select
              size="small" value={selectedJobRunTime} onChange={(event) => setSelectedJobRunTime(() => event?.target?.value)} sx={{ width: '250px', mr: '10px' }} MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              displayEmpty
              renderValue={(selected) => selected || 'Select Job Run Time'}
            >
              <MenuItem disabled value="">Select Job Run Time</MenuItem>
              {
                summary?.length > 0 && summary.map((row) => (
                  <MenuItem key={row.jobRunTime} value={row.jobRunTime} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    {row.jobRunTime}
                    <Tooltip title="Show JSON">
                      <IconButton
                        onClick={(e) => {
                          e?.stopPropagation();
                          setRunIdParam(row?.runId);
                          setShowJsonPayload(true);
                        }}
                        sx={{ p: 0 }}
                      >
                        <GetJsonIcon fontSize="small" sx={{ 'svg path': { fill: darkPrimary.main } }} />
                      </IconButton>
                    </Tooltip>
                  </MenuItem>
                ))
              }
            </Select>
            <AnalysisFilter
              disabled={false}
              filters={controller.filters}
              onFiltersApply={handleFiltersApply}
              onFiltersClear={handleFiltersClear}
              onQueryChange={handleQueryChange}
              query={controller.query}
              selectedProjects={selectedProjects}
              statusView={controller.statusView}
              // getFilteredData={getFilteredData}
              filterProperty={probeFilterProperties}
              setCondition={setCondition}
              analysisType="probe"
              setEditMode={setEditMode}
              editMode={editMode}
              selectedStatusFilter={selectedStatusFilter}
              analysisPayload={() => {
                const newPayload = {
                  startFrom: reqBody?.startFrom,
                  rowsPerPage: reqBody?.rowsPerPage,
                  sortField: reqBody?.sortField,
                  sortOrder: reqBody?.sortOrder
                };
                !newPayload.sortField && delete newPayload.sortField;
                !newPayload.sortOrder && delete newPayload.sortOrder;
                return newPayload;
              }}
              activeRunId={summary?.find((item) => item.jobRunTime === selectedJobRunTime)?.runId}
            />
            <Select
              value={selectedStatusFilter} sx={{ width: '200px' }} onChange={(e) => {
                const selectedStatusField = statusFilterData?.find((data) => data?.value === e?.target?.value)?.payload;
                setSelectedStatusFilter(e?.target?.value);
                if (e?.target?.value !== 'all') {
                  setReqBody({ ...initialReqBody, ...selectedStatusField, condition: 'or' });
                  setPaginationModel({ ...paginationModel, page: 0 });
                }
              }}
            >
              {statusFilterData?.map((e) => <MenuItem key={e?.value} value={e?.value}>{e?.name}</MenuItem>)}
            </Select>
            <Button
              ref={anchorRef}
              variant="contained"
              sx={{
                width: '240px',
                height: '36px',
                backgroundColor: '#7B61FF',
                borderRadius: '6px',
                border: 'none',
                color: '#FFFFFF',
                display: 'flex',
                justifyContent: 'space-between',
                '&:hover': {
                  backgroundColor: '#7B61FF',
                  border: 'none',
                },
                padding: '0px 20px'
              }}
              endIcon={<ArrowDropDownIcon />}
              onClick={handleOpen}
            >
              Actions
            </Button>
            {/* </Tooltip> */}
            <Menu
              anchorEl={anchorRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={open}
              onClose={handleClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, maxHeight: '300px' } }}
            >
              <Tooltip title="It will only add if doesn't exist.">
                <MenuItem
                  disabled={rowSelectionModel?.length === 0}
                  sx={{ height: '36px', p: '0px 8px' }}
                  onClick={() => { handleAddCustomExtension(); setRowSelectionModel([]); }}
                >
                  <AddIcon
                    sx={{
                      'svg path': { fill: rowSelectionModel?.length === 0 && 'gray', stroke: rowSelectionModel?.length === 0 && 'gray' }, marginRight: '8px'
                    }}
                  />
                  Add as Custom Extension
                </MenuItem>
              </Tooltip>

            </Menu>

            <Tooltip title="Flag Options">
              <Button
                variant="outlined"
                startIcon={<FlagBrowse />}
                size="large"
                sx={{
                  '& .MuiButton-startIcon': {
                    marginRight: '0px'
                  },
                }}
                ref={flagRef}
                onClick={handleFlagOpen}
              />

            </Tooltip>
            <Menu
              anchorEl={flagRef.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              open={flagOpen}
              onClose={handleFlagClose}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
              sx={{ '& .MuiPaper-root': { width: '230px', maxHeight: '300px' } }}
            >
              <MenuItem
                disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleFlagOptions('flag'); setRowSelectionModel([]); }}
              >
                <FlagColumnIcon
                  sx={{
                    'svg path': { fill: rowSelectionModel?.length === 0 && 'gray', stroke: rowSelectionModel?.length === 0 && 'gray' }, marginRight: '8px'
                  }}
                />
                Flag Selected
              </MenuItem>

              <MenuItem
                disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleFlagOptions('unflag'); setRowSelectionModel([]); }}
              >
                <FlagFalse
                  sx={{
                    'svg path': { stroke: rowSelectionModel?.length === 0 && 'gray' }, marginRight: '8px'
                  }}
                />
                Unflag Selected
              </MenuItem>
              <MenuItem
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleOpenUnflagAllDialog(); }}
              >
                <FlagFalse
                  sx={{
                    marginRight: '8px'
                  }}
                />
                Unflag All
              </MenuItem>

              {/* <MenuItem
                disabled={projects.rowCount === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportAll' })}
              >
                <ExportAllIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export All to CSV
              </MenuItem> */}

              <MenuItem
                disabled={projects.rowCount === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportFlagged' })}
              >
                <ExportFlaggedIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export Flagged to CSV
              </MenuItem>

              <MenuItem
                disabled={projects.rowCount === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportUnflagged' })}
              >
                <ExportFlaggedIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export Unflagged to CSV
              </MenuItem>
            </Menu>
          </Box>
        )
      }

      <Box sx={{ height: 'calc(100vh)', width: '100%', overflow: 'auto' }}>
        {
          controller.listingView === 'list' && (
            <SdTable
              loading={isLoading === true}
              // columns={controller.listingView === 'list' ? columnsForList : columnsForStats}  OLD
              columns={getColums}
              // columnVisibilityModel={{
              //   __check__: true
              // }}
              // rows={controller.listingView === 'list' ? projects?.data : summary} OLD
              rows={projects?.data}
              // rows={projects?.data}
              headerColor={darkPrimary.dark}
              rowUniqFieldName="_id"
              density="compact"
              // getRowHeight={() => (controller.listingView === 'list' ? null : 'auto')} OLD
              autoHeight={false}
              // checkboxSelection={controller.listingView === 'list' && true} OLD
              checkboxSelection
              disableRowSelectionOnClick
              // rowSelectionModel={controller.listingView === 'list' && selectedFiles} OLD
              rowSelectionModel={rowSelectionModel}
              // onRowSelectionModelChange={(fileNames) => controller.listingView === 'list' && setSelectedFiles(fileNames)} OLD
              onRowSelectionModelChange={(fileNames) => setRowSelectionModel(fileNames)}
              getRowId={(params) => params?._id}
              paginationMode="server"
              paginationModel={paginationModel}
              onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              sortingMode="server"
              sortModel={sortModel}
              onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
              onColumnResize={(newColumns) => handleColumnResize(newColumns)}
              rowCount={projects.rowCount}
              hideFooterPagination={projects.rowCount <= 10}
              slots={{
                footer: CustomFooter
              }}
            />
          )
        }

        {
          controller.listingView === 'stats' && (
            <AnalysisGraph analysisType="probe" graphData={summary} setViewType={setViewType} setSelectedJobRunTime={setSelectedJobRunTime} />
          )
        }
      </Box>

      {/* Unflag All records */}
      <ConfirmationDialog
        message="Are you sure you want to unflag all items?"
        onConfirm={() => {
          handleFlagOptions('unflagAll');
          handleCloseUnflagAll();
          setRowSelectionModel([]);
          // setCheckedValue([]);
        }}
        onCancel={handleCloseUnflagAll}
        open={isUnflagAllDialogOpen}
        confirmText="Yes"
        confirmBtncolor="success"
        cancelText="No"
        cancelVariant="contained"
        cancelBtnColor="error"
        title="Warning"
        variant="warning"
      />

      {/* Export Confirmation Dialog */}
      <ConfirmationDialog
        title="Warning"
        variant="warning"
        message="Selected export may take longer and will be added to queue which is accessible under 'Queued Tasks'. Do you want to continue?"
        open={exportDialog.show}
        onConfirm={() => { setExportDialog({ show: false, option: '' }); handleFlagOptions(exportDialog.option); setRowSelectionModel([]); }}
        onCancel={() => setExportDialog({ show: false, option: '' })}
        confirmText="Yes"
        confirmBtncolor="success"
        confirmVariant="contained"
        cancelText="No"
        cancelBtnColor="error"
        cancelVariant="contained"
      />

      {!!showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        handleToastOpen={handleToastOpen}
        data={[
          {
            jsonData: getProbeAnalysisPayload(),
            url: '/probeAnalysis/filter',
            urlHeader: 'Submission URL for Probe Analysis Data',
            jsonHeader: 'Requested API Payload for Probe Analysis Data',
            queryParamHeader: 'Requested API Query Params for Probe Analysis Data',
            queryParams: {
              jobGuid,
              runId: runIdParam,
            }
          }
        ]}
      />
      )}
    </SdPageContainer>
  );
};
