/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-loop-func */
/* eslint-disable no-restricted-globals */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useState, useContext, useRef } from 'react';
import { Autocomplete, Box, IconButton, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Select, Slider, TextField, Tooltip, Typography, Menu, FormControlLabel, FormControl, Checkbox, InputAdornment, } from '@material-ui/core';
import {
  GridColDef,
  GridValueGetterParams,
  GridFooterContainer,
  GridSortModel,
  GridPagination,
} from '@mui/x-data-grid-pro';
import { darkDisabled, darkNeutral, darkPrimary, darkText, lightPrimary } from 'src/colors';
import { SdTable } from 'src/shared/components/sd-table';
import { AnalysisFilter } from 'src/components/analysisFilter/analysis-filter';
import { useSelection } from 'src/hooks/use-selection';
import { useParams, useNavigate } from 'react-router-dom';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { projectApi } from 'src/api/project';
import { StorageService } from 'src/api/storage-service';
import useToast from 'src/hooks/use-toast';
import { operatorsKey, storageFilterProperties, storageNumberKeys, legends, fileOptionStorage } from 'src/shared/utils/analysis-data';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { useSettings } from 'src/contexts/settings-context';
import { AnalysisGraph } from 'src/shared/components/analysis-graphs';
import { ProjectContext } from 'src/contexts/project-context';
import { useTheme } from '@mui/material/styles';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import { StorageDataReset } from 'src/icons/StorageDataReset';
import { canAddFolders } from 'src/shared/utils/can-add-folder';
import { usePopover } from 'src/hooks/use-popover';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder';
import { Filter as FilterIcon } from 'src/icons/filter';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import { SubmitCostAnalysis } from 'src/components/settings/submit-cost-analysis';
import { FlagTrue } from 'src/icons/flagTrue';
import { FlagFalse } from 'src/icons/flagFalse';
import { FlagColumnIcon } from 'src/icons/flagColumnIcon';
import { ExportAllIcon } from 'src/icons/exportAll';
import { ExportFlaggedIcon } from 'src/icons/exportFlagged';
import { ConfirmationDialog } from 'src/components/confirmation-dialog';
import { useDialog } from 'src/hooks/use-dialog';
import { FlagBrowse } from 'src/icons/FlagBrowse';
import { SdGridFooter } from 'src/shared/components/sd-grid-footer';
import debounce from 'src/shared/utils/debounce';
import { GetJsonIcon } from 'src/icons/get-json';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { InfoOutlined } from '@material-ui/icons';
import type { Filter } from '../types/filter';
import { StrorageAnalysisAdvInfoView } from './project-view-storage-adv-Info-dialog';

type StatusView = 'allJobs' | 'activeJobs' | 'successJobs' | 'issuesJobs' | 'failure';

const selectedLegend = {
  fileAgeCount: legends.age,
  fileAgeSize: legends.age,
  fileRangeCount: legends.range,
  fileRangeSize: legends.range,
  fileExtensionCount: legends.extension,
  fileExtensionSize: legends.extension,
};

const extensionTooltip = (str) => {
  const splitString = str?.split(' ')?.filter((itm) => itm);
  const tooltipTitle = splitString?.length >= 12 ? splitString?.slice(0, 12)?.join(', ')?.concat(` +${splitString?.length - 12} More`) : splitString?.join(',');
  return tooltipTitle;
};

const StorageAnalysisGraph = ({ data, maxValue, total }: any) => {
  const { key, age = null, range = null, extension = null, sdna } = data;
  const parentWidth = (total * 100) / maxValue;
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
                  <Tooltip title={`${extension ? (['jpg', 'mov', 'mp4']?.includes(ageKey) ? ageKey : 'other(s)') : ageKey} : ${+ageValue[key]}`} arrow>
                    <Box
                      style={{
                        cursor: 'pointer',
                        width: `${(+ageValue[key] / total) * 100}%`,
                        height: '10px',
                        backgroundColor: legends[(age && 'age') || (range && 'range') || (extension && 'extension')].find((itm) => itm?.apiLabel === ageKey)?.color || '#672ACB'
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

interface LegendOption {
  label: string;
  color: string;
}
interface CustomLegendProps {
  legendData: LegendOption[]
}
interface DataGridProPaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number,
  ) => void;
}

export function CustomLegend({ legendData }: CustomLegendProps) {
  return (
    <Box sx={{
      p: 1,
      display: 'flex',
      alignItems: 'center',
      flex: '1',
      gap: '10px',
      flexWrap: 'wrap',
      overflow: 'auto'
    }}
    >
      {legendData.map((item) => (
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'nowrap',
          gap: '7px'
        }}
        >
          <Box sx={{ height: '20px', width: '20px', borderRadius: '50%', backgroundColor: item.color }} />
          <Box sx={{
            fontSize: '12px',
            fontWeight: '500',
            lineHeight: '14px'
          }}
          >
            {item.label}

          </Box>
        </Box>
      ))}
    </Box>
  );
}

function TablePaginationActions(props: DataGridProPaginationActionsProps) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === 'rtl' ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowRight /> : <KeyboardArrowLeft />}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === 'rtl' ? <KeyboardArrowLeft /> : <KeyboardArrowRight />}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === 'rtl' ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

const getSortOrder = (model) => {
  if (model === 'desc') return -1;
  if (model === 'asc') return 1;
  if (model === '') return 0;
  return null;
};

export const ProjectStorageAnalysisAdvance = () => {
  let storageData = JSON.parse(localStorage.getItem('storageBetaData'));
  const { settings, saveSettings } = useSettings();
  // const { jobGuid } = useParams();
  const navigate: any = useNavigate();
  const { project: { projectTypeId, jobName, jobGuid, repoGuid, projectFlowDescription }, viewType, setViewType } = useContext(ProjectContext);
  const [selectedFileOption, setSelectedFileOption] = useState(storageData?.selectedFileOption || 'all');
  const [selectedProject, setSelectedProject] = useState('Select Project');
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [flag, setFlag] = useState(false);
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [legend, setLegend] = useState([]);
  const [maxValue, setMaxValue] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectList, setProjectList] = useState([]);
  const [projectListLoading, setProjectListLoading] = useState(true);
  const [maxDepth, setMaxDepth] = useState(20);
  const [selectedJobRunTime, setSelectedJobRunTime] = useState('');
  const [selectedRange, setSelectedRange] = useState([storageData?.depthMin, storageData?.depthMax]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRowData, setSelectedRowData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [condition, setCondition] = useState<any>('and');
  const [canAddFolder, setCanAddFolder] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState('');
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [pathFilter, setPathFilter]: any = useState();
  const [filterList, setFilterList] = useState([]);
  const [isCostAnalysis, setIsCostAnalysis] = useState(false);
  const [isUnflagAllDialogOpen, handleOpenUnflagAllDialog, handleCloseUnflagAll] = useDialog();
  const [exportDialog, setExportDialog] = useState({
    show: false,
    option: ''
  });
  const [flagRef, flagOpen, handleFlagOpen, handleFlagClose] = usePopover();
  const [projects, setProjects] = useState<any>({
    rowCount: 0,
    data: []
  });
  const [selectedRow, setSelectedRow] = useState(null);
  const [url, setUrl] = useState('');
  const [anchorRef, open, handleOpen, handleClose] = usePopover();
  const [controller, setController] = useState<Controller>({
    filters: [],
    page: 0,
    pageSize: 1000,
    query: '',
    sort: 'asc',
    sortBy: 'sourceDepth',
    statusView: 'allJobs',
    listingView: 'list'
  });

  const initialReqBody = {
    condition,
    // startFrom: controller.page * controller.pageSize,
    rowsPerPage: controller?.pageSize,
    sortField: controller?.sortBy || 'sourceDepth',
    sortOrder: getSortOrder(controller?.sort) || 1,
    sourceDepth: { gte: selectedRange[0] || 0, lte: selectedRange[1] || maxDepth },
    filterPayload: {}
  };

  const [reqBody, setReqBody] = useState(initialReqBody);

  const [sortModel, setSortModel] = useState<GridSortModel>([
    {
      field: controller?.sortBy || 'sourceDepth',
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
  const [showJsonPyload, setShowJsonPayload] = useState(false);
  const [runIdParam, setRunIdParam] = useState('');
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [extensionData, setExtensionData] = useState({});
  const columnWidth = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};
  // useEffect(() => {
  //   setReqBody({ ...reqBody, condition });
  // }, [condition]);

  const [
    selectedProjects,
  ] = useSelection(projects.data?.projects);

  const handlePaginationModelChange = (e) => {
    setReqBody({ ...reqBody, rowsPerPage: 1000 });
    // setController({ ...controller, page: e.page, pageSize: 1000 });
    setPaginationModel({ page: e, pageSize: 1000 });
    // saveSettings({ ...settings, pageNumber: e.page, pageSize: e?.pageSize });
    // getStorageAnalysisData({ ...reqBody, startFrom: e.page * 1000, rowsPerPage: 1000 });
  };

  function CustomFooter({ legendData }: CustomLegendProps): JSX.Element {
    const needed = ['mov', 'jpg', 'mp4', 'other(s)'];
    const filtered = legendData?.filter((item) => needed?.includes(item?.label));

    return (
      <GridFooterContainer>
        <Box display="flex" alignItems="center">
          <Tooltip title="Show JSON">
            <span>
              <IconButton size="medium" onClick={() => setShowJsonPayload(true)} sx={{ ml: '12px' }}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </span>
          </Tooltip>
          {
            projects?.data?.length > 0
            && <Typography marginLeft="10px" fontSize="13px">{rowSelectionModel.length > 0 ? `${rowSelectionModel.length} record(s) selected.` : 'No record(s) selected.'}</Typography>
          }
          {
            projects?.data?.length > 0
            && <CustomLegend legendData={['fileExtensionSize', 'fileExtensionCount']?.includes(selectedFileOption) ? filtered : legendData} />
          }
        </Box>
        <Box sx={{ minWidth: 'fit-content' }}>
          <SdGridFooter
            pagination={paginationModel}
            // startCount={(paginationModel.page * 1000) + 1}
            startCount={isLoading ? (paginationModel.page * 1001) + 1 : (projects?.data?.length > 0 ? (paginationModel.page * 1001) + 1 : 0)}
            // endCount={(paginationModel.page + 1) * 1000}
            endCount={isLoading ? (paginationModel.page + 1) * 1001 : (paginationModel.page * 1001) + projects?.data?.length}
            handlePaginationModelChange={handlePaginationModelChange}
            isNextDisable={!isNextPageAvailbale || isLoading}
            hidePageSizeSelection
            totalCount={`${totalCount}`}
            countLoading={countLoading}
          />
        </Box>

      </GridFooterContainer>
    );
  }

  const getStorageDataCount = async (payload) => {
    setCountLoading(true);
    const newPayload = { ...payload, ...payload?.filterPayload };
    delete newPayload?.filterPayload;
    !newPayload.sortField && delete newPayload.sortField;
    !newPayload.sortOrder && delete newPayload.sortOrder;
    !newPayload.sourceDepth?.gte && !newPayload.sourceDepth?.lte && delete newPayload.sourceDepth;
    // delete newPayload.rowsPerPage;
    // delete newPayload.sortField;
    try {
      const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);
      const resultCount = await projectApi.getStorageAnalysisBetaCount(repoGuid, runId, newPayload);
      setTotalCount(resultCount?.totalCount);
    } catch (err) {
      console.error(err);
    } finally {
      setCountLoading(false);
    }
  };

  const getStorageAnalysisData = async (payload,
    lastRecordId = (paginationModel?.page !== 0 ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?._id : ''),
    lastRecordValue = ((paginationModel?.page !== 0 && payload?.sortField?.length > 0) ? pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record[payload?.sortField] : '')) => {
    try {
      if (summary?.length > 0) {
        setIsLoading(true);
        const newPayload = { ...payload, ...payload?.filterPayload };
        delete newPayload?.filterPayload;
        !newPayload.sortField && delete newPayload.sortField;
        !newPayload.sortOrder && delete newPayload.sortOrder;
        !newPayload.sourceDepth?.gte && !newPayload.sourceDepth?.lte && delete newPayload.sourceDepth;
        // if (!newPayload?.sortField) newPayload.sortField = 'sdnaSourceDepth';
        // if (!newPayload.sortOrder) newPayload.sortOrder = 1;
        setIsLoading(true);
        const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);
        const result = await projectApi.getStorageAnalysisAdvance(repoGuid, newPayload);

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
        const extensionDetails = (item) => {
          const { sdna: { extensionBasedCount, extensionBasedSize } } = item;
          const merged = {};

          Object.keys(extensionBasedCount || {})?.forEach((key) => {
            merged[key] = {
              count: extensionBasedCount[key],
              size: extensionBasedSize[key] ?? 0,
            };
          });
          return merged;
        };

        setProjects(() => ({
          rowCount: result?.totalRecords,
          data: result?.finalResults?.map((itm) => ({ ...itm, extension: extensionDetails(itm) }))
        }));
        setIsNextPageAvailable(result?.isNextPageAvailable);
        const last = result?.finalResults?.map((itm) => ({ ...itm, extension: extensionDetails(itm) }))?.at(-1);
        if (last) {
          const temp = pageWiseLateRecords?.filter((e) => e?.page !== paginationModel?.page);
          setPageWiseLastRecords([...temp, { page: paginationModel?.page,
            record: {
              ...last,
              sourceDepth: last?.sdna?.sourceDepth,
              sdnaSourcePath: last?.sdna?.sourcePath,
              filesCount: last?.files?.count,
              filesSize: last?.files?.size
            } }]);
        }
        setMaxDepth(result?.maxSourceDepth);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedJobRunTime?.length > 0) {
      getStorageAnalysisData(reqBody).catch(console.error);
    }
  }, [selectedJobRunTime, reqBody]);

  useEffect(() => {
    if (selectedJobRunTime?.length > 0) {
      getStorageDataCount(reqBody).catch(console.error);
    }
  }, [selectedJobRunTime]);

  useEffect(() => {
    if (selectedRange.length === 2) {
      setPaginationModel({ ...paginationModel, page: 0 });
      debounce(() => {
        getStorageAnalysisData({ ...reqBody, sourceDepth: { gte: selectedRange[0], lte: selectedRange[1] } });
        getStorageDataCount({ ...reqBody, sourceDepth: { gte: selectedRange[0], lte: selectedRange[1] } }).catch(console.error);
      }, 1000);
    }
  }, [selectedRange]);

  // Persist Functionality

  useEffect(() => {
    if (selectedJobRunTime !== '') {
      const sotrageAnalysisData = { selectedJobRunTime, selectedFileOption, depthMin: selectedRange[0], depthMax: selectedRange[1] };
      localStorage.setItem('storageBetaData', JSON.stringify(sotrageAnalysisData));
    }
  }, [selectedJobRunTime, selectedFileOption, selectedRange]);

  // Filter Functionality

  // const getFilteredData = (body = reqBody) => {
  //   getStorageAnalysisData(body);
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
        if (storageNumberKeys.includes(objKey)) return +obj.value;
        if (!storageNumberKeys.includes(objKey)) return obj.value;
        return '';
      };
      objValues.forEach((obj) => {
        tempObj = {
          ...tempObj,
          [operatorsKey[obj.operator.value]]: objKey === 'modTime' ? new Date(obj.value).toISOString()
            : getKeyValue(obj),
        };
      });

      filterParams = {
        ...filterParams, [objKey]: tempObj
      };
    });
    delete filterParams[''];
    // @ts-ignore
    setReqBody({ ...initialReqBody, filterPayload: { ...(isClear && {}) }, filterPayload: { ...filterParams }, sourceDepth: { gte: selectedRange[0], lte: selectedRange[1] }, condition: conditionType });
    // @ts-ignore
    getStorageDataCount({ ...initialReqBody, filterPayload: { ...(isClear && {}) }, filterPayload: { ...filterParams }, sourceDepth: { gte: selectedRange[0], lte: selectedRange[1] }, condition: conditionType }).catch(console.error);
    setPaginationModel({ ...paginationModel, page: 0 });
    // @ts-ignore
    // getFilteredData({ ...initialReqBody, ...(isClear && {}), ...filterParams, sdnaSourceDepth: { gte: selectedRange[0], lte: selectedRange[1] } });
    // getStorageAnalysisData({ ...reqBody, ...filterParams });
  };

  const handleFiltersClear = (): void => {
    setController({
      ...controller,
      page: 0,
      filters: []
    });
    setReqBody({ ...initialReqBody, sortField: sortModel[0]?.field, sortOrder: getSortOrder(sortModel[0]?.sort) });
    getStorageDataCount({ ...initialReqBody, sortField: sortModel[0]?.field, sortOrder: getSortOrder(sortModel[0]?.sort) }).catch(console.error);
    setPaginationModel({ ...paginationModel, page: 0 });
    // getStorageAnalysisData(initialReqBody);
  };

  const handleQueryChange = (newQuery: string): void => {
    setController({
      ...controller,
      page: 0,
      query: newQuery
    });
  };

  const getProjects = async () => {
    try {
      setProjectListLoading(true);
      const result: any = await projectApi.getAllJobs(projectTypeId === 10 ? 'DISK' : 'CLOUD');
      if (result) {
        const records = [];
        result?.forEach((job) => {
          if (job.projectName !== jobName) { records.push({ label: job.projectName, value: job.jobGuid }); }
        });
        setProjectList(records);
      }
    } catch (err) {
      console.error(err);
    }
    setProjectListLoading(false);
  };

  useEffect(() => {
    if (viewType) setController({ ...controller, listingView: 'list', sortBy: 'sourceDepth', sort: 'asc' });
  }, [viewType]);

  // Summary Cards Functionality

  const getSummaryData = async () => {
    // setSelectedJobRunTime('Select Job Run Time');
    try {
      // const tempJobGuid = '5ADD8873-5870-3081-BA90-5C140524DA62';
      const result = await projectApi.getStorageSummary(jobGuid);
      if (result.length > 0) {
        const newResult = result.map((itm) => ({ ...itm, runDate: itm.runDate.replace('T', ' ').replace('.000Z', '') }));
        newResult.sort((a, b) => new Date(b?.runDate)?.getTime() - new Date(a?.runDate)?.getTime());
        setSummary(newResult);

        if (storageData?.selectedJobRunTime && newResult.find((file) => file.runDate === storageData.selectedJobRunTime)) {
          setSelectedJobRunTime(storageData.selectedJobRunTime);
        } else {
          setSelectedJobRunTime(newResult[0].runDate);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      // setIsStatsLoading(false);
    }
  };
  useEffect(() => {
    getSummaryData();
  }, []);

  // useEffect(() => {
  //   setSelectedRange([0, storageData?.depthMax || maxDepth]);
  // }, [maxDepth]);

  const resetFunction = () => {
    setSelectedRange([0, maxDepth]);
    setPaginationModel({ page: 0, pageSize: 1000 });
    localStorage.removeItem('storageBetaData');
    storageData = null;
    setSelectedFileOption('all');
    setSelectedJobRunTime(summary?.[0].runDate);
  };

  const handleFlagOptions = async (option = '', list = rowSelectionModel) => {
    try {
      const { runId } = summary.find((item) => item.runDate === selectedJobRunTime);
      handleClose();
      setIsLoading(true);
      let result: any;
      if (['flag', 'unflag', 'unflagAll'].includes(option)) {
        const payload = {
          // flagType: option === 'unflagAll' ? 'all' : 'selected',
          flagType: 'selected',
          listOfRecords: option === 'unflagAll' ? projects?.data?.map((e) => e?._id) : list,
          setFlag: !['unflag', 'unflagAll'].includes(option),
          // ...(option === 'unflagAll') && { jobGuid },
          // ...(option === 'unflagAll') && { runId },
          // ...(option === 'unflagAll' && Object?.keys(reqBody?.filterPayload)?.length > 0) && { filterPayload: { ...reqBody?.filterPayload, condition: reqBody?.condition } }
        };
        result = await projectApi.applyFlag('storage', payload);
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
      } else if (['exportAll', 'exportFlagged', 'exportUnflagged'].includes(option)) {
        const payload = {
          jobGuid,
          runId,
          projectName: jobName,
          flowType: projectFlowDescription,
          reportType: 'Storage Analysis',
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
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err?.data?.message
      });
    } finally {
      setIsLoading(false);
    }
  };
  // SD Table Functionality

  const columnsForList = useMemo(() => {
    if (selectedFileOption === 'all') {
      const columns: GridColDef[] = [
        // {
        //   field: 'flagIcon',
        //   sortable: false,
        //   width: 50,
        //   resizable: false,
        //   renderHeader: () => (
        //     <FlagColumnIcon />
        //   ),
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { flag: _flag, _id } } = params;
        //     return (
        //       <>
        //         {
        //           _flag ? <FlagTrue onClick={() => handleFlagOptions(_flag ? 'unflag' : 'flag', [_id])} /> : <FlagFalse onClick={() => handleFlagOptions(_flag ? 'unflag' : 'flag', [_id])} />
        //         }
        //       </>
        //     );
        //   }
        // },
        // Source Depth
        {
          field: 'sourceDepth',
          headerName: 'Depth',
          description: 'Source Depth',
          width: columnWidth?.storage?.['Source Depth'] || 100,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { sdna: { sourceDepth = 0 } } }: any = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {sourceDepth}
              </Typography>
            );
          },
        },

        // Full Source Path
        {
          field: 'sdnaSourcePath',
          headerName: 'Path',
          description: 'Source path',
          width: columnWidth?.storage?.Path || 550,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { sdna: { sourcePath } } } = params;

            return (
              <Tooltip title={sourcePath || ''} arrow>
                <Typography
                  variant="subtitle2"
                  fontWeight={400}
                  noWrap
                >
                  {sourcePath}
                </Typography>
              </Tooltip>
            );
          },
        },

        // Info Icon
        {
          field: 'infoIcon',
          headerName: 'Info',
          width: 40,
          sortable: false,
          resizable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row } = params;
            const { isDir, file, metadata } = row;
            const data = metadata?.find((item) => (item?.name === 'frameio-proxy-asset-id' && item?.templateType === 'application'));
            return (
              <IconButton
                size="small"
                onClick={() => {
                  setExtensionData(row?.sdna);
                  setIsInfoOpen(true);
                }}
                // disabled={row?.primary === false}
              >
                <InfoOutlined fontSize="small" color="disabled" />
              </IconButton>

            );
          },
        },

        // File Count
        {
          field: 'filesCount',
          headerName: 'File Count',
          width: columnWidth?.storage?.['File Count'] || 130,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { files: { count } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // File Size
        {
          field: 'filesSize',
          headerName: 'File Size',
          width: columnWidth?.storage?.['File Size'] || 160,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { files: { size } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${+((+size).toFixed(2))} GB`}
              </Typography>
            );
          },
        },

        // < 1 Wk Count
        {
          field: 'dateAccessedLessThan1wkCount',
          headerName: 'Accessed < 1 Wk Count',
          width: columnWidth?.storage?.['< 1 Wk Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { lessThan1Wk: { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // < 1 Wk Size
        {
          field: 'dateAccessedLessThan1wkSize',
          headerName: 'Accessed < 1 Wk Size',
          width: columnWidth?.storage?.['< 1 Wk Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { lessThan1Wk: { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>

            );
          },
        },

        // 1 Wk - 1 Mo Count
        {
          field: 'dateAccessed1wkTo1moCount',
          headerName: 'Accessed 1 Wk - 1 Mo Count',
          width: columnWidth?.storage?.['1 Wk - 1 Mo Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '1WkTo1Mo': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>

            );
          },
        },

        //  1 Wk - 1 Mo Size
        {
          field: 'dateAccessed1wkTo1moSize',
          headerName: 'Accessed 1 Wk - 1 Mo Size',
          width: columnWidth?.storage?.['1 Wk - 1 Mo Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '1WkTo1Mo': { size } } } } = params;

            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // 1 Mo - 6 Mo Count
        {
          field: 'dateAccessed1moTo6moCount',
          headerName: 'Accessed 1 Mo - 6 Mo Count',
          width: columnWidth?.storage?.['1 Mo - 6 Mo Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '1MoTo6Mo': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // 1 Mo - 6 Mo Size
        {
          field: 'dateAccessed1moTo6moSize',
          headerName: 'Accessed 1 Mo - 6 Mo Size',
          width: columnWidth?.storage?.['1 Mo - 6 Mo Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '1MoTo6Mo': { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // 6 Mo - 1 Yr Count
        {
          field: 'dateAccessed6moTo1yrCount',
          headerName: 'Accessed 6 Mo - 1 Yr Count',
          width: columnWidth?.storage?.['6 Mo - 1 Yr Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '6MoTo1Yr': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // 6 Mo - 1 Yr Size
        {
          field: 'dateAccessed6moTo1yrSize',
          headerName: 'Accessed 6 Mo - 1 Yr Size',
          width: columnWidth?.storage?.['6 Mo - 1 Yr Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { '6MoTo1Yr': { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // > 1 Yr Count
        {
          field: 'dateAccessedMoreThan1yrCount',
          headerName: 'Accessed > 1 Yr Count',
          width: columnWidth?.storage?.['> 1 Yr Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { moreThan1Yr: { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // > 1 Yr Size
        {
          field: 'dateAccessedMoreThan1yrSize',
          headerName: 'Accessed > 1 Yr Size',
          width: columnWidth?.storage?.['> 1 Yr Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateAccessed: { moreThan1Yr: { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },
        // dateModified
        // < 1 Wk Count
        {
          field: 'dateModifiedLessThan1wkCount',
          headerName: 'Modified < 1 Wk Count',
          width: columnWidth?.storage?.['< 1 Wk Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { lessThan1Wk: { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // < 1 Wk Size
        {
          field: 'dateModifiedLessThan1wkSize',
          headerName: 'Modified < 1 Wk Size',
          width: columnWidth?.storage?.['< 1 Wk Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { lessThan1Wk: { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>

            );
          },
        },

        // 1 Wk - 1 Mo Count
        {
          field: 'dateModified1wkTo1moCount',
          headerName: 'Modified 1 Wk - 1 Mo Count',
          width: columnWidth?.storage?.['1 Wk - 1 Mo Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '1WkTo1Mo': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>

            );
          },
        },

        //  1 Wk - 1 Mo Size
        {
          field: 'dateModified1wkTo1moSize',
          headerName: 'Modified 1 Wk - 1 Mo Size',
          width: columnWidth?.storage?.['1 Wk - 1 Mo Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '1WkTo1Mo': { size } } } } = params;

            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // 1 Mo - 6 Mo Count
        {
          field: 'dateModified1moTo6moCount',
          headerName: 'Modified 1 Mo - 6 Mo Count',
          width: columnWidth?.storage?.['1 Mo - 6 Mo Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '1MoTo6Mo': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // 1 Mo - 6 Mo Size
        {
          field: 'dateModified1moTo6moSize',
          headerName: 'Modified 1 Mo - 6 Mo Size',
          width: columnWidth?.storage?.['1 Mo - 6 Mo Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '1MoTo6Mo': { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // 6 Mo - 1 Yr Count
        {
          field: 'dateModified6moTo1yrCount',
          headerName: 'Modified 6 Mo - 1 Yr Count',
          width: columnWidth?.storage?.['6 Mo - 1 Yr Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '6MoTo1Yr': { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // 6 Mo - 1 Yr Size
        {
          field: 'dateModified6moTo1yrSize',
          headerName: 'Modified 6 Mo - 1 Yr Size',
          width: columnWidth?.storage?.['6 Mo - 1 Yr Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { '6MoTo1Yr': { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // > 1 Yr Count
        {
          field: 'dateModifiedMoreThan1yrCount',
          headerName: 'Modified > 1 Yr Count',
          width: columnWidth?.storage?.['> 1 Yr Count'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { moreThan1Yr: { count } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // > 1 Yr Size
        {
          field: 'dateModifiedMoreThan1yrSize',
          headerName: 'Modified > 1 Yr Size',
          width: columnWidth?.storage?.['> 1 Yr Size'] || 130,
          sortable: false,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { dateModified: { moreThan1Yr: { size } } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${size} GB`}
              </Typography>
            );
          },
        },

        // // File Ext 1
        // {
        //   field: 'sdnaExtension1Ext',
        //   headerName: 'File Ext 1',
        //   width: columnWidth?.storage?.['File Ext 1'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension1Ext: extension } } } = params;
        //     return (

        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {extension}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 1 - Count
        // {
        //   field: 'sdnaExtension1Files',
        //   headerName: 'File Ext 1 - Count',
        //   width: columnWidth?.storage?.['File Ext 1 - Count'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension1Files: count } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {count}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 1 - Size
        // {
        //   field: 'sdnaExtension1Size',
        //   headerName: 'File Ext 1 - Size',
        //   width: columnWidth?.storage?.['File Ext 1 - Size'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension1Size: size } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {`${size} GB`}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 2
        // {
        //   field: 'sdnaExtension2Ext',
        //   headerName: 'File Ext 2',
        //   width: columnWidth?.storage?.['File Ext 2'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension2Ext: extension } } } = params;

        //     return (

        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {extension}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 2 - Count
        // {
        //   field: 'sdnaExtension2Files',
        //   headerName: 'File Ext 2 - Count',
        //   width: columnWidth?.storage?.['File Ext 2 - Count'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension2Files: count } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {count}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 2 - Size
        // {
        //   field: 'sdnaExtension2Size',
        //   headerName: 'File Ext 2 - Size',
        //   width: columnWidth?.storage?.['File Ext 2 - Size'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension2Size: size } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {`${size} GB`}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 3
        // {
        //   field: 'sdnaExtension3Ext',
        //   headerName: 'File Ext 3',
        //   width: columnWidth?.storage?.['File Ext 3'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension3Ext: extension } } } = params;
        //     return (

        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {extension}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 3 - Count
        // {
        //   field: 'sdnaExtension3Files',
        //   headerName: 'File Ext 3 - Count',
        //   width: columnWidth?.storage?.['File Ext 3 - Count'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension3Files: count } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {count}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 3 - Size
        // {
        //   field: 'sdnaExtension3Size',
        //   headerName: 'File Ext 3 - Size',
        //   width: columnWidth?.storage?.['File Ext 3 - Size'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension3Size: size } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {`${size} GB`}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 4
        // {
        //   field: 'sdnaExtension4Ext',
        //   headerName: 'File Ext 4',
        //   width: columnWidth?.storage?.['File Ext 4'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension4Ext: extension } } } = params;

        //     return (

        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {extension}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 4 - Count
        // {
        //   field: 'sdnaExtension4Files',
        //   headerName: 'File Ext 4 - Count',
        //   width: columnWidth?.storage?.['File Ext 4 - Count'] || 130,
        //   sortable: false,
        //   valueGetter: (params) => +params?.row?.sdna?.['extension-4-files'],
        //   sortComparator: (v1, v2) => v1 - v2,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension4Files: count } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {count}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext 4 - Size
        // {
        //   field: 'sdnaExtension4Size',
        //   headerName: 'File Ext 4 - Size',
        //   width: columnWidth?.storage?.['File Ext 4 - Size'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extension4Size: size } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {`${size} GB`}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext Other
        // {
        //   field: 'sdnaExtensionOtherExt',
        //   headerName: 'File Ext Oth',
        //   width: columnWidth?.storage?.['File Ext Oth'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extensionOtherExt: extension } } } = params;

        //     return (

        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {extension}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext Other - Count
        // {
        //   field: 'sdnaExtensionOtherFiles',
        //   headerName: 'File Ext Oth - Count',
        //   width: columnWidth?.storage?.['File Ext Oth - Count'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extensionOtherFiles: count } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {count}
        //       </Typography>

        //     );
        //   },
        // },

        // // File Ext Other - Size
        // {
        //   field: 'sdnaExtensionOtherSize',
        //   headerName: 'File Ext Oth - Size',
        //   width: columnWidth?.storage?.['File Ext Oth - Size'] || 130,
        //   sortable: false,
        //   disableColumnMenu: false,
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { sdna: { extensionOtherSize: size } } } = params;
        //     return (
        //       <Typography
        //         variant="subtitle2"
        //         fontWeight={400}
        //         noWrap
        //       >
        //         {`${size} GB`}
        //       </Typography>
        //     );
        //   },
        // },

      ];
      return columns;
    }
    return [];
  }, [selectedFileOption, projects]);

  const columnsForStats = useMemo(() => {
    if (selectedFileOption) {
      if (selectedRow && selectedFileOption.includes('Extension')) {
        const data = selectedLegend[selectedFileOption];
        const result = data.map((itm) => ({
          ...itm,
          label: itm.apiLabel === 'extensionOtherExt'
            ? (selectedRow[itm.apiLabel] ? <Tooltip title={extensionTooltip(selectedRow[itm.apiLabel] || '')}><span>other(s)</span></Tooltip> : null)
            : selectedRow[itm.apiLabel]
        })).filter((itm) => itm.label);
      } else {
        setLegend(selectedLegend[selectedFileOption] ?? []);
      }

      if (selectedFileOption.includes('Count')) {
        const values = projects?.data?.length > 0 && projects.data.map((itm) => +((+itm.files.count).toFixed(2)));
        if (projects?.data?.length > 0) setMaxValue(() => Math.max(...values || 0));
      } else if (selectedFileOption.includes('Size')) {
        const values = projects?.data?.length > 0 && projects.data.map((itm) => +((+itm.files.size).toFixed(2)));
        if (projects?.data?.length > 0) setMaxValue(() => Math.max(...values || 0));
      }

      const columnArray: GridColDef[] = [
        // {
        //   field: 'flagIcon',
        //   sortable: false,
        //   width: 50,
        //   resizable: false,
        //   renderHeader: () => (
        //     <FlagColumnIcon />
        //   ),
        //   renderCell: (params: GridValueGetterParams) => {
        //     const { row: { flag: _flag, _id } } = params;
        //     return (
        //       <>
        //         {
        //           _flag ? <FlagTrue onClick={() => handleFlagOptions(_flag ? 'unflag' : 'flag', [_id])} /> : <FlagFalse onClick={() => handleFlagOptions(_flag ? 'unflag' : 'flag', [_id])} />
        //         }
        //       </>
        //     );
        //   }
        // },
        // Source Deapth
        {
          field: 'sourceDepth',
          headerName: 'Depth',
          description: 'Source Depth',
          width: columnWidth?.storage?.Depth || 100,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { sdna: { sourceDepth = 0 } } }: any = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {sourceDepth}
              </Typography>
            );
          },
        },

        // Full Source Path
        {
          field: 'sourceDepth',
          headerName: 'Path',
          description: 'Source Path',
          width: columnWidth?.storage?.Path || 600,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { sdna: { sourcePath } } } = params;
            return (
              <Tooltip title={sourcePath || ''} arrow>
                <Typography
                  variant="subtitle2"
                  fontWeight={400}
                  noWrap
                >
                  {sourcePath}
                </Typography>
              </Tooltip>
            );
          },
        },

        // File Count
        {
          field: 'filesCount',
          headerName: 'File Count',
          width: columnWidth?.storage?.['File Count'] || 140,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { files: { count } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {count}
              </Typography>
            );
          },
        },

        // File Size
        {
          field: 'filesSize',
          headerName: 'File Size',
          width: columnWidth?.storage?.['File Size'] || 140,
          disableColumnMenu: false,
          renderCell: (params: GridValueGetterParams) => {
            const { row: { files: { size } } } = params;
            return (
              <Typography
                variant="subtitle2"
                fontWeight={400}
                noWrap
              >
                {`${+((+size).toFixed(2))} GB`}
              </Typography>
            );
          },
        },

        // Graphs
        ...(['fileRangeCount', 'fileExtensionCount', 'fileRangeSize', 'fileExtensionSize'].includes(selectedFileOption)
          ? [{
            field: 'details',
            headerName: `${fileOptionStorage?.find((itm) => itm?.value === selectedFileOption)?.label}`,
            width: 500,
            sortable: false,
            disableColumnMenu: false,
            renderCell: (params: GridValueGetterParams) => {
              const {
                row: {
                  files,
                  dateAccessed: age,
                  fileSizeRanges: range,
                  sdna,
                  extension,
                },
              } = params;
              const { extensionBasedSize, extensionBasedCount } = sdna;
              const { count, size } = files;
              const graphWidth = selectedFileOption === 'fileCount'
                ? (+count * 100) / maxValue
                : (+size * 100) / maxValue;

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
                  {(selectedFileOption === 'fileCount'
              || selectedFileOption === 'fileSize') ? (
                <Box display="flex" flexDirection="column" p="10px 0px" width="100%">
                  <Box display="flex" alignItems="center" justifyContent="start">
                    <div
                      style={{
                        height: '10px',
                        width: `calc(${graphWidth}% + 2px)`,
                        backgroundColor: !graphWidth
                          ? 'silver'
                          : selectedFileOption === 'fileCount'
                            ? '#AF4BCE'
                            : '#1976D2',
                        marginRight: '8px',
                        cursor: 'pointer',
                      }}
                    />
                  </Box>
                </Box>
                    ) : (
                      <StorageAnalysisGraph
                        key={selectedFileOption}
                        data={currGraphData[selectedFileOption]}
                        maxValue={maxValue}
                        total={
                  selectedFileOption?.includes('Count') ? +count : +size
                }
                      />
                    )}
                </>
              );
            },
          }]
          : []),
        ...(!['fileRangeCount', 'fileExtensionCount', 'fileRangeSize', 'fileExtensionSize'].includes(selectedFileOption)
          ? [{
            field: 'Accessed_details',
            headerName: `Accessed ${
              fileOptionStorage?.find((itm) => itm?.value === selectedFileOption)?.label
            }`,
            width: 500,
            sortable: false,
            disableColumnMenu: false,
            renderCell: (params: GridValueGetterParams) => {
              const {
                row: {
                  files,
                  dateAccessed: age,
                  fileSizeRanges: range,
                  sdna: { extensionBasedCount, extensionBasedSize },
                  extension,
                },
              } = params;

              const { count, size } = files;
              const graphWidth = selectedFileOption === 'fileCount'
                ? (+count * 100) / maxValue
                : (+size * 100) / maxValue;

              const currGraphData = {
                fileAgeCount: { age, key: 'count' },
                fileAgeSize: { age, key: 'size' },
                fileRangeCount: { range, key: 'count' },
                fileRangeSize: { range, key: 'size' },
                fileExtensionCount: { extensionBasedCount, key: 'count' },
                fileExtensionSize: { extensionBasedSize, key: 'size' },
              };

              return (
                <>
                  {(selectedFileOption === 'fileCount'
              || selectedFileOption === 'fileSize') ? (
                <Box display="flex" flexDirection="column" p="10px 0px" width="100%">
                  <Box display="flex" alignItems="center" justifyContent="start">
                    <div
                      style={{
                        height: '10px',
                        width: `calc(${graphWidth}% + 2px)`,
                        backgroundColor: !graphWidth
                          ? 'silver'
                          : selectedFileOption === 'fileCount'
                            ? '#AF4BCE'
                            : '#1976D2',
                        marginRight: '8px',
                        cursor: 'pointer',
                      }}
                    />
                  </Box>
                </Box>
                    ) : (
                      <StorageAnalysisGraph
                        key={selectedFileOption}
                        data={currGraphData[selectedFileOption]}
                        maxValue={maxValue}
                        total={
                  selectedFileOption.includes('Count') ? +count : +size
                }
                      />
                    )}
                </>
              );
            },
          }]
          : []),
        ...(!['fileRangeCount', 'fileExtensionCount', 'fileRangeSize', 'fileExtensionSize'].includes(selectedFileOption)
          ? [{
            field: 'Modified_details',
            headerName: `Modified ${fileOptionStorage?.find((itm) => itm?.value === selectedFileOption)?.label}`,
            // width: columnWidth?.storage?.[fileOptionStorage?.find((itm) => itm?.value === selectedFileOption)?.label] || 500,
            width: 500,
            sortable: false,
            disableColumnMenu: false,
            renderCell: (params: GridValueGetterParams) => {
              const { row: { files, dateModified: age, fileSizeRanges: range, sdna, extension } } = params;
              const { count, size } = files;
              const graphWidth = selectedFileOption === 'fileCount' ? (+count * 100) / (maxValue) : (+size * 100) / maxValue;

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
                  (selectedFileOption === 'fileCount') || (selectedFileOption === 'fileSize') ? (
                    <Box display="flex" flexDirection="column" padding="10px 0px" width="100%">
                      <Box display="flex" alignItems="center" justifyContent="start">
                        <div
                          style={{
                            height: '10px',
                            width: `calc(${graphWidth}% + 2px)`,
                            backgroundColor: !graphWidth ? 'silver' : (selectedFileOption === 'fileCount' ? '#AF4BCE' : '#1976D2'),
                            marginRight: '8px',
                            cursor: 'pointer'
                          }}
                        />
                      </Box>
                    </Box>
                  ) : <StorageAnalysisGraph key={selectedFileOption} data={currGraphData[selectedFileOption]} maxValue={maxValue} total={selectedFileOption.includes('Count') ? +count : +size} />
                }
                </>
              );
            },
          }] : [])
      ];
      return columnArray.filter((itm) => (selectedFileOption.includes('Count') ? !(['File Size']?.includes(itm.headerName)) : !(['File Count', 'Modified File Count']?.includes(itm.headerName))));
    }
    return [];
  }, [selectedFileOption, maxValue, selectedRow, projects]);

  useEffect(() => {
    if (projects?.data?.length) {
      const data = JSON.parse(localStorage.getItem('storageSelectedFiles'));
      const storedSelected = projects?.data?.filter((e) => data?.includes(e?._id));
      if (storedSelected?.length > 0) setRowSelectionModel(data);
      setSelectedRowData(storedSelected);
    }
  }, [projects?.data]);

  const handleRowSelectionModelChange = (fileNames) => {
    // setIsFilterActive(false);
    let selectedFileNames;
    if (rowSelectionModel.length > 0 && fileNames.length === 0) {
      selectedFileNames = rowSelectionModel;
    } else {
      selectedFileNames = fileNames;
    }

    const selectedData = projects?.data?.length && (projects?.data?.filter((e) => selectedFileNames?.includes(e?._id)));
    setSelectedRowData(selectedData);

    localStorage.setItem('storageSelectedFiles', JSON.stringify(selectedFileNames));
    setRowSelectionModel(selectedFileNames);

    if (flag) {
      if (fileNames.length === 0) {
        localStorage.removeItem('storageSelectedFiles');
        setRowSelectionModel([]);
      }
    }
    setFlag(true);
  };

  const handleSortModelChange = (newSortModel) => {
    setSortModel(newSortModel);
    setController({ ...controller, sortBy: newSortModel[0]?.field, sort: newSortModel[0]?.sort });
    setPaginationModel({ page: 0, pageSize: 1000 });
    setPageWiseLastRecords([]);
    setReqBody({ ...reqBody, sourceDepth: { gte: selectedRange[0], lte: selectedRange[1] }, sortField: newSortModel[0]?.field, sortOrder: getSortOrder(newSortModel[0]?.sort) });
    // getStorageAnalysisData({
    //   ...reqBody,
    //   sdnaSourceDepth: { gte: selectedRange[0], lte: selectedRange[1] },
    //   sortField: newSortModel[0]?.field,
    //   sortOrder: getSortOrder(newSortModel[0]?.sort)
    // });
  };

  const handleRowDoubleClick = (e) => {
    localStorage.setItem('sourcePath', e.row.sdna.sourcePath);
    navigate(`/dashboard/projects/${jobGuid}/browse&search`);
  };

  const handleColumnResize = (newColumns) => {
    const headerName = newColumns?.colDef?.headerName;
    const existingData = JSON.parse(localStorage.getItem('projectColumnWidth')) || {};

    // Merge existing data with new data
    const mergedData = {
      ...existingData,
      storage: {
        ...existingData?.storage,
        [headerName]: newColumns?.width
      }
    };

    // Update localStorage with the merged data
    localStorage.setItem('projectColumnWidth', JSON.stringify(mergedData));
  };

  const onSelectedProjectChange = async (projectName) => {
    setSelectedProject(projectName);
    if (projectName) {
      try {
        const guid = projectList?.find((item) => item.label === projectName)?.value;
        if (guid) {
          const result: any = await projectApi.getLoadJobSource(guid);
          const existingPaths = result?.sourceFolders.map((item) => item.path);

          const selected = [];
          rowSelectionModel?.length > 0 && rowSelectionModel.forEach((item) => {
            const check = projects.data.find((itm) => itm._id === item).sdna.sourcePath;
            selected.push(check);
          });

          const { resultlt, msg } = canAddFolders(existingPaths, selected, 'source');
          setCanAddFolder(result);
          setError(msg);
        }
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.data.message
        });
      }
    }
  };

  const getCloudCostBaseUrl = async () => {
    try {
      const resp = await projectApi.getSystemSetting('cloudCost');
      setUrl(resp?.systemSettings?.settings?.baseURL);
    } catch (errors) {
      console.log(errors);
      handleToastOpen({
        status: false,
        message: errors?.data?.message
      });
    }
  };

  const handleAddPathActions = async (shouldJump) => {
    if (shouldJump === null) {
      setIsModalOpen(false); setSelectedProject('Select Project');
    } else {
      try {
        setProjectListLoading(true);
        const targetJobId = projectList?.find((itm) => itm.label === selectedProject).value;
        const tempArr = [];
        rowSelectionModel?.length > 0 && rowSelectionModel.forEach((item) => {
          const check = projects.data.find((itm) => itm._id === item).sdna.sourcePath;
          tempArr.push(check);
        });
        const folderList = tempArr.join('|');
        const result = await StorageService.addPathsToProject(targetJobId, selectedProject, folderList, '');
        handleToastOpen({
          status: true,
          message: result.message
        });
        setTimeout(() => {
          setIsModalOpen(false);
          shouldJump && navigate(`/dashboard/projects/${targetJobId}/Folders`, { state: { state: { type: 'store' } }, replace: true });
        }, 1000);
      } catch (err) {
        handleToastOpen({
          status: false,
          message: err.message
        });
      } finally {
        setProjectListLoading(false);
      }
    }
    setCanAddFolder(true);
  };

  const handleAddPathToFilter = () => {
    const storageFilters = JSON.parse(localStorage.getItem('filters'));
    setIsFilterActive(true);
    let path = '';
    rowSelectionModel?.length > 0 && rowSelectionModel.forEach((item) => {
      const check = projects.data.find((itm) => itm._id === item).sdna.sourcePath;
      path = check;
    });
    const newFilter = {
      operator: {
        label: 'contains',
        value: 'contains',
        typesAccepted: ['string']
      },
      property: {
        label: 'Path',
        name: 'sdnaSourcePath',
        type: 'string'
      },
      value: path
    };
    const arry = [];
    arry.push(newFilter);
    // const updated = { ...storageFilters, storage: arry };
    // handleFiltersApply(arry);
    // setController({ ...controller, filters: arry });
    setPathFilter(arry);
    // localStorage.setItem('filters', JSON.stringify(updated));

    setTimeout(() => {
      setIsFilterActive(false);
    }, 5000);
  };

  const handleCostAnalysis = () => {
    // const data = {
    //   projectName: jobName,
    //   path: selectedRowData[0]?.sdna?.sourcePath,
    //   fileCount: Number(selectedRowData[0]?.files?.count),
    //   fileSize: Number(selectedRowData[0]?.files?.size).toFixed(2),
    // };
    // navigate('/dashboard/settings/cost-analysis', { state: data });
    getCloudCostBaseUrl();
    setIsCostAnalysis(true);
  };

  const handleCostClose = () => {
    setIsCostAnalysis(false);
  };

  const getStorageAnalysisPayload = () => {
    const newPayload = { ...reqBody, ...reqBody?.filterPayload };
    delete newPayload?.filterPayload;
    !newPayload.sortField && delete newPayload.sortField;
    !newPayload.sortOrder && delete newPayload.sortOrder;
    !newPayload.sourceDepth?.gte && !newPayload.sourceDepth?.lte && delete newPayload.sourceDepth;
    return newPayload;
  };

  return (
    <SdPageContainer>
      <Toast />
      {
        controller.listingView === 'list' && (
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', pb: 2 }}>

            <Tooltip title="Reset to default values">
              <IconButton onClick={() => resetFunction()} sx={{ pl: 0 }}>
                <StorageDataReset style={{ fill: lightPrimary.light }} />
              </IconButton>
            </Tooltip>
            <Select
              size="small" value={selectedJobRunTime} onChange={(event) => { setSelectedJobRunTime(() => event?.target?.value); setPaginationModel({ page: 0, pageSize: 1000 }); }} sx={{ display: 'none', width: '200px', mr: 2 }}
              displayEmpty
              renderValue={(selected) => selected || 'Select Job Run Time'}
              MenuProps={{ PaperProps: { sx: { maxHeight: 400 } } }}
            >
              <MenuItem disabled value="">Select Job Run Time</MenuItem>
              {
                summary?.length > 0 && summary.map((row) => (
                  <MenuItem key={row.runDate} value={row.runDate} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    {row.runDate}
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

            <Select size="small" value={selectedFileOption} onChange={(event) => setSelectedFileOption(() => event?.target?.value)} sx={{ width: '22%', mr: 2 }}>
              {
                fileOptionStorage.map((option) => <MenuItem disabled={['size', 'count'].includes(option.value)} sx={{ pl: ['size', 'count'].includes(option.value) ? '10px' : '30px' }} key={option.value} value={option.value}>{option.label}</MenuItem>)
              }
            </Select>

            <Box display="flex" alignItems="center">
              <Tooltip title="Source Depth">
                <Typography marginRight="16px">
                  Depth
                </Typography>
              </Tooltip>
              <Slider
                valueLabelDisplay="auto"
                sx={{ width: '270px', mr: 2, }}
                size="small"
                value={selectedRange}
                // onChange={(e: any) => debounce(() => setSelectedRange(e.target.value), 500)}
                onChange={(e: any) => { setSelectedRange(e.target.value); setPaginationModel({ page: 0, pageSize: 1000 }); }}
                defaultValue={[storageData?.depthMin || 0, storageData?.depthMax || maxDepth]}
                marks
                step={1}
                min={0}
                max={maxDepth > 0 ? maxDepth : 10}
              />
            </Box>

            <AnalysisFilter
              disabled={false}
              isFilterActive={isFilterActive}
              // filters={controller.filters}
              onFiltersApply={handleFiltersApply}
              onFiltersClear={handleFiltersClear}
              onQueryChange={handleQueryChange}
              query={controller.query}
              selectedProjects={selectedProjects}
              statusView={controller.statusView}
              // getFilteredData={getFilteredData}
              filterProperty={storageFilterProperties}
              setCondition={setCondition}
              analysisType="storage-adv"
              setEditMode={setEditMode}
              editMode={editMode}
              pathFilter={pathFilter}
            // filterList={filterList}
              analysisPayload={() => {
                const newPayload = {
                  rowsPerPage: reqBody?.rowsPerPage,
                  sortField: reqBody?.sortField,
                  sortOrder: reqBody?.sortOrder,
                  sourceDepth: reqBody?.sourceDepth
                };
                !newPayload.sortField && delete newPayload.sortField;
                !newPayload.sortOrder && delete newPayload.sortOrder;
                !newPayload.sourceDepth?.gte && !newPayload.sourceDepth?.lte && delete newPayload.sourceDepth;
                return newPayload;
              }}
              activeRunId={summary?.find((item) => item?.runDate === selectedJobRunTime)?.runId}
              maxWidth="storage-adv"
            />

            <Button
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
                display: 'none',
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
              sx={{ '& .MuiPaper-root': { width: anchorRef?.current?.clientWidth, minWidth: '230px' } }}
            >
              <MenuItem
                disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { setIsModalOpen(true); getProjects(); handleClose(); }}
              >
                <CreateNewFolderIcon sx={{ color: rowSelectionModel?.length === 0 ? 'gray' : '#ffffffb3', marginRight: '8px' }} />
                Add Path(s) to Project
              </MenuItem>
              <MenuItem
                disabled={rowSelectionModel?.length === 0}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleAddPathToFilter(); handleClose(); }}
              >
                <FilterIcon viewBox="0 0 16 24" sx={{ color: rowSelectionModel?.length === 0 ? 'gray' : '#ffffffb3', marginRight: '8px' }} />
                Add Path(s) to Filter
              </MenuItem>
              <MenuItem
                disabled={rowSelectionModel?.length !== 1}
                sx={{ height: '36px', p: '0px 12px 0px 8px' }}
                onClick={() => { handleCostAnalysis(); setRowSelectionModel([]); }}
              >
                <MonetizationOnIcon viewBox="0 0 16 27" sx={{ color: rowSelectionModel?.length !== 1 ? 'gray' : '#ffffffb3', marginRight: '12px' }} />
                Submit for Cost Analysis
              </MenuItem>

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
                  ml: 1,
                  display: 'none',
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
                disabled={rowSelectionModel?.length === 0 || !projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleFlagOptions('flag'); setRowSelectionModel([]); }}
              >
                <FlagColumnIcon
                  sx={{
                    'svg path': { fill: (rowSelectionModel?.length === 0 || !projects?.data?.length) ? 'gray' : '#ffffffb3', stroke: (rowSelectionModel?.length === 0 || !projects?.data?.length) ? 'gray' : '#ffffffb3' }, marginRight: '8px'
                  }}
                />
                Flag Selected
              </MenuItem>

              <MenuItem
                disabled={rowSelectionModel?.length === 0 || !projects?.data?.length}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => { handleFlagOptions('unflag'); setRowSelectionModel([]); }}
              >
                <FlagFalse
                  sx={{
                    marginRight: '8px',
                    'svg path': { stroke: (rowSelectionModel?.length === 0 || !projects?.data?.length) && 'gray' },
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
                disabled={!projects?.data?.length || !projects?.data?.some((item) => item?.flag)}
                sx={{ height: '36px', p: '0px 12px' }}
                onClick={() => setExportDialog({ show: true, option: 'exportFlagged' })}
              >
                <ExportFlaggedIcon sx={{ 'svg path': { color: (!projects?.data?.length || !projects?.data?.some((item) => item?.flag)) && 'gray', fill: (!projects?.data?.length || !projects?.data?.some((item) => item?.flag)) && 'gray' }, marginRight: '8px' }} />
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

      { isCostAnalysis
       && (
       <SubmitCostAnalysis
         isCostAnalysis={isCostAnalysis}
         handleCostClose={handleCostClose}
         projectName={jobName}
         url={url}
         path={selectedRowData[0]?.sdna?.sourcePath}
         fileCount={Number(selectedRowData[0]?.files?.count)}
         fileSize={Number(selectedRowData[0]?.files?.size).toFixed(2)}
         isCost={false}
       />
       )}

      {
        controller.listingView === 'list' && (
          <Box sx={{ height: 'calc(100vh - 420px)', width: '100%', '& .MuiDataGrid-pinnedColumnHeaders': { borderRight: '1px solid #2A2F3C', boxShadow: '2px 0px 4px 0px #000000CC !important' } }}>
            <SdTable
              loading={isLoading === true}
              columns={selectedFileOption === 'all' ? columnsForList : columnsForStats}
              rows={projects?.data}
              headerColor={darkPrimary.dark}
              rowUniqFieldName="_id"
              autoHeight={false}
              density="compact"
              getRowId={(params) => params?._id}
              checkboxSelection={false}
              disableRowSelectionOnClick
              pinnedColumns={{ left: ['__check__', 'flagIcon', 'sourceDepth', 'sdnaSourcePath'] }}
              onCellClick={(params) => setSelectedRow(params?.row?.sdna)}
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={handleRowSelectionModelChange}
              paginationMode="server"
              // paginationModel={paginationModel}
              // onPaginationModelChange={(e) => handlePaginationModelChange(e)}
              sortingMode="server"
              sortModel={sortModel}
              onSortModelChange={(newSortModel) => handleSortModelChange(newSortModel)}
              onColumnResize={(newColumns) => handleColumnResize(newColumns)}
              rowCount={projects.rowCount}
              onRowDoubleClick={(e) => handleRowDoubleClick(e)}
              hideFooterPagination
              slots={{
                footer: () => <CustomFooter legendData={legend} />
              }}
            />
          </Box>
        )
      }
      {
        controller.listingView === 'stats' && (
          <AnalysisGraph
            analysisType="storage" graphData={summary}
            setViewType={setViewType}
            setSelectedJobRunTime={setSelectedJobRunTime}
            setSelectedFileOption={setSelectedFileOption}
          />
        )
      }
      {isInfoOpen && (
        <StrorageAnalysisAdvInfoView
          open={isInfoOpen}
          onClose={() => { setIsInfoOpen(false); setExtensionData({}); }}
          extensionData={extensionData}
        />
      )}

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <DialogTitle>
          <Typography>Choose the project where you want to add selected paths</Typography>
        </DialogTitle>
        <DialogContent>
          {
            projectListLoading
              ? <ResourceUnavailable />
              : (
                <Box margin="10px">
                  <Autocomplete
                    id="combo-box-demo"
                    inputValue={selectedProject}
                    onInputChange={(event, newInputValue) => onSelectedProjectChange(newInputValue)}
                    sx={{ width: '100%', mr: 2, }}
                    options={projectList?.length > 0 && projectList?.map((option) => option.label)}
                    renderInput={(params) => <TextField {...params} placeholder="Select Project" />}
                  />

                  {
                    !canAddFolder && selectedProject
                    && <Typography sx={{ width: '400px', marginTop: 1, }} fontSize="12px" color="red">{error}</Typography>
                  }
                </Box>
              )
          }

        </DialogContent>
        <DialogActions>
          {
            !projectListLoading && (
              <Box display="flex">
                <Button
                  variant="text"
                  sx={{ marginRight: 1 }}
                  onClick={() => { handleAddPathActions(null); }}
                >
                  Cancel
                </Button>
                <Button
                  sx={{ marginRight: 1 }}
                  disabled={!selectedProject || (selectedProject && !canAddFolder)}
                  onClick={() => handleAddPathActions(false)}
                >
                  Confirm
                </Button>
                <Button
                  disabled={!selectedProject || !canAddFolder}
                  onClick={() => handleAddPathActions(true)}
                >
                  Confirm & Jump
                </Button>
              </Box>

            )
          }
        </DialogActions>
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

      {!!showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        handleToastOpen={handleToastOpen}
        data={[
          {
            jsonData: getStorageAnalysisPayload(),
            url: '/storageAnalysisStats/filter',
            urlHeader: 'Submission URL for Storage Analysis Data',
            jsonHeader: 'Requested API Payload for Storage Analysis Data',
            queryParamHeader: 'Requested API Query Params for Storage Analysis Data',
            queryParams: {
              jobGuid,
              runId: runIdParam,
              ...(paginationModel?.page !== 0 && { lastRecordId: pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record?._id }),
              ...((paginationModel?.page !== 0 && reqBody?.sortField?.length > 0) && { lastRecordValue: pageWiseLateRecords?.find((itm) => itm?.page === (paginationModel?.page - 1))?.record[reqBody?.sortField] })
            },
            swaggerLink: '/storageAnalysis/postStorageanalysisFilter'
          },
          {
            jsonData: getStorageAnalysisPayload(),
            url: '/storageAnalysisStats/count',
            urlHeader: 'Submission URL for Storage Analysis Count',
            jsonHeader: 'Requested API Payload for Storage Analysis Count',
            queryParamHeader: 'Requested API Query Params for Storage Analysis Count',
            queryParams: {
              jobGuid,
              // runId: runIdParam
            },
            swaggerLink: '/storageAnalysis/postStorageanalysisCount'
          }
        ]}
      />
      )}
    </SdPageContainer>
  );
};
