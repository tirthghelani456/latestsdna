/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Box,
  FormControlLabel,
  Grid,
  styled,
  TextField,
  Typography,
  InputAdornment,
  Tooltip,
  Button,
  Divider,
  MenuItem
} from '@material-ui/core';
import { useEffect, useState } from 'react';
import { darkPrimary, lightNeutral } from 'src/colors';
import useToast from 'src/hooks/use-toast';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdTable } from 'src/shared/components/sd-table';
import { GridColDef, GridFooterContainer, GridValueGetterParams, GridToolbar, useGridApiRef } from '@mui/x-data-grid-pro';
import { SdInput } from 'src/shared/components/sd-input';
import { projectApi } from 'src/api/project';
import debounce from 'src/shared/utils/debounce';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { StorageIcon } from 'src/icons/database';
import { formatNumber } from 'src/shared/utils/commonFunctions';
import { DownloadIcon } from 'src/icons/cost-download-icon';
import { UploadIcon } from 'src/icons/cost-upload-icon';
import { useLocation } from 'react-router-dom';
import { Add, Upload } from '@mui/icons-material';
import { Filter } from 'src/icons/filter';
import { Chip, IconButton, OutlinedInput } from '@mui/material';
import { getConnectionIcon } from 'src/shared/utils/cost-calculator-icons';
import { CalculationFilter } from './calculation-filters';
import { AddProviderDialog } from './add-provider-dialog';

const viewFilter = [
  { label: 'Total', value: 'total' },
  { label: 'Monthly Breakdown($)', value: 'monthalyBreakdownDollar' },
  { label: 'Monthly Breakdown(%)', value: 'monthalyBreakdownPercent' },
  { label: 'Egress', value: 'egress' },
];

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  height: '100%',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' },
});

const StyledSpan = styled('span')(() => ({
  fontWeight: 300,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
}));

const defaultColumns: GridColDef[] = [
  {
    field: 'provider',
    headerName: '',
    width: 50,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { provider } = row;
      return (
        <Tooltip title={provider || ''}>
          <IconButton>
            {getConnectionIcon(provider)}
          </IconButton>
        </Tooltip>
      );
    },
  },
  {
    field: 'key',
    headerName: 'Provider Region Tier Retrieval',
    flex: 1.5,
    // valueGetter: (params: GridValueGetterParams) => params?.row?.key,
    renderCell: (params: GridValueGetterParams) => {
      const {
        row: { key },
      } = params;
      return (
        <Tooltip title={`${key}`}>
          <StyledSpan>{key}</StyledSpan>
        </Tooltip>
      );
    },
  },
  {
    field: 'withEgress',
    headerName: 'Total cost with egress all months',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>{!row?.withEgress ? '$0.00' : `$${formatNumber(row?.withEgress)}`}</StyledSpan>
      );
    },
  },
  {
    field: 'withoutEgress',
    headerName: 'Total cost without egress all months',
    flex: 1,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.withoutEgress ? '$0.00' : `$${formatNumber(row?.withoutEgress)}`}
        </StyledSpan>
      );
    },
  },
];

const monthalyBreakdownDollarColumns = [
  {
    field: 'provider',
    headerName: '',
    width: 50,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { provider } = row;
      return (
        <Tooltip title={provider || ''}>
          <IconButton>
            {getConnectionIcon(provider)}
          </IconButton>
        </Tooltip>
      );
    },
  },
  {
    field: 'key',
    headerName: 'Provider Region Tier Retrieval',
    width: 300,
    // valueGetter: (params) => `${params?.row?.key}`,
    renderCell: (params: GridValueGetterParams) => {
      const {
        row: { provider, key },
      } = params;
      return (
        <Tooltip title={`${key}`}>
          <StyledSpan>{`${key}`}</StyledSpan>
        </Tooltip>
      );
    },
  },
  {
    field: 'timeToUpload',
    headerName: 'Time to Upload',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const time = Math.round(row?.timeToUpload);
      return (
        <StyledSpan>
          {`${!time ? '0 hr' : new Intl.NumberFormat('en-US').format(time)} hr`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'timeToDownloadPrediction',
    headerName: 'Time to Download',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const time = Math.round(row?.timeToDownloadPrediction);
      return (
        <StyledSpan>
          {`${!time ? '0 hr' : new Intl.NumberFormat('en-US').format(time)} hr`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'totalStorageOnlyCost',
    headerName: 'Monthly Storage Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.totalStorageOnlyCost ? '$0.00' : `$${formatNumber(row?.totalStorageOnlyCost)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'writeCostForGbs',
    headerName: 'Monthly Write GB Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.writeCostForGbs ? '$0.00' : `$${formatNumber(row?.writeCostForGbs)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'writeCostForIos',
    headerName: 'Montly Write IO Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.writeCostForIos ? '$0.00' : `$${formatNumber(row?.writeCostForIos)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readCostForGbs',
    headerName: 'Monthly Read GB Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readCostForGbs ? '$0.00' : `$${formatNumber(row?.readCostForGbs)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readCostForIos',
    headerName: 'Monthly Read IO Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readCostForIos ? '$0.00' : `$${formatNumber(row?.readCostForIos)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'egressCostForGb',
    headerName: 'Monthly Egress GB Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.egressCostForGb ? '$0.00' : `$${formatNumber(row?.egressCostForGb)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'totalCostWithEgressFirstMonth',
    headerName: 'Total Monthly Cost',
    width: 100,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.totalCostWithEgressFirstMonth
            ? '$0.00'
            : `$${formatNumber(row?.totalCostWithEgressFirstMonth)}`}
        </StyledSpan>
      );
    },
  },
];

const monthalyBreakdownPercentColumns = [
  {
    field: 'provider',
    headerName: '',
    width: 50,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { provider } = row;
      return (
        <Tooltip title={provider || ''}>
          <IconButton>
            {getConnectionIcon(provider)}
          </IconButton>
        </Tooltip>
      );
    },
  },
  {
    field: 'key',
    headerName: 'Provider Region Tier Retrieval',
    width: 330,
    // valueGetter: (params) => `${params?.row?.key}`,
    renderCell: (params: GridValueGetterParams) => {
      const {
        row: { key },
      } = params;
      return (
        <Tooltip title={`${key}`}>
          <StyledSpan>{`${key}`}</StyledSpan>
        </Tooltip>
      );
    },
  },
  {
    field: 'storageCostPercent',
    headerName: 'Monthly Storage Cost(%)',
    width: 170,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.storageCostPercent ? '0.00%' : `${formatNumber(row?.storageCostPercent)}%`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'writeCostPercent',
    headerName: 'Monthly Write Cost(%)',
    width: 170,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.writeCostPercent ? '0.00%' : `${formatNumber(row?.writeCostPercent)}%`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readCostPercent',
    headerName: 'Monthly Read Cost(%)',
    width: 170,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readCostPercent ? '0.00%' : `${formatNumber(row?.readCostPercent)}%`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readEgressCostPercent',
    headerName: 'Monthly Read + EgressCost(%)',
    width: 170,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readEgressCostPercent ? '0.00%' : `${formatNumber(row?.readEgressCostPercent)}%`}
        </StyledSpan>
      );
    },
  },
];

const egressColumns = [
  {
    field: 'provider',
    headerName: '',
    width: 50,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      const { provider } = row;
      return (
        <Tooltip title={provider || ''}>
          <IconButton>
            {getConnectionIcon(provider)}
          </IconButton>
        </Tooltip>
      );
    },
  },
  {
    field: 'key',
    headerName: 'Provider Region Tier Retrieval',
    width: 300,
    // valueGetter: (params) => `${params?.row?.key}`,
    renderCell: (params: GridValueGetterParams) => {
      const {
        row: { key },
      } = params;
      return (
        <Tooltip title={`${key}`}>
          <StyledSpan>{`${key}`}</StyledSpan>
        </Tooltip>
      );
    },
  },
  {
    field: 'rawSizeDownloadedGb',
    headerName: 'Raw size downloaded GB',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.rawSizeDownloadedGb
            ? 0
            : new Intl.NumberFormat('en-US').format(row?.rawSizeDownloadedGb)}
        </StyledSpan>
      );
    },
  },
  {
    field: 'egressCostForGb',
    headerName: 'Monthly Egress GB Cost',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.egressCostForGb ? '$0.00' : `$${formatNumber(row?.egressCostForGb)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readCostForGbs',
    headerName: 'Monthly Read GB Cost',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readCostForGbs ? '$0.00' : `$${formatNumber(row?.readCostForGbs)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'readCostForIos',
    headerName: 'Monthly Read IO Cost',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.readCostForIos ? '$0.00' : `$${formatNumber(row?.readCostForIos)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'totalReadCostWithEgress',
    headerName: 'Monthly Read Cost (Total)',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.totalReadCostWithEgress
            ? '$0.00'
            : `$${formatNumber(row?.totalReadCostWithEgress)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'totalCostWithEgressFirstMonth',
    headerName: 'Total Monthly Cost',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>
          {!row?.totalCostWithEgressFirstMonth
            ? '$0.00'
            : `$${formatNumber(row?.totalCostWithEgressFirstMonth)}`}
        </StyledSpan>
      );
    },
  },
  {
    field: 'withEgress',
    headerName: 'Total cost with egress all months',
    width: 120,
    renderCell: (params: GridValueGetterParams) => {
      const { row } = params;
      return (
        <StyledSpan>{!row?.withEgress ? '$0.00' : `$${formatNumber(row?.withEgress)}`}</StyledSpan>
      );
    },
  },
];

const initialTitleCardValues = [
  {
    label: 'Total Size (TB)',
    name: 'totalStorage',
    icon: <StorageIcon sx={{ fontSize: '32px' }} />,
  },
  {
    label: 'Raw File Count',
    name: 'rawFileCount',
    icon: <InsertDriveFileIcon sx={{ fontSize: '28px', ml: '2px' }} />,
  },
  {
    label: 'Time to Upload (hours)',
    name: 'timeToUpload',
    icon: <UploadIcon sx={{ fontSize: '32px' }} />,
  },
  {
    label: 'Time to Download (hours)',
    name: 'timeToDownloadPrediction',
    icon: <DownloadIcon sx={{ fontSize: '32px' }} />,
  },
];

const initialGroupedFilters = [
  { id: '1', name: 'totalStorage', label: 'Total Storage', group: '1', suffix: 'TB' },
  { id: '2', name: 'numberOfMonths', label: 'Number of months', group: '1' },
  { id: '3', name: 'accessPercent', label: 'Access % per month', group: '1', choices: [0, 5, 10, 25, 50, 75, 90, 100] },
  { id: '4', name: 'uploadBandwidth', label: 'Upload Bandwidth', group: '1', choices: ['10 Mbs', '100 Mbs', '200 Mbs', '500 Mbs', '1 Gbs', '2 Gbs', '5 Gbs', '10 Gbs'] },
  { id: '5', name: 'downloadBandwidth', label: 'Download Bandwidth', group: '1', choices: ['10 Mbs', '100 Mbs', '200 Mbs', '500 Mbs', '1 Gbs', '2 Gbs', '5 Gbs', '10 Gbs'] },
  { id: '6', name: 'blockSize', label: 'Block Size', group: '1', choices: [4, 8, 32, 64, 100], suffix: 'MB' },
  { id: '7', name: 'awsDiscount', label: 'AWS', group: '2' },
  { id: '8', name: 'azureDiscount', label: 'Azure', group: '2' },
  { id: '9', name: 'googleDiscount', label: 'Google', group: '2' },
  { id: '10', name: 'lyveDiscount', label: 'Lyve', group: '2' },
  { id: '11', name: 'wasabiDiscount', label: 'Wasabi', group: '2' },
  { id: '12', name: 'backblazeDiscount', label: 'Backblaze', group: '2' },
  { id: '13', name: 'frameioDiscount', label: 'FrameIO', group: '2' },
  { id: '14', name: 'lucidlinkDiscount', label: 'LucidLink', group: '2' },
  { id: '15', name: 'avidDiscount', label: 'Avid', group: '2' },
  { id: '16', name: 'symplyNebulaDiscount', label: 'Symply-Nebula', group: '2' },
  { id: '17', name: 'awsArchive', label: 'Archive', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '18', name: 'awsDeepArchive', label: 'DeepArchive', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '19', name: 'awsInfreq', label: 'INFreq', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '20', name: 'awsFreq', label: 'Freq', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  // { id: '21', name: 'packageSize', label: 'Package Size', group: '1', choices: [0, 1, 5, 10], suffix: 'GB' },
  // { id: '22', name: 'dnaFabricCompressionRatio', label: 'DNAfabric compression ratio', group: '1', choices: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  // { id: '23', name: 'approxFileSize', label: 'Approx File Size', group: '1' },
  // { id: '24', name: 'fileCount', label: 'File Count', group: '1' }
];

export const CloudCostModel = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  // values received from query params
  const totalStorage = queryParams.get('totalStorage');
  const fileCount = queryParams.get('fileCount');
  const projectName = queryParams.get('projectName');
  const directory = queryParams.get('directory');
  const approxFileSize = queryParams.get('approxFileSize');

  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [filtersList, setFilterList] = useState<any>({
    provider: [],
    region: [],
    tier: [],
    retrievalType: [],
  });
  const [loading, setLoading] = useState(false);
  // const [initialCostAnalysisData, setInitialCostAnalysisData] = useState([]);
  const [costAnalysisData, setCostAnalysisData] = useState([]);
  const [costAnalysisCount, setCostAnalysisCount] = useState(0);
  const [selectedViewFilter, setSelectedViewFilter] = useState('total');
  const [selectedColumnView, setSelectedColumnView] = useState(defaultColumns || []);
  const [groupedFilters, setGroupedFilters] = useState({
    totalStorage: +totalStorage || 100.00,
    numberOfMonths: 12,
    accessPercent: 10,
    uploadBandwidth: '1 Gbs',
    downloadBandwidth: '500 Mbs',
    blockSize: 8,
    awsArchive: 10,
    awsDeepArchive: 10,
    awsInfreq: 50,
    awsFreq: 80,
    packageSize: 0,
    dnaFabricCompressionRatio: 1,
    approxFileSize: +approxFileSize || 1,
    fileCount: +fileCount || 0
  });
  const [discountValues, setDiscountValues] = useState({});
  const [selectedFilters, setSelectedFilters] = useState({
    provider: [],
    region: [],
    tier: [],
    retrievalType: [],
  });
  const [titleCardValues, setTitleCardValues] = useState({
    totalStorage: groupedFilters?.totalStorage || '-',
    rawFileCount: groupedFilters?.fileCount || '-',
    timeToUpload: '-',
    timeToDownloadPrediction: '-'

  });
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [openProviderDialog, setOpenProviderDialog] = useState(false);
  const apiRef = useGridApiRef();

  const getCostAnalysisCalculatedDetails = async (recordFilters = selectedFilters, discounts = discountValues, calculationFilters = groupedFilters) => {
    const payload = {
      recordFilters,
      calculationFilters: { ...calculationFilters, providerBasedDiscount: discounts }
    };
    setLoading(true);
    try {
      const result = await projectApi.getCostAnalysisCalculatedDetails(payload);
      setCostAnalysisCount(result?.totalRecords);
      setTitleCardValues((prev) => ({
        ...prev,
        totalStorage: formatNumber(+groupedFilters?.totalStorage),
        rawFileCount: new Intl.NumberFormat('en-US').format(+(+result?.calculatedData[0]?.rawFileCount || 0)?.toFixed(2)),
        timeToUpload: formatNumber(+result?.calculatedData[0]?.timeToUpload),
        timeToDownloadPrediction: formatNumber(+result?.calculatedData[0]?.timeToDownloadPrediction)
      }));
      setCostAnalysisData(result?.calculatedData);
    } catch (error) {
      console.error(error);
      // setInitialCostAnalysisData([]);
      setCostAnalysisData([]);
    } finally {
      setLoading(false);
      setIsUpdate(false);
    }
  };

  const getCostAnalysisDetails = async () => {
    setLoading(true);
    try {
      const result = await projectApi.getCostAnalysisDetails('');
      const initial = { ...discountValues };

      result?.listOfProvider?.forEach((provider) => {
        initial[provider] = 0;
      });
      setFilterList({
        provider: result?.listOfProvider,
        region: result?.listOfRegion,
        tier: result?.listOfTier,
        retrievalType: result?.listOfRetrievalType,
      });
      setSelectedFilters(() => ({
        provider: result?.listOfProvider,
        region: result?.listOfRegion,
        tier: [],
        retrievalType: [],
      }));
      setDiscountValues(initial);
      await getCostAnalysisCalculatedDetails({
        provider: result?.listOfProvider,
        region: result?.listOfRegion,
        tier: [],
        retrievalType: [],
      }, initial);
      // setInitialCostAnalysisData(result?.records);
      if (!result?.listOfProvider?.length) {
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
      setFilterList({ provider: [], region: [], tier: [], retrievalType: [] });
    }
  };

  const handleChangeViewFilter = (val) => {
    setSelectedViewFilter(val);
    if (val === 'monthalyBreakdownDollar') {
      setSelectedColumnView(monthalyBreakdownDollarColumns);
    } else if (val === 'monthalyBreakdownPercent') {
      setSelectedColumnView(monthalyBreakdownPercentColumns);
    } else if (val === 'egress') {
      setSelectedColumnView(egressColumns);
    } else {
      setSelectedColumnView(defaultColumns);
    }
  };

  const RenderGroupedFilter = (data) => {
    const { filter, index } = data;
    if (filter?.choices) {
      return (
        <SdSelect
          label={filter?.label}
          variant="outlined"
          name={filter?.name}
          value={groupedFilters[filter?.name]}
          onChange={(e: any) => {
            const temp = { ...groupedFilters };
            temp[filter.name] = e.target.value;
            setGroupedFilters(temp);
            setIsUpdate(true);
          }}
          sx={{ mb: '8px' }}
        >
          {filter?.choices?.map((e) => (
            <MenuItem value={e} key={e}>
              {filter?.suffix ? `${e} ${filter?.suffix}` : e}
            </MenuItem>
          ))}
        </SdSelect>
      );
    }
    return (
      <SdInput
        autoFocus={false}
        label={filter?.label}
        variant="outlined"
        name={filter?.name}
        value={groupedFilters[filter?.name]}
        onChange={(e: any) => {
          const temp = { ...groupedFilters };
          temp[filter.name] = (e.target.value);
          setGroupedFilters(temp);
          setIsUpdate(true);
        }}
        error={!groupedFilters[filter?.name]?.toString()?.length || Boolean(Number.isNaN(Number(groupedFilters[filter?.name])) || (groupedFilters[filter?.name]?.toString()?.length !== 0 && (filter?.name === 'numberOfMonths' ? +groupedFilters[filter?.name] < 1 : +groupedFilters[filter?.name] < 0)))}
        helperText={(!groupedFilters[filter?.name]?.toString()?.length && 'This field is required')
          || (Number.isNaN(Number(groupedFilters[filter?.name])) && 'Value must be number')
          || (filter?.name === 'numberOfMonths' && +groupedFilters[filter?.name] < 1 && 'Must be more than 0')
          || (filter?.name !== 'numberOfMonths' && groupedFilters[filter?.name]?.toString()?.length > 0 && +groupedFilters[filter?.name] < 0 && 'Must be 0 or more')}
        InputProps={{
          endAdornment: filter?.suffix && (
            <InputAdornment position="end" sx={{ '& p': { fontSize: '14px' } }}>
              {filter?.suffix}
            </InputAdornment>
          ),
        }}
        sx={{
          '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
            display: 'none',
          },
          '& input[type=number]': {
            MozAppearance: 'textfield',
          },
          mb: '8px'
        }}
      />
    );
  };

  const CustomFooter = () => (
    <GridFooterContainer>
      <Box width="100%" display="flex" alignItems="end" justifyContent="end" padding="12px">
        {costAnalysisData?.length > 0 && (
          <Typography
            marginLeft="10px"
            fontSize="13px"
          >
            {`Total row(s) : ${costAnalysisCount}`}
          </Typography>
        )}
      </Box>
    </GridFooterContainer>
  );

  useEffect(() => {
    getCostAnalysisDetails();
  }, []);

  useEffect(() => {
    if (selectedFilters?.provider?.length > 0 && isUpdate && !initialGroupedFilters?.some((e) => e?.group === '1' && (e?.name && !e?.choices && (groupedFilters[e?.name] === '' || groupedFilters[e?.name] == null || Number.isNaN(Number(groupedFilters[e?.name])) || (e?.name === 'numberOfMonths' ? groupedFilters[e?.name] < 1 : groupedFilters[e?.name] < 0))))) {
      debounce(() => {
        getCostAnalysisCalculatedDetails();
      }, 1000);
    }
  }, [groupedFilters, selectedFilters, initialGroupedFilters]);

  const handleApply = (grouped, discounts, selectedFilterList) => {
    setGroupedFilters((prev) => ({ ...prev, ...grouped }));
    setDiscountValues(discounts);
    setSelectedFilters(selectedFilterList);
    getCostAnalysisCalculatedDetails(selectedFilterList, discounts, { ...groupedFilters, ...grouped });
  };

  const handleUpdateCostCalculationData = () => {
    getCostAnalysisCalculatedDetails();
  };

  const discountCount = Object.keys(discountValues)?.filter((e) => discountValues[e] !== 0)?.length || 0;
  const awsIntCount = initialGroupedFilters?.filter((e) => e?.group === '3' && groupedFilters[e?.name] !== 0)?.length || 0;

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Cost Analysis"
        headerAction={(
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button variant="contained" startIcon={<Upload />} onClick={() => apiRef?.current?.exportDataAsCsv()}>
              Export to CSV
            </Button>
            <Button variant="contained" startIcon={<Add />} onClick={() => setOpenProviderDialog(true)}>
              Add Provider
            </Button>
          </Box>
        )}
        padding="35px 0px 24px"
      />
      <Divider sx={{ border: '1px solid #7E7F86' }} />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxHeight: 'calc(100vh - 160px)',
          height: 'calc(100vh - 160px)',
          overflow: 'auto',
        }}
      >
        <Box
          sx={{
            // position: 'sticky',
            top: 0,
            zIndex: '1',
          }}
        >
          {/* <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h5">
                  Project Name :
                  {' '}
                  <span style={{ color: darkPrimary.main }}>{projectName || '-'}</span>
                  {' '}
                  | Directory :
                  {' '}
                  <span style={{ color: darkPrimary.main }}>{directory || '-'}</span>
                </Typography>
                <Box>
                  <Button size="small">Generate Report</Button>
                </Box>
              </Box> */}
          <Grid container spacing={2} sx={{ my: '10px' }}>
            {initialTitleCardValues?.map((box) => (
              <Grid item xs={6} lg={3} sm={3} md={6} key={box.label}>
                <Box
                  sx={{
                    backgroundColor: '#000000',
                    display: 'flex',
                    flexDirection: 'row',
                    border: 'none',
                    alignItems: 'center',
                    borderRadius: 1,
                    px: '18px',
                    py: 2,
                    height: '120px',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      flexDirection: 'row',
                      alignItems: 'center',
                      width: 54,
                      minWidth: 54,
                      height: 54,
                      background: '#1070CA',
                      borderRadius: '64px',
                    }}
                  >
                    {box.icon}
                  </div>
                  <Box>
                    <Typography color="info.main" variant="overline" fontSize={14} lineHeight={2}>
                      {box.label}
                    </Typography>
                    <Typography color="textPrimary" variant="h6" fontSize={18} lineHeight={2}>
                      {titleCardValues[box?.name]}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
        <Box sx={{ display: 'flex', mb: 2, gap: '16px', alignItems: 'center' }}>
          <Button
            variant="outlined"
            size="large"
            sx={{ minWidth: '250px', maxWidth: '100%', width: '100%', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', backgroundColor: lightNeutral[900] }}
          >
            <Filter
              viewBox="0 0 20 20" sx={{ color: '#7B61FF' }}
              onClick={() => {
                setOpenFilterDialog(true);
              }}
            />
            <QueryRoot>
              {Object.entries(selectedFilters || {}).map(([key, values]) => (
                Array.isArray(values) && values.length > 0 ? (
                  <Tooltip
                    key={key} title={values?.length > 0 ? (
                      <Typography
                        sx={{
                          maxHeight: 150,
                          overflowY: 'auto',
                          fontSize: '11px',
                          fontWeight: 500,
                        }}
                      >
                        {values?.join(', ')}
                      </Typography>
                    ) : (
                      ''
                    )}
                  >
                    <Chip
                      label={`${key.charAt(0).toUpperCase() + key.slice(1)} (${values.length})`}
                      sx={{
                        ml: 1,
                        backgroundColor: lightNeutral[700],
                        height: '24px',
                        borderRadius: '6px',
                      }}
                    />
                  </Tooltip>
                ) : null
              ))}
              {discountCount > 0 && (
              <Tooltip title={(
                <Typography
                  sx={{
                    maxHeight: 150,
                    overflowY: 'auto',
                    fontSize: '11px',
                    fontWeight: 500,
                    whiteSpace: 'pre-line'
                  }}
                >
                  {Object.entries(discountValues)
                    .filter(([_, value]) => value && value !== 0)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(',\n')}
                </Typography>
              )}
              >
                <Chip
                  key="discount"
                  label={`Discount %${discountCount > 0 ? ` (${discountCount})` : ''}`}
                  sx={{
                    ml: 1,
                    backgroundColor: lightNeutral[700],
                    height: '24px',
                    borderRadius: '6px',
                  }}
                />
              </Tooltip>
              )}
              {initialGroupedFilters?.some((e) => e?.group === '3' && groupedFilters[e?.name] !== 0) && (
              <Tooltip title={(
                <Typography
                  sx={{
                    maxHeight: 150,
                    overflowY: 'auto',
                    fontSize: '11px',
                    fontWeight: 500,
                    whiteSpace: 'pre-line'
                  }}
                >
                  {initialGroupedFilters?.map((e) => (e?.group === '3' && groupedFilters[e?.name] !== 0 && `${e?.label}: ${groupedFilters[e?.name]}`))?.filter((e) => e)?.join(',\n')}
                </Typography>
              )}
              >
                <Chip
                  key="int"
                  label={`AWS INT %${awsIntCount > 0 ? ` (${awsIntCount})` : ''}`}
                  sx={{
                    ml: 1,
                    backgroundColor: lightNeutral[700],
                    height: '24px',
                    borderRadius: '6px',
                  }}
                />
              </Tooltip>
              )}
            </QueryRoot>
          </Button>
          <SdSelect
            width="33%"
            value={selectedViewFilter}
            onChange={(e) => handleChangeViewFilter(e?.target?.value)}
            size="medium"
            renderValue={(selected) => (selected ? `View By: ${viewFilter?.find((e) => e?.value === selected)?.label}` : 'Select View')}
          >
            {viewFilter?.map((e) => (
              <MenuItem key={e?.value} value={e?.value}>{e?.label}</MenuItem>
            ))}
          </SdSelect>
        </Box>
        <Box
          sx={{
            borderRadius: '6px',
            py: '12px',
            // display: 'flex',
            // flexDirection: 'row',
            // flexWrap: 'wrap',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px',
            justifyContent: 'center'
          }}
        >
          {initialGroupedFilters
            .filter((itm) => itm?.group === '1')
            ?.map((itm, ind) => RenderGroupedFilter({ filter: itm, index: ind }))}
        </Box>
        <Box sx={{ height: '100%', minHeight: '300px', marginTop: '16px' }}>
          <SdTable
            apiRef={apiRef}
            headerColor={darkPrimary.dark}
            loading={loading}
            rows={costAnalysisData}
            columns={selectedColumnView}
            rowUniqFieldName="id"
            getRowId={(row) => row?.id}
            checkboxSelection={false}
            disableRowSelectionOnClick
            autoHeight={false}
            pagination={false}
            slots={{
              footer: () => <CustomFooter />,
              // toolbar: GridToolbar
            }}
          />
        </Box>
      </Box>

      {openFilterDialog && (
        <CalculationFilter
          open={openFilterDialog}
          handleClose={() => setOpenFilterDialog(false)}
          filtersList={filtersList}
          selectedFilters={selectedFilters}
          activeGroupedFilter={groupedFilters}
          activeDiscounts={discountValues}
          handleApply={handleApply}
        />
      )}

      {openProviderDialog && (
        <AddProviderDialog
          open={openProviderDialog}
          handleClose={() => setOpenProviderDialog(false)}
          handleToastOpen={handleToastOpen}
          handleUpdateList={handleUpdateCostCalculationData}
        />
      )}
    </>
  );
};
