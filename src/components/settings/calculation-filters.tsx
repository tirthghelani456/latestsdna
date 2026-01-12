/* eslint-disable react/prop-types */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment, MenuItem, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { SdSelect } from 'src/shared/components/sd-select';
import { SdInput } from 'src/shared/components/sd-input';
import { projectApi } from 'src/api/project';
import { Close } from '@mui/icons-material';
import { SdMultipleAutocompleteField } from '../sd-multiple-autocomplete-field';

const initialGroupedFilters = [
  // { id: '7', name: 'awsDiscount', label: 'AWS', group: '2' },
  // { id: '8', name: 'azureDiscount', label: 'Azure', group: '2' },
  // { id: '9', name: 'googleDiscount', label: 'Google', group: '2' },
  // { id: '10', name: 'lyveDiscount', label: 'Lyve', group: '2' },
  // { id: '11', name: 'wasabiDiscount', label: 'Wasabi', group: '2' },
  // { id: '12', name: 'backblazeDiscount', label: 'Backblaze', group: '2' },
  // { id: '13', name: 'frameioDiscount', label: 'FrameIO', group: '2' },
  // { id: '14', name: 'lucidlinkDiscount', label: 'LucidLink', group: '2' },
  // { id: '15', name: 'avidDiscount', label: 'Avid', group: '2' },
  // { id: '16', name: 'symplyNebulaDiscount', label: 'Symply-Nebula', group: '2' },
  { id: '17', name: 'awsArchive', label: 'Archive', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '18', name: 'awsDeepArchive', label: 'DeepArchive', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '19', name: 'awsInfreq', label: 'INFreq', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
  { id: '20', name: 'awsFreq', label: 'Freq', group: '3', choices: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] },
];

export const CalculationFilter = (props) => {
  const { open, handleClose, filtersList, selectedFilters, activeGroupedFilter, activeDiscounts, handleApply } = props;
  const [groupedFilters, setGroupedFilters] = useState(activeGroupedFilter);
  const [discountValues, setDiscountValues] = useState(activeDiscounts);
  const [basicFiltersList, setBasicFilterList] = useState<any>(filtersList);
  const [selectedFilterList, setSelectedFilterList] = useState(selectedFilters);
  const [loading, setLoading] = useState(false);

  const getProviderSpecificFilterList = async (providers) => {
    setLoading(true);
    try {
      const result = await projectApi.getCostAnalysisDetails(encodeURIComponent(providers));
      setBasicFilterList((prev) => ({
        ...prev,
        region: result?.listOfRegion,
        tier: result?.listOfTier,
        retrievalType: result?.listOfRetrievalType,
      }));
      setSelectedFilterList((prev) => ({
        ...prev,
        region: selectedFilterList?.region?.filter((e) => result?.listOfRegion?.includes(e)),
        tier: selectedFilterList?.tier?.filter((e) => result?.listOfTier?.includes(e)),
        retrievalType: selectedFilterList?.retrievalType?.filter((e) => result?.listOfRetrievalType?.includes(e)),
      }));
    } catch (error) {
      console.error(error);
      setBasicFilterList({ provider: [], region: [], tier: [], retrievalType: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleChangeFilterSelection = (name, value) => {
    setSelectedFilterList((prev) => {
      if (
        name === 'provider'
        && (!value?.length || (value.includes('All') && (prev[name]?.length || prev.provider?.length)))
      ) {
        return { provider: [], region: [], tier: [], retrievalType: [] };
      }

      return {
        ...prev,
        [name]: value?.length
          ? (value.includes('All')
            ? (!prev[name]?.length ? basicFiltersList[name] : [])
            : value.filter((v) => v !== 'All'))
          : [],
      };
    });
  };

  const CustomFilterSelection = (title, options, value, selectedFilterOptions) => (
    <Box
      sx={{
        // maxWidth: '500px',
        width: '100%',
        minWidth: '200px',
      }}
    >
      <SdMultipleAutocompleteField
        options={options}
        value={value}
        title={title}
        placeholder={`Select ${title}`}
        loading={loading}
        showTooltip
        includeAllOption
        onChange={(newVal) => handleChangeFilterSelection(selectedFilterOptions, newVal)}
      />
    </Box>
  );

  const RenderGroupedFilter = (data, width = '19%') => {
    const { filter, index } = data;
    if (filter?.choices) {
      return (
        <SdSelect
          label={filter?.label}
          variant="outlined"
          name={filter?.name}
          value={groupedFilters[filter.name]}
          onChange={(e: any) => {
            const temp = { ...groupedFilters };
            temp[filter.name] = +e.target.value;
            setGroupedFilters(temp);
          }}
          placeholder="Discount %"
          width={width}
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
        value={groupedFilters[filter.name]}
        onChange={(e: any) => {
          const temp = { ...groupedFilters };
          temp[filter.name] = (e.target.value);
          setGroupedFilters(temp);
        }}
        placeholder="Discount %"
        width={width}
        error={Boolean(Number.isNaN(Number(groupedFilters[filter?.name])) || (groupedFilters[filter?.name]?.toString()?.length !== 0 && (+groupedFilters[filter?.name] > 100 || +groupedFilters[filter?.name] < 0)))}
        helperText={(Number.isNaN(Number(groupedFilters[filter?.name])) && 'Value must be number')
          || ((groupedFilters[filter?.name]?.toString()?.length !== 0 && (+groupedFilters[filter?.name] > 100 || +groupedFilters[filter?.name] < 0)) && '0 to 100 required')}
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
        }}
      />
    );
  };

  useEffect(() => {
    getProviderSpecificFilterList(selectedFilterList?.provider);
  }, [selectedFilterList?.provider]);

  const handleReset = () => {
    setGroupedFilters({
      awsArchive: 10,
      awsDeepArchive: 10,
      awsInfreq: 50,
      awsFreq: 80,
    });
    setDiscountValues({});
    setSelectedFilterList({ provider: [], region: [], tier: [], retrievalType: [] });
  };

  const handleApplyFilters = () => {
    const convertedDiscounts = Object.fromEntries(
      Object.entries(discountValues)?.map(([key, value]) => [key, selectedFilterList?.provider?.includes(key) ? Number(value) : 0])
    );
    handleApply(groupedFilters, convertedDiscounts, selectedFilterList);
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{ sx: { maxWidth: '1200px', width: '1200px' } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Advanced Filter
        <IconButton onClick={handleClose}>
          <Close sx={{ color: (theme) => theme.palette.grey[500], }} />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box>
          <Typography color="primary">Basic</Typography>
          <Box sx={{ display: 'flex', gap: '14px', width: '100%', justifyContent: 'flex-end', py: '12px', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', gap: '24px', width: '100%', justifyContent: 'flex-end' }}>
              {CustomFilterSelection(
                'Provider(s)',
                basicFiltersList?.provider,
                selectedFilterList?.provider,
                'provider'
              )}
              {CustomFilterSelection(
                'Region(s)',
                basicFiltersList?.region,
                selectedFilterList?.region,
                'region'
              )}
            </Box>
            <Box sx={{ display: 'flex', gap: '24px', width: '100%', justifyContent: 'flex-end' }}>
              {CustomFilterSelection(
                'Tier(s)',
                basicFiltersList?.tier,
                selectedFilterList?.tier,
                'tier'
              )}
              {CustomFilterSelection(
                'Retrieval Type(s)',
                basicFiltersList?.retrievalType,
                selectedFilterList?.retrievalType,
                'retrievalType'
              )}
            </Box>
          </Box>
        </Box>
        {selectedFilterList?.provider?.length > 0 && (
        <Box sx={{ mt: '20px' }}>
          <Typography color="primary">Discount %</Typography>
          <Box
            sx={{
              borderRadius: '6px',
              py: '12px',
              display: 'flex',
              flexDirection: 'row',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            {selectedFilterList?.provider?.map((itm) => {
              const num = Number(discountValues[itm]);
              const isNotValidNumber = Number.isNaN(num);
              const isOutOfRange = discountValues[itm]?.toString()?.length !== 0 && (num < 0 || num > 100);

              return (
                <SdInput
                  autoFocus={false}
                  label={itm?.toUpperCase()}
                  variant="outlined"
                  name={itm}
                  value={discountValues[itm]}
                  onChange={(e: any) => {
                    const temp = { ...discountValues };
                    temp[itm] = e.target.value;
                    setDiscountValues(temp);
                  }}
                  placeholder="Discount %"
                  width="19%"
                  error={Boolean(isNotValidNumber || isOutOfRange)}
                  helperText={(isNotValidNumber && 'Value must be number') || (isOutOfRange && '0 to 100 required')}
                />
              );
            })}

          </Box>
        </Box>
        )}
        <Box sx={{ mt: '20px' }}>
          <Typography color="primary">AWS INT %</Typography>
          <Box
            sx={{
              borderRadius: '6px',
              py: '12px',
              display: 'flex',
              flexDirection: 'row',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            {initialGroupedFilters
              .filter((itm) => itm?.group === '3')
              ?.map((itm, ind) => RenderGroupedFilter({
                filter: itm,
                index: ind,
              }, '23.9%'))}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={() => handleReset()}>Reset</Button>
        <Button
          variant="contained"
          onClick={() => handleApplyFilters()}
          disabled={
            !selectedFilterList?.provider?.length
            || !selectedFilterList?.region?.length
            || Object.entries(discountValues).some(([key, value]) => ((!value?.toString()?.length || Number.isNaN(Number(value)) || Number(value) < 0 || Number(value) > 100)))
          }
        >
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
};
