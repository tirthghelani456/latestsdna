/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState, useContext, useMemo } from 'react';
import { Box, Card, MenuItem, Select, Tooltip, Typography, Button, TextField, styled, IconButton, Dialog, DialogTitle, DialogContent, DialogActions } from '@material-ui/core';
import {
  GridColDef, GridColumnHeaderParams, GridFooterContainer, GridRowClassNameParams, GridSortModel, GridValueGetterParams
} from '@mui/x-data-grid-pro';
import { CustomPagination, SdTable } from 'src/shared/components/sd-table';
import { useAuth } from 'src/hooks/use-auth';
import { DuplicationAnalysisStats } from 'src/components/project/duplication-analysis-stats';
import { AnalysisFilter } from 'src/components/analysisFilter/analysis-filter';
import { useSelection } from 'src/hooks/use-selection';
import { useParams } from 'react-router-dom';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { projectApi } from 'src/api/project';
import { duplicationFilterProperties, operatorsKey } from 'src/shared/utils/analysis-data';
import { AnalysisGraph } from 'src/shared/components/analysis-graphs';
import { ProjectContext } from 'src/contexts/project-context';
import { ChecksumIcon } from 'src/icons/checksum';
import { FileNameIcon } from 'src/icons/filename';
import { AnalysisInfoIcon } from 'src/icons/analysis-info-icon';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { convertToBytes, formateDateTime, formateSize } from 'src/shared/utils/commonFunctions';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { usePopover } from 'src/hooks/use-popover';
import { Menu } from '@mui/material';
import useToast from 'src/hooks/use-toast';
import { FlagTrue } from 'src/icons/flagTrue';
import { FlagFalse } from 'src/icons/flagFalse';
import { FlagColumnIcon } from 'src/icons/flagColumnIcon';
import PathAction from 'src/components/path-actions';
import { ExportAllIcon } from 'src/icons/exportAll';
import { ExportFlaggedIcon } from 'src/icons/exportFlagged';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { FlagBrowse } from 'src/icons/FlagBrowse';
import { SdGridFooter } from 'src/shared/components/sd-grid-footer';
import WarningIcon from '@material-ui/icons/Warning';
import { Close } from '@material-ui/icons';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { GetJsonIcon } from 'src/icons/get-json';
import { darkPrimary } from 'src/colors';
import { SdSelect } from 'src/shared/components/sd-select';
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
const filterNumberKey = ['totalFiles', 'instances'];

const getSortOrder = (model) => {
  if (model === 'desc') return -1;
  if (model === 'asc') return 1;
  if (model === '') return 0;
  return null;
};

export const ProjectDuplicationAnalysis = () => {
  const settings: any = JSON.parse(localStorage.getItem('settings'));
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const { jobGuid } = useParams();
  const { logout } = useAuth();
  const { viewType, setViewType, project } = useContext(ProjectContext);

  const [isLoading, setIsLoading] = useState(true);
  const [selectedJobRunTime, setSelectedJobRunTime] = useState('Select Job Run Time');
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summary, setSummary] = useState([]);
  const [condition, setCondition] = useState<any>('and');
  const [duplicationType, setDuplicationType] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [extractData, setExtractData] = useState({});
  const [size, setSize] = useState('');
  const [isUnflagAllDialogOpen, handleOpenUnflagAllDialog, handleCloseUnflagAll] = useDialog();
  const [exportDialog, setExportDialog] = useState({
    show: false,
    option: ''
  });
  const [isFlagNewestDialogOpen, handleOpenFlagNewest, handleCloseFlagNewest] = useDialog();
  const [flagRef, flagOpen, handleFlagOpen, handleFlagClose] = usePopover();
  const [projects, setProjects] = useState<any>({
    rowCount: 0,
    data: []
  });
  const [analysisTypeInfoDialog, setAnalysisTypeInfoDialog] = useState(false);

  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: 1000,
    query: '',
    sort: 'asc',
    sortBy: 'instances',
    statusView: 'allJobs',
    listingView: 'list'
  });

  const initialReqBody = {
    condition,
    // startFrom: 0,
    rowsPerPage: controller?.pageSize,
    sortField: controller?.sortBy || 'instances',
    sortOrder: getSortOrder(controller?.sort) || 1,
    filterPayload: {}
  };

  const [reqBody, setReqBody] = useState(initialReqBody);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    {
      field: controller?.sortBy || 'instances',
      sort: controller?.sort || 'asc',
    },
  ]);

  const [paginationModel, setPaginationModel] = useState({
    page: controller.page,
    pageSize: 1000,
  });
  const [isNextPageAvailbale, setIsNextPageAvailable] = useState(false);
  const [pageWiseLateRecords, setPageWiseLastRecords] = useState<any>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [countLoading, setCountLoading] = useState(false);
  const [pageWiseRecordCounts, setPageWiseLastRecordCount] = useState<any>([]);
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [runIdParam, setRunIdParam] = useState('');
  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

  const dontShowFlagNewestWarning = localStorage.getItem('dontShowFlagNewestWarning') || '';

  const [
    selectedProjects,
  ] = useSelection(projects.data?.projects);

  useEffect(() => {
    if (projects.data.length > 0) {
      const newExtractData = {};
      projects.data.forEach((curr) => {
        rowSelectionModel.forEach((_id) => {
          if (curr._id === _id) {
            // fileContent = `${curr.fullSourcePath}/${curr.fileName},\n${fileContent}`;
            newExtractData[_id] = { path: curr.fullSourcePath, name: curr.fileName, size: curr.fileSizeBytes, modTime: formateDateTime(curr.modTime) };
          }
        });
      });
      setExtractData({ ...extractData, ...newExtractData });
    }
  }, [rowSelectionModel]);

  useEffect(() => {
    if (rowSelectionModel.length > 0) {
      let fileSize = 0;
      rowSelectionModel.forEach((item) => {
        if (extractData[item]) {
          fileSize += +extractData[item].size;
        }
      });
      setSize(formateSize(fileSize));
    } else {
      setSize('');
    }
  }, [extractData]);

  // useEffect(() => {
  //   setReqBody({ ...reqBody, condition });
  // }, [condition]);

  const getDuplicationDataCount = async (payload) => {
    setCountLoading(true);
    const newPayload = { ...payload, ...payload?.filterPayload };
    delete newPayload.filterPayload;
    !newPayload.sortField && delete newPayload.sortField;
    !newPayload.sortOrder && delete newPayload.sortOrder;
    try {
      const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);
      const resultCount = await projectApi.getDuplicateAnalysisCount(jobGuid, runId, newPayload);
      setTotalCount(resultCount?.totalCount);
    } catch (error) {
      console.error(error);
    } finally {
      setCountLoading(false);
    }
  };

  const getPageBounds = (currentPage) => {
    const recordsFetchedSoFar = pageWiseRecordCounts
      .slice(0, currentPage) // Sum records of all previous pages
      .reduce((sum, count) => sum + count, 0);

    const start = currentPage === 0 ? 1 : recordsFetchedSoFar + 1;
    const end = recordsFetchedSoFar + pageWiseRecordCounts[currentPage];

    return { start, end };
  };

  const getDuplicationAnalysisData = async (payload,
    lastRecordId = (paginationModel?.page !== 0 ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?._id : ''),
    lastRecordValue = ((paginationModel?.page !== 0 && payload?.sortField?.length > 0) ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?.instances : '')) => {
    try {
      if (summary?.length > 0) {
        setIsLoading(true);
        const newPayload = { ...payload, ...payload?.filterPayload };
        delete newPayload.filterPayload;
        !newPayload.sortField && delete newPayload.sortField;
        !newPayload.sortOrder && delete newPayload.sortOrder;
        const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);
        const result = await projectApi.getDuplicateAnalysis(jobGuid, runId, newPayload, lastRecordId, lastRecordValue);
        const lastCheckSum = result?.results[result?.results?.length - 1];

        // Count occurrences of this checksum in the array
        const totalCheckSumCount = result?.results?.filter((item) => item.checkSum === lastCheckSum?.checkSum)?.length;

        // Check if the group is incomplete
        const isGroupIncomplete = +lastCheckSum?.instances <= 1000 && +totalCheckSumCount !== +lastCheckSum?.instances;
        // If incomplete, remove all items with this checksum
        const finalRecords = isGroupIncomplete ? result?.results?.filter((item) => item.checkSum !== lastCheckSum?.checkSum) : result?.results;

        const uniqueCheckSum = [];
        finalRecords?.forEach((item) => {
          if (!uniqueCheckSum.includes(item.checkSum)) { uniqueCheckSum.push(item.checkSum); }
        });

        const newArr = finalRecords?.map((item) => {
          if (uniqueCheckSum.includes(item.checkSum)) {
            const groupIndex = uniqueCheckSum.indexOf(item.checkSum);
            if (groupIndex % 2 === 1) { return { ...item, highlighted: 'yes' }; }
            return item;
          }
          return null;
        });

        setProjects(() => ({
          data: newArr,
          rowCount: result.totalRecords
        }));
        setIsNextPageAvailable(result?.isNextPageAvailable);
        const counts = [...pageWiseRecordCounts];
        counts[paginationModel?.page] = newArr?.length;
        setPageWiseLastRecordCount(counts);
        const last = newArr?.at(-1);
        if (last) {
          const temp = pageWiseLateRecords?.filter((e) => e?.page !== paginationModel?.page);
          setPageWiseLastRecords([...temp, { page: paginationModel?.page, record: last }]);
        }
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
    } finally {
      setIsLoading(false);
    }
  };

  // const getFilteredData = (body = reqBody) => {
  //   getDuplicationAnalysisData(body);
  // };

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
    // @ts-ignore
    setReqBody({ ...initialReqBody, filterPayload: { ...(isClear && {}) }, filterPayload: { ...filterParams }, condition: conditionType });
    // @ts-ignore
    getDuplicationDataCount({ ...initialReqBody, filterPayload: { ...(isClear && {}) }, filterPayload: { ...filterParams }, condition: conditionType }).catch(console.error);
    setPaginationModel({ ...paginationModel, page: 0 });
    setPageWiseLastRecords([]);
    // @ts-ignore
    // getFilteredData({ ...initialReqBody, ...(isClear && {}), ...filterParams });
    // getStorageAnalysisData({ ...reqBody, ...filterParams });
  };

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: []
    });
    setReqBody({ ...initialReqBody, sortField: sortModel[0]?.field, sortOrder: getSortOrder(sortModel[0]?.sort) });
    getDuplicationDataCount({ ...initialReqBody, sortField: sortModel[0]?.field, sortOrder: getSortOrder(sortModel[0]?.sort) }).catch(console.error);
    setPaginationModel({ ...paginationModel, page: 0 });
    setPageWiseLastRecords([]);
    // getDuplicationAnalysisData(initialReqBody);
  };

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery
    });
  };

  useEffect(() => {
    setRowSelectionModel([]);
    getDuplicationAnalysisData(reqBody).catch(console.error);
  }, [selectedJobRunTime, reqBody, paginationModel]);

  useEffect(() => {
    getDuplicationDataCount(reqBody).catch(console.error);
  }, [selectedJobRunTime]);

  useEffect(() => {
    if (viewType) setController({ ...controller, listingView: viewType });
  }, [viewType]);

  // Summary Cards Functionality
  useEffect(() => {
    (async () => {
      try {
        // jobGuid
        const result = await projectApi.getDuplicateSummary(jobGuid || summary?.find((item) => item?.runDate === selectedJobRunTime)?.runId);
        const newResult = result.map((itm) => ({ ...itm, runDate: itm.runDate.replace('T', ' ').replace('.000Z', '') }));
        newResult.sort((a, b) => new Date(b?.runDate)?.getTime() - new Date(a?.runDate)?.getTime());
        setSummary(newResult);
        setSelectedJobRunTime(newResult[0]?.runDate);
        setDuplicationType(newResult[0]?.duplicationType);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSummaryLoading(false);
      }
    })();
  }, []);

  const handleFlagOptions = async (option = '', list = rowSelectionModel) => {
    try {
      handleClose();
      setIsLoading(true);
      let result: any;
      const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);

      if (['flag', 'unflag', 'unflagAll'].includes(option)) {
        const payload = {
          // flagType: option === 'unflagAll' ? 'all' : 'selected',
          flagType: 'selected',
          listOfRecords: option === 'unflagAll' ? projects?.data?.map((e) => e?._id) : list,
          setFlag: !['unflag', 'unflagAll'].includes(option),
          // ...(option === 'unflagAll') && { jobGuid: project.jobGuid },
          // ...(option === 'unflagAll') && { runId },
          // ...(option === 'unflagAll' && Object?.keys(reqBody?.filterPayload)?.length > 0) && { filterPayload: { ...reqBody?.filterPayload, condition: reqBody?.condition } }
        };
        result = await projectApi.applyFlag('duplicate', payload);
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
          message: result?.message
        });

        setProjects({ ...projects, data: newData });
      } else if (['latestInChecksum'].includes(option)) {
        const payload = {
          flagType: 'latestInChecksum',
          listOfRecords: projects?.data?.map((e) => e?._id),
          setFlag: true
        };
        result = await projectApi.applyFlag('duplicate', payload);
        await getDuplicationAnalysisData(reqBody);
        handleToastOpen({
          status: true,
          message: result?.message
        });
      } else if (['exportAll', 'exportFlagged', 'exportUnflagged'].includes(option)) {
        const payload = {
          jobGuid: project.jobGuid,
          runId,
          projectName: project.jobName,
          flowType: project.projectFlowDescription,
          reportType: 'Duplication Analysis',
          projectionFields: [],
          exportOption: option === 'exportFlagged' ? 'flag' : (option === 'exportUnflagged' ? 'unflag' : 'all'),
          ...(Object?.keys(reqBody?.filterPayload)?.length > 0) && { filterPayload: { ...reqBody?.filterPayload, condition: reqBody?.condition } }
        };
        result = await projectApi.exportReport(payload);
        handleToastOpen({
          status: true,
          message: result?.message
        });
      }
      // handleToastOpen({
      //   status: true,
      //   message: result?.message
      // });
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
  const getColumns = useMemo(() => {
    const columns = [
      // Checksum
      // {
      //   field: 'checkSum',
      //   // headerName: duplicationType === 'checksum' ? 'Checksum' : 'Identifier',
      //   width: 300,
      //   disableColumnMenu: false,
      //   renderCell: (params: GridValueGetterParams) => {
      //     const { row } = params;
      //     const { checkSum } = row;

      //     return (
      //       <Box>
      //         {checkSum}
      //       </Box>
      //     );
      //   },
      //   renderHeader: (params: GridColumnHeaderParams) => (
      //     <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '270px', alignItems: 'center' }}>
      //       <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
      //         {duplicationType === 'checksum' ? 'Checksum' : 'Identifier'}
      //       </Typography>
      //       <IconButton onClick={() => setAnalysisTypeInfoDialog(true)}>
      //         <InfoOutlinedIcon sx={{ color: 'rgba(255, 255, 255, 0.56)' }} />
      //       </IconButton>
      //     </Box>
      //   )
      // },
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
      {
        field: 'modTime',
        headerName: 'Mod Time',
        sortable: false,
        width: columnWidth?.duplication?.['Mod Time'] || 150,
        renderCell: (params: GridValueGetterParams) => {
          const { row: { modTime } } = params;

          return (
            <Tooltip title={formateDateTime(modTime)} arrow>
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {formateDateTime(modTime)}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        field: 'clipName',
        headerName: 'Clip Name',
        sortable: false,
        width: columnWidth?.duplication?.['Clip Name'] || 200
      },
      // Instances
      {
        field: 'fileName',
        headerName: 'File Name',
        width: columnWidth?.duplication?.['File Name'] || 200,
        sortable: false,
        disableColumnMenu: false,
      },
      // Source Path
      {
        field: 'fullSourcePath',
        headerName: 'Source Path',
        width: columnWidth?.duplication?.['Source Path'] || 400,
        sortable: false,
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
        width: columnWidth?.duplication?.['No. of Instances'] || 150,
        sortable: true,
        disableColumnMenu: false,
      },
      // Size
      {
        field: 'fileSizeBytes',
        headerName: 'Size',
        width: columnWidth?.duplication?.Size || 130,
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
      // Group Size
      {
        field: 'totalSize',
        headerName: 'Group Size',
        width: columnWidth?.duplication?.['Group Size'] || 150,
        sortable: false,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { totalSize } = row;

          return (
            <Typography>
              {formateSize(totalSize)}
            </Typography>
          );
        },
      },
      // Checksum
      {
        field: 'checkSum',
        headerName: duplicationType === 'checksum' ? 'Checksum' : 'Identifier',
        renderHeader: (params: GridColumnHeaderParams) => (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '270px', alignItems: 'center' }}>
            <Typography sx={{ fontSize: '14px', fontWeight: 600 }}>
              {duplicationType === 'checksum' ? 'Checksum' : 'Identifier'}
            </Typography>
            <IconButton onClick={() => setAnalysisTypeInfoDialog(true)}>
              <InfoOutlinedIcon sx={{ color: 'rgba(255, 255, 255, 0.56)' }} />
            </IconButton>
          </Box>
        ),
        width: columnWidth?.duplication?.[duplicationType === 'checksum' ? 'Checksum' : 'Identifier'] || 300,
        sortable: false,
        disableColumnMenu: false,
        renderCell: (params: GridValueGetterParams) => {
          const { row } = params;
          const { checkSum } = row;

          return (
            <Box>
              {checkSum}
            </Box>
          );
        },
      },
    ];

    if (duplicationType !== 'fuzzy-clip-name') {
      return columns.filter((item) => item.field !== 'clipName');
    }
    return columns;
  }, [duplicationType, projects]);

  const handlePaginationModelChange = (e) => {
    setReqBody({
      ...reqBody,
      rowsPerPage: 1000
    });
    // setReqBody({ ...reqBody, rowsPerPage: e.pageSize, startFrom: e.page * e.pageSize });
    // setController({ ...controller, page: e.page, pageSize: e.pageSize });
    setPaginationModel({ page: e, pageSize: 1000 });
  };

  const handleSortModelChange = (newSortModel) => {
    setSortModel(newSortModel);
    setController({ ...controller, sortBy: newSortModel[0]?.field, sort: newSortModel[0]?.sort });
    setPaginationModel({ page: 0, pageSize: 1000 });
    setPageWiseLastRecords([]);
    setReqBody({ ...reqBody, sortField: newSortModel[0]?.field, sortOrder: getSortOrder(newSortModel[0]?.sort) });
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      duplication: {
        ...existingData?.duplication,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const getRowClassName = (params: any) => {
    if (rowSelectionModel.includes(params?.row?._id)) {
      return 'selectedRow';
    }
    if (params?.row?.highlighted === 'yes') {
      return 'rowHighlighted';
    }
    return 'noRowHighlight';
  };

  const getJobrunTimeIcon = (type) => {
    if (type === 'checksum') {
      return <ChecksumIcon sx={{ mr: 1 }} />;
    } if (type === 'fuzzy-clip-name') {
      return <FilePresentIcon sx={{ mr: 1, color: '#FFFFFFB2' }} />;
    } if (type === 'fuzzy-file-name') {
      return <FileNameIcon sx={{ mr: 1 }} />;
    }
  };

  const duplicationTypeFormat = (text: string) => text?.split('-')?.map((e) => e[0]?.toUpperCase() + e?.slice(1))?.join(' ');

  // const extractSelectedData = () => {
  //   let fileContent = '';
  //   rowSelectionModel.forEach((item) => {
  //     if (extractData[item]) {
  //       fileContent = `${fileContent}${formateSize(extractData[item].size)}, ${extractData[item].modTime}, "${extractData[item].path}/${extractData[item].name}",\n`;
  //     }
  //   });

  //   const link = document.createElement('a');
  //   // Create a blog object with the file content which you want to add to the file
  //   const file = new Blob([fileContent], { type: 'plain/csv' });
  //   // Add file content in the object URL
  //   link.href = URL.createObjectURL(file);
  //   // Add file name
  //   link.download = `${project.jobName} ${new Date().toLocaleString()}.csv`;
  //   // Add click event to <a> tag to save file.
  //   link.click();
  //   URL.revokeObjectURL(link.href);
  //   setRowSelectionModel([]);

  //   // const csvContent = `data:text/csv;charset=utf-8,${
  //   //   fileContent.map(({ fileName, sourcePath }) => `${fileName} : ${sourcePath}`).join(', \n')}`;

  //   // const encodedUri = encodeURI(csvContent);
  //   // window.open(encodedUri);
  // };

  const { start, end } = getPageBounds(paginationModel?.page);

  const CustomFooter = () => (
    <GridFooterContainer>
      <Box display="flex" alignItems="center">
        <Tooltip title="Show JSON">
          <span>
            <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
              <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
            </IconButton>
          </span>
        </Tooltip>
        {projects?.rowCount > 10 && (
          <>
            <Typography marginLeft="10px" fontSize="13px">{`${rowSelectionModel.length > 0 ? rowSelectionModel.length : 'No'} record(s) selected${size ? ` (${size})` : ''}.`}</Typography>
            {/* <Button disabled={rowSelectionModel.length === 0} sx={{ marginLeft: '10px' }} variant="outlined" onClick={extractSelectedData}>Export CSV</Button> */}
            <Button disabled={rowSelectionModel.length === 0} sx={{ marginLeft: '10px' }} variant="outlined" onClick={() => setRowSelectionModel([])}>Clear Selection</Button>
          </>
        )}
      </Box>
      {projects?.rowCount > 10 && (
        <Box sx={{ minWidth: 'fit-content' }}>
          <SdGridFooter
            pagination={paginationModel}
            // startCount={(paginationModel.page * 1000) + 1}
            startCount={isLoading ? (Number?.isNaN(start) ? (paginationModel.page * 1001) + 1 : start) : (projects?.data?.length > 0 ? start : 0)}
            // endCount={(paginationModel.page + 1) * 1000}
            endCount={isLoading ? (Number.isNaN(end) ? (paginationModel.page + 1) * 1001 : end) : end}
            handlePaginationModelChange={handlePaginationModelChange}
            isNextDisable={!isNextPageAvailbale || isLoading}
            hidePageSizeSelection
            totalCount={`${totalCount}`}
            countLoading={countLoading}
          />
        </Box>
      )}
    </GridFooterContainer>
  );

  const getDuplicationAnalysisPayload = () => {
    const newPayload = { ...reqBody, ...reqBody?.filterPayload };
    delete newPayload.filterPayload;
    !newPayload.sortField && delete newPayload.sortField;
    !newPayload.sortOrder && delete newPayload.sortOrder;
    return newPayload;
  };

  return (
    <SdPageContainer>
      <Toast />
      {
        controller.listingView === 'list'
        && <DuplicationAnalysisStats isLoading={isSummaryLoading} summary={summary?.length > 0 && summary.find((data) => data.runDate === selectedJobRunTime)} sourceProject={{ displayName: project?.sourceProjectDisplayName, storeGuid: project?.sourceProjectStoreGuid }} />
      }
      {
        controller.listingView === 'list'
        && (
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pb: 2, pt: 2 }}>
            <SdSelect
              size="small"
              value={selectedJobRunTime}
              onChange={(e: any) => {
                setSelectedJobRunTime(() => e?.target?.value);
                setDuplicationType(summary.find((item) => item.runDate === e?.target?.value)?.duplicationType);
                setPaginationModel({ page: 0, pageSize: 1000 });
              }}
              sx={{ width: '370px', mr: 2 }} MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
              displayEmpty
            // renderValue={(selected) => selected || 'Select Job Run Time'}
            >
              <MenuItem disabled value="Select Job Run Time">Select Job Run Time</MenuItem>
              {
                // clientMachines.map((machine) => <MenuItem key={machine?.clientguid} value={machine?.clientguid}>{machine?.clientdesc}</MenuItem>)
                summary?.length > 0 && summary?.map((row) => (
                  <MenuItem key={row.runDate} value={row.runDate}>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                      <Tooltip disableInteractive title={duplicationTypeFormat(row?.duplicationType)}>
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                          {getJobrunTimeIcon(row?.duplicationType)}
                          {row?.duplicationType === 'checksum' ? `${row?.runDate}` : `${row.runDate} - Level ${row?.fuzzyValue}`}
                        </Box>
                      </Tooltip>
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
                    </Box>
                  </MenuItem>
                ))
              }
            </SdSelect>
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
              filterProperty={duplicationFilterProperties}
              setCondition={setCondition}
              analysisType="duplication"
              setEditMode={setEditMode}
              editMode={editMode}
              analysisPayload={() => {
                const newPayload = {
                  rowsPerPage: reqBody?.rowsPerPage,
                  sortField: reqBody?.sortField,
                  sortOrder: reqBody?.sortOrder
                };
                !newPayload.sortField && delete newPayload.sortField;
                !newPayload.sortOrder && delete newPayload.sortOrder;
                return newPayload;
              }}
              activeRunId={summary?.find((item) => item?.runDate === selectedJobRunTime)?.runId}
            />
            {/* <PathAction
              handleToastOpen={handleToastOpen}
              jobGuid={project.jobGuid}
              runId="2052B834-E379-7151-E80C-0A0DACD8B2EC"
              projectName={project.jobName}
              flowType={project.projectFlowDescription}
              reportType="DuplicateAnalysis"
              records={[]}
              reloadFunction={()=> {}}
            /> */}

            {/* <Button
              ref={anchorRef}
              variant="contained"
              sx={{
                width: '240px',
                height: '36px',
                ml: 1,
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
            </Button> */}
            {/* </Tooltip> */}
            {/* <Menu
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

              <MenuItem
                disabled={projects.rowCount === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportAll' })}
              >
                <ExportAllIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export All for Report
              </MenuItem>

              <MenuItem
                disabled={projects.rowCount === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportFlagged' })}
              >
                <ExportFlaggedIcon sx={{ color: '#ffffffb3', marginRight: '8px' }} />
                Export Flagged for Report
              </MenuItem>
            </Menu> */}

            <Tooltip title="Flag Options">
              <Button
                variant="outlined"
                startIcon={<FlagBrowse />}
                size="large"
                sx={{
                  '& .MuiButton-startIcon': {
                    marginRight: '0px',

                  },
                  ml: 1,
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
                horizontal: 'right',
              }}
              sx={{ '& .MuiPaper-root': { width: '240px', maxHeight: '300px' } }}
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
                disabled={!projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => {
                  if (dontShowFlagNewestWarning?.length > 0) {
                    handleFlagOptions('latestInChecksum'); setRowSelectionModel([]);
                  } else {
                    handleOpenFlagNewest();
                  }
                }}
              >
                <FlagColumnIcon
                  sx={{
                    marginRight: '8px',
                    'svg path': { stroke: !projects?.data?.length && 'gray', fill: !projects?.data?.length && 'gray' }
                  }}
                />
                Flag Newest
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
                disabled={!projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleOpenUnflagAllDialog(); }}
              >
                <FlagFalse
                  sx={{
                    marginRight: '8px',
                    'svg path': { stroke: !projects?.data?.length && 'gray' },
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
                disabled={!projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportFlagged' })}
              >
                <ExportFlaggedIcon sx={{ 'svg path': { color: !projects?.data?.length && 'gray', fill: !projects?.data?.length && 'gray' }, marginRight: '8px' }} />
                Export Flagged to CSV
              </MenuItem>

              <MenuItem
                disabled={!projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportUnflagged' })}
              >
                <ExportFlaggedIcon sx={{ 'svg path': { color: !projects?.data?.length && 'gray', fill: !projects?.data?.length && 'gray' }, marginRight: '8px' }} />
                Export Unflagged to CSV
              </MenuItem>
            </Menu>
          </Box>
        )
      }

      {
        controller.listingView === 'list' && (
          <Box sx={{ height: 'calc(100% - 185px)', width: '100%' }}>
            <SdTable
              loading={isLoading === true}
              keepNonExistentRowsSelected
              columns={getColumns}
              rows={projects?.data}
              // headerColor={darkPrimary.dark}
              getRowClassName={(e: GridRowClassNameParams<any>) => getRowClassName(e)}
              rowUniqFieldName="_id"
              density="compact"
              autoHeight={false}
              getRowId={(params) => params?._id}
              checkboxSelection
              disableRowSelectionOnClick
              rowSelectionBgColor="#007160"
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={setRowSelectionModel}
              paginationMode="server"
              // paginationModel={paginationModel}
              // onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              sortingMode="server"
              sortModel={sortModel}
              onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
              onColumnResize={(newColumns) => handleColumnResize(newColumns)}
              rowCount={projects.rowCount}
              // hideFooter={controller.listingView === 'stats'} OLD
              hideFooterPagination
              slots={{
                footer: () => <CustomFooter />
              }}
            />
          </Box>
        )
      }
      {
        controller.listingView === 'stats' && (
          <AnalysisGraph analysisType="duplication" graphData={summary} setViewType={setViewType} setSelectedJobRunTime={setSelectedJobRunTime} />
        )
      }

      <Dialog open={analysisTypeInfoDialog} onClose={() => setAnalysisTypeInfoDialog(false)} PaperProps={{ sx: { maxWidth: '800px', width: '800px', height: '640px' } }}>
        <DialogTitle sx={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
          <AnalysisInfoIcon />
          <Typography sx={{ fontSize: '24px', fontWeight: 600 }}>
            Analysis Type
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: '#2A2F3C', display: 'flex', gap: '16px', flexDirection: 'column' }}>
          <Box>
            <Box sx={{ display: 'flex', gap: '10px', paddingTop: '16px' }}>
              <ChecksumIcon />
              <Typography variant="h6">Checksum</Typography>
            </Box>
            <ul>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The duplicate analysis report is a grouped list of MD5 checksums. Only files with two or more duplicates are included below.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>For each MD5 checksum, the files with the same checksum are grouped together.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The total number of instances, total size and individual file details and size are also included.</li>
            </ul>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', gap: '10px' }}>
              <FileNameIcon />
              <Typography variant="h6">Fuzzy Filename</Typography>
            </Box>
            <ul>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The duplicate analysis report is a grouped list of unique identifiers rather than checksums. Only files with two or more duplicates are included below.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>For each identifier, the files whose filenames are within the same distance threshold are included in the same identifier.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The total number of instances, total size and individual file details and size are also included.</li>
            </ul>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', gap: '10px' }}>
              <FilePresentIcon sx={{ color: '#FFFFFFB2' }} />
              <Typography variant="h6">Fuzzy Clipname</Typography>
            </Box>
            <ul>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The duplicate analysis report is a grouped list of unique identifiers rather than checksums. Only files with two or more duplicates are included below.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>For each identifier, the files whose clipnames are within the same distance threshold are included in the same identifier.</li>
              <li style={{ fontSize: '14px', fontWeight: 400 }}>The total number of instances, total size and individual file details and size are also included.</li>
            </ul>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Unflag All records */}
      <ConfirmationDialog
        message="Are you sure you want to unflag all items on the current page?"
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

      {isFlagNewestDialogOpen && (
        <Dialog open={isFlagNewestDialogOpen} onClose={handleCloseFlagNewest}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
            <WarningIcon color="warning" fontSize="large" />
            <Typography color="inherit" sx={{ ml: 2 }} variant="inherit">
              Warning
            </Typography>
          </DialogTitle>
          <IconButton
            aria-label="close"
            onClick={handleCloseFlagNewest}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <Close />
          </IconButton>
          <DialogContent>
            Flag newest will only apply to the current page. Do you want to continue?
          </DialogContent>
          <DialogActions sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button
              color="primary"
              onClick={() => {
                localStorage.setItem('dontShowFlagNewestWarning', 'flagNewest');
                handleFlagOptions('latestInChecksum'); setRowSelectionModel([]);
                handleCloseFlagNewest();
              }}
            >
              Apply & Don&apos;t Show Again
            </Button>
            <Box sx={{ display: 'flex', gap: '10px' }}>
              <Button color="error" onClick={handleCloseFlagNewest}>No</Button>
              <Button color="success" onClick={() => { handleFlagOptions('latestInChecksum'); setRowSelectionModel([]); handleCloseFlagNewest(); }}>Yes</Button>
            </Box>
          </DialogActions>
        </Dialog>
      )}

      {!!showJsonPyload && (
        <SdShowJsonDialog
          open={showJsonPyload}
          handleClose={() => setShowJsonPayload(false)}
          handleToastOpen={handleToastOpen}
          data={[
            {
              jsonData: getDuplicationAnalysisPayload(),
              url: '/duplicateAnalysis/filter',
              urlHeader: 'Submission URL for Duplication Analysis Data',
              jsonHeader: 'Requested API Payload for Duplication Analysis Data',
              queryParamHeader: 'Requested API Query Params for Duplication Analysis Data',
              queryParams: {
                jobGuid,
                runId: runIdParam,
                lastRecordValue: paginationModel?.page !== 0 ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?._id : '',
                lastRecordId: (paginationModel?.page !== 0 && reqBody?.sortField?.length > 0) ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?.instances : ''
              },
              swaggerLink: '/duplicateAnalysis/postDuplicateanalysisFilter'
            },
            {
              jsonData: getDuplicationAnalysisPayload(),
              url: '/duplicateAnalysis/count',
              urlHeader: 'Submission URL for Duplication Analysis Count',
              jsonHeader: 'Requested API Payload for Duplication Analysis Count',
              queryParamHeader: 'Requested API Query Params for Duplication Analysis Count',
              queryParams: {
                jobGuid,
                runId: runIdParam
              },
              swaggerLink: '/duplicateAnalysis/postDuplicateanalysisCount'
            }
          ]}
        />
      )}
    </SdPageContainer>
  );
};
