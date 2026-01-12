/* eslint-disable react/prop-types */
/* eslint-disable prefer-destructuring */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, IconButton, Typography } from '@mui/material';
import { useState } from 'react';
import { SdInput } from 'src/shared/components/sd-input';
import { projectApi } from 'src/api/project';
import { Close } from '@mui/icons-material';
import { useFormik } from 'formik';
import { CustomYup } from 'src/shared/utils/custom-yup';
import * as Yup from 'yup';
import { ConfirmationDialog } from '../confirmation-dialog';

const costGroups = [
  // {
  //   title: 'Storage Cost',
  //   inputs: [
  //     { key: 'storageCost', label: 'Storage-Cost', required: true },
  //     { key: 'storageCostFirst50TB', label: 'Storage-Cost-First-50TB' },
  //     { key: 'storageCostNext450TB', label: 'Storage-Cost-Next-450TB' },
  //     { key: 'storageCostOver500TB', label: 'Storage-Cost-Over-500TB' },
  //     { key: 'storageCostAwsS3IntIa', label: 'Storage-Cost-AWS-S3-INT-IA' },
  //     { key: 'storageCostAwsS3IntAa', label: 'Storage-Cost-AWS-S3-INT-AA' },
  //     { key: 'storageCostAwsS3IntDaa', label: 'Storage-Cost-AWS-S3-INT-DAA' },
  //   ],
  // },
  {
    title: 'IO-Cost',
    inputs: [
      // { key: 'ioMonitorCost', label: 'IO-Monitor-Cost' },
      { key: 'dataWriteGbCost', label: 'Data-Write-GB-Cost', required: false },
      { key: 'ioWritePutCopyPostCost', label: 'IO-Write-PUT-COPY-POST-Cost' },
      { key: 'ioListCost', label: 'IO-Retrieval-LIST-Cost' }, // Not sure about this value
      { key: 'ioRetrievalGetSelectCost', label: 'IO-Retrieval-GET-SELECT-Cost' },
      // { key: 'ioRetrievalGetSelectHighPriorityCost', label: 'IO-Retrieval-GET-SELECT-High-Priority-Cost' },
      // { key: 'ioRetrievalExpeditedCost', label: 'IO-Retrieval-Expedited-Cost' },
      { key: 'ioRetrievalStandardCost', label: 'IO-Retrieval-Standard-Cost' },
      // { key: 'ioRetrievalBulkCost', label: 'IO-Retrieval-Bulk-Cost' },
    ],
  },
  {
    title: 'Data-Retrieval',
    inputs: [
      { key: 'dataRetrievalGbCost', label: 'Data-Retrieval-GB-Cost' },
      // { key: 'dataRetrievalExpeditedGbCost', label: 'Data-Retrieval-Expedited-GB-Cost' },
      // { key: 'dataRetrievalStandardGbCost', label: 'Data-Retrieval-Standard-GB-Cost' },
      // { key: 'dataRetrievalBulkGbCost', label: 'Data-Retrieval-Bulk-GB-Cost' },
      // { key: 'ioLifeCycleCost', label: 'IO-Lifecycle-Cost' }, // Not sure about this value
      { key: 'ioAllOtherOperations', label: 'IO-All-Other-Operations' }, // Not sure about this value
      // { key: 'geoReplication', label: 'Geo-Replication' },
      { key: 'internetEgressFlat', label: 'Internet-Egress-Flat' },
    ],
  },
  // {
  //   title: 'AWS-Internet-Egress',
  //   inputs: [
  //     { key: 'awsInternetEgressUpto1GB', label: 'AWS-Internet-Egress-Upto-1GB' },
  //     { key: 'awsInternetEgressNext9_99TB', label: 'AWS-Internet-Egress-Next-9.99TB' },
  //     { key: 'awsInternetEgressNext40TB', label: 'AWS-Internet-Egress-Next-40TB' },
  //     { key: 'awsInternetEgressNext100TB', label: 'AWS-Internet-Egress-Next-100TB' },
  //     { key: 'awsInternetEgressNext500TB', label: 'AWS-Internet-Egress-Next-500TB' },
  //   ],
  // },
  // {
  //   title: 'Azure-Internet-Egress',
  //   inputs: [
  //     { key: 'azureInternetEgressFirst5GB', label: 'Azure-Internet-Egress-First-5GB' }, // Not sure about this value
  //     { key: 'azureInternetEgressNext10TB', label: 'Azure-Internet-Egress-Next-10TB' },
  //     { key: 'azureInternetEgressNext40TB', label: 'Azure-Internet-Egress-Next-40TB' },
  //     { key: 'azureInternetEgressNext100TB', label: 'Azure-Internet-Egress-Next-100TB' },
  //     { key: 'azureInternetEgressNext350TB', label: 'Azure-Internet-Egress-next-350TB' },
  //   ],
  // },
];

export const AddProviderDialog = (props) => {
  const { open, handleClose, handleToastOpen, handleUpdateList } = props;
  const [addFilter, setAddFilter] = useState('');
  const [newFilterName, setNewFilterName] = useState('');
  const [costValues, setCostValues] = useState<Record<string, string>>({});

  const formik = useFormik({
    initialValues: {
      provider: '',
      region: '',
      tier: '',
      retrievalType: '',
      storageCost: null,
      storageCostFirst50TB: 0,
      storageCostNext450TB: 0,
      storageCostOver500TB: 0,
      storageCostAwsS3IntIa: 0,
      storageCostAwsS3IntAa: 0,
      storageCostAwsS3IntDaa: 0,
      ioMonitorCost: 0,
      dataWriteGbCost: 0,
      ioWritePutCopyPostCost: 0,
      ioRetrievalListCost: 0,
      ioRetrievalGetSelectCost: 0,
      ioRetrievalGetSelectHighPriorityCost: 0,
      ioRetrievalExpeditedCost: 0,
      ioRetrievalStandardCost: 0,
      ioRetrievalBulkCost: 0,
      dataRetrievalGbCost: 0,
      dataRetrievalExpeditedGbCost: 0,
      dataRetrievalStandardGbCost: 0,
      dataRetrievalBulkGbCost: 0,
      ioLifecycleCost: 0,
      ioAllOtherOperations: 0,
      geoReplication: 0,
      awsInternetEgressUpto1GB: 0,
      awsInternetEgressNext9_99TB: 0,
      awsInternetEgressNext40TB: 0,
      awsInternetEgressNext100TB: 0,
      awsInternetEgressNext500TB: 0,
      azureInternetEgressFirst100GB: 0,
      azureInternetEgressNext10TB: 0,
      azureInternetEgressNext40TB: 0,
      azureInternetEgressNext100TB: 0,
      azureInternetEgressNext350TB: 0,
      internetEgressFlat: 0,
      googleInternetEgressWorldwide1TB: 0,
      googleInternetEgressWorldwide10TB: 0,
      googleInternetEgressWorldwide10plusTB: 0,
      googleInternetEgressAsia1TB: 0,
      googleInternetEgressAsia10TB: 0,
      googleInternetEgressAsia10plusTB: 0,
      googleInternetEgressChina1TB: 0,
      googleInternetEgressChina10TB: 0,
      googleInternetEgressChina10plusTB: 0,
      googleInternetEgressAus1TB: 0,
      googleInternetEgressAus10TB: 0,
      googleInternetEgressAus10plusTB: 0
    },
    validationSchema: Yup.object().shape({
      provider: CustomYup.stringReq,
      region: CustomYup.stringReq,
      storageCost: CustomYup.numberReq.nullable()
    }),
    onSubmit: async (values) => {
      try {
        const result = await projectApi.addNewProvider(values);
        handleToastOpen({
          status: true,
          message: result?.message
        });
        handleUpdateList();
        handleClose();
      } catch (error) {
        console.error(error);
      }
    }
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{ sx: { maxWidth: '1300px', width: '1300px' } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Add Provider
          <IconButton onClick={handleClose}>
            <Close sx={{ color: (theme) => theme.palette.grey[500], }} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box>
            <Typography color="primary">Basic</Typography>
            <Box sx={{ display: 'flex', gap: '14px', width: '100%', justifyContent: 'flex-end', py: '12px', flexDirection: 'column' }}>
              <Box sx={{ display: 'grid', gap: '24px', width: '100%', justifyContent: 'flex-end', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                <SdInput
                  variant="outlined"
                  label="Provider(s)"
                  name="provider"
                  placeholder="Add provider name"
                  width="100%"
                  autoFocus={false}
                  value={formik?.values?.provider}
                  onChange={formik?.handleChange}
                  error={!!(formik.touched.provider && formik.errors.provider)}
                  helperText={formik.touched.provider && formik.errors.provider}
                />
                <SdInput
                  variant="outlined"
                  label="Region(s)"
                  name="region"
                  placeholder="Add region name"
                  width="100%"
                  autoFocus={false}
                  value={formik?.values?.region}
                  onChange={formik.handleChange}
                  error={!!(formik.touched.region && formik.errors.region)}
                  helperText={formik.touched.region && formik.errors.region}
                />
                <SdInput
                  variant="outlined"
                  label="Storage-Cost"
                  name="storageCost"
                  placeholder="Add storage cost"
                  autoFocus={false}
                  value={formik?.values?.storageCost}
                  onChange={formik.handleChange}
                  error={!!(formik.touched.storageCost && formik.errors.storageCost)}
                  helperText={formik.touched.storageCost && formik.errors.storageCost}
                />
              </Box>
            </Box>
          </Box>
          {costGroups?.map((ele) => (
            <Box sx={{ mt: '20px' }}>
              <Typography color="primary">{ele?.title}</Typography>
              <Box
                sx={{
                  borderRadius: '6px',
                  py: '12px',
                  display: 'grid',
                  // display: 'flex',
                  // flexWrap: 'wrap',
                  gap: 3, // spacing between items
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                }}
              >
                {ele?.inputs?.map((itm) => (
                  <SdInput
                    variant="outlined"
                    label={itm?.label}
                    value={costValues[itm?.key] || ''}
                    onChange={(e) => {
                      setCostValues((prev) => ({
                        ...prev,
                        [itm.key]: e?.target?.value,
                      }));
                    }}
                    sx={{ minWidth: '296px' }}
                    autoFocus={false}
                    error={itm?.required && !costValues[itm?.key]}
                    helperText={itm?.required && !costValues[itm?.key] && 'This field is required'}
                  />
                ))}
              </Box>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            type="submit"
            onClick={() => formik.handleSubmit()}
          >
            Add
          </Button>
        </DialogActions>

        <ConfirmationDialog
          message=""
          onCancel={() => {
            setNewFilterName('');
            setAddFilter('');
          // setFilterName('');
          // setDescription('');
          }}
          disabled={!newFilterName?.length}
          open={addFilter?.length > 0}
          cancelText="Cancel"
          confirmText="Confirm"
          cancelBtnColor="primary"
          cancelVariant="text"
          confirmBtncolor="primary"
          confirmVariant="contained"
          title={`Add new ${addFilter === 'retrievalType' ? 'retrieval type' : addFilter}`}
          extensionField={(
            <Box sx={{
              width: '530px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '22px',
              mt: 2.5
            }}
            >
              <FormControlLabel
                label="Name: "
                labelPlacement="start"
                sx={{
                  ml: 0,
                  whiteSpace: 'nowrap',
                  width: '100%',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexDirection: 'row-reverse',
                }}
                control={(
                  <FormControl sx={{ flexGrow: 1, ml: '20px' }} variant="outlined">
                    <SdInput
                      variant="outlined"
                      placeholder={`Enter a unique ${addFilter === 'retrievalType' ? 'retrieval type' : addFilter}`}
                      value={newFilterName}
                      onChange={(e) => setNewFilterName(e.target.value)}
                      size="small"
                    />
                  </FormControl>
              )}
              />
            </Box>
          )}
        />
      </Dialog>
    </form>
  );
};
