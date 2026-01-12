/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
import { useEffect, useState } from 'react';
import {
  Box,
  Button,
} from '@material-ui/core';
import { projectApi } from 'src/api/project';
import useToast from 'src/hooks/use-toast';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { FormControl, FormControlLabel, Tab, Tabs, Zoom } from '@mui/material';
import { SdInput } from 'src/shared/components/sd-input';
import { useMounted } from 'src/hooks/use-mounted';
import AddIcon from '@mui/icons-material/Add';
import { AppliedMetadataIcon } from 'src/icons/appliedMetadataIcon';
import { CalculatedIcon } from 'src/icons/calculated-icon';
import { SdShowJsonDialog } from 'src/shared/components/sd-show-json-dialog';
import { ConfirmationDialog } from '../confirmation-dialog';
import { MetadataFields } from './metadata-fields';
import { CalculatedFields } from './calculated-fields';

function TransitionZoom(props) {
  return <Zoom style={{ transformOrigin: 'top right' }} timeout="1" {...props} />;
}

const tabs = [
  {
    label: 'Metadata Fields',
    value: 'Metadata Fields'
  },
  {
    label: 'Calculated Fields',
    value: 'Calculated Fields'
  },
];

// const uniqueId = () => Date.now().toString(36);

export const Template = () => {
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const mounted = useMounted();
  const [newTempDialog, setNewTempDialog] = useState(false);
  const [newTempName, setNewTempName] = useState('');
  const [newTempDesc, setNewDesc] = useState('');
  const [tab, setTab] = useState('Metadata Fields');
  const [templateList, setTemplateList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showJsonPyload, setShowJsonPayload] = useState(false);

  // API : Save New Template
  const saveNewTemplate = async () => {
    try {
      const payload = {
        templateName: newTempName,
        ...(newTempDesc?.length > 0 && { description: newTempDesc }),
        templateType: tab === 'Metadata Fields' ? 'metadata' : 'calculatedFields'
      };
      const result = await projectApi.saveMdataTemplate(payload);
      setNewTempName('');
      setNewDesc('');
      setNewTempDialog(false);
      // After Save, set saved item as selected template
      // setSelectedTemplate(result?.data);
      // setInitialData({ ...initialData, templateName: newTempName });
      setTemplateList([...templateList, { templateName: result?.data?.templateName, templateType: result?.data?.templateType, _id: result?.data?._id }]);
      handleToastOpen({
        status: true,
        message: result.message
      });
      // getTemplateList();
    } catch (err) {
      handleToastOpen({
        status: false,
        message: err.data.message,
      });
    }
  };

  // API : Get Template List
  const getMetadataTemplateList = async () => {
    setTemplateList([]);
    try {
      setIsLoading(true);
      const result = await projectApi.getMdataTemplateList('metadata');
      if (mounted.current) {
        if (result.length > 0) {
          setTemplateList(result);
        }
      }
    } catch (err) {
      if (mounted.current) {
        handleToastOpen({
          status: false,
          message: err.data.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // API : Get Template List
  const getCalculatedTemplateList = async () => {
    setTemplateList([]);
    try {
      setIsLoading(true);
      const result = await projectApi.getMdataTemplateList('calculatedFields');
      if (mounted.current) {
        if (result.length > 0) {
          setTemplateList(result);
        }
      }
    } catch (err) {
      if (mounted.current) {
        handleToastOpen({
          status: false,
          message: err.data.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'Metadata Fields') {
      getMetadataTemplateList();
    } else {
      getCalculatedTemplateList();
    }
  }, [tab]);

  return (
    <>
      <Toast />
      <SdPageHeader
        header="Templates"
        subHeader="This section will allow you to add, update and delete Metadata Templates."
        subHeaderAction={(
          <>
            <Button startIcon={<AddIcon />} variant="contained" size="small" onClick={() => setNewTempDialog(true)}>
              Add New Template
            </Button>
          </>
        )}
      />
      <Box sx={{ display: 'flex', gap: '10px', paddingLeft: '24px' }}>
        <Tabs
          value={tab}
          onChange={(e: any, newValue) => setTab(newValue)}
          textColor="primary"
          indicatorColor="primary"
          aria-label="secondary tabs example"
        >
          {
            tabs?.map(({ label, value }, index) => (
              <Tab
                icon={label === 'Metadata Fields' ? <AppliedMetadataIcon sx={{ 'svg path': { fill: tab === value ? '#7B61FF' : '#7E7F86' }, mt: '2px' }} /> : <CalculatedIcon sx={{ 'svg path': { fill: tab === value ? '#7B61FF' : '#7E7F86' }, fontSize: '26px' }} />}
                sx={{ minHeight: 'unset' }}
                key={value} value={value}
                label={label}
                iconPosition="start"
              />
            ))
          }
        </Tabs>
      </Box>
      <Box display="flex">
        <SdPageContainer
          sx={{
            maxHeight: 'calc(100vh - 200px)',
            height: 'calc(100vh - 200px)',
            padding: '0px'
          }}
        >
          <Box
            sx={{
              width: '100%',
              overflow: 'auto',
              gap: '10px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {
              tab === 'Metadata Fields'
              && <MetadataFields templateList={templateList} setTemplateList={setTemplateList} isLoading={isLoading} setNewTempDialog={setNewTempDialog} />
            }
            {
              tab === 'Calculated Fields'
              && <CalculatedFields templateList={templateList} setTemplateList={setTemplateList} isLoading={isLoading} setNewTempDialog={setNewTempDialog} />
            }
          </Box>

        </SdPageContainer>
      </Box>
      <ConfirmationDialog
        aria-labelledby="alert-dialog-slide-title"
        aria-describedby="alert-dialog-slide-description"
        TransitionComponent={TransitionZoom}
        title={tab === 'Metadata Fields' ? 'Add a new Metadata Template' : 'Add a new Calculated Template'}
        message=""
        disabled={!(newTempName?.trim() && !templateList?.some((e) => e?.templateName?.toLowerCase() === newTempName?.toLowerCase()))}
        onCancel={() => {
          setNewTempName('');
          setNewDesc('');
          setNewTempDialog(false);
        }}
        onConfirm={() => saveNewTemplate()}
        open={newTempDialog}
        cancelText="Cancel"
        confirmText="Add Template"
        cancelBtnColor="primary"
        cancelVariant="text"
        confirmBtncolor="primary"
        confirmVariant="contained"
        additionalBtnText="JSON"
        additionalBtnColor="primary"
        additionalBtnVariant="contained"
        handleAdditionalBtn={() => setShowJsonPayload(true)}
        extensionField={(
          <Box
            id="alert-dialog-slide-title"
            sx={{
              display: 'flex',
              gap: '20px',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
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
                <FormControl sx={{ flexGrow: 1, ml: '78px' }} variant="outlined">
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setNewTempName(event.target.value)}
                    value={newTempName}
                    size="small"
                    error={(newTempName?.length && templateList?.some((e) => e?.templateName?.toLowerCase() === newTempName?.toLowerCase()))}
                    helperText={(newTempName?.length > 0 && templateList?.some((e) => e?.templateName?.toLowerCase() === newTempName?.toLowerCase())) && 'Template Name already exists'}
                  />
                </FormControl>
              )}
            />
            <FormControlLabel
              label="Description: "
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
                <FormControl sx={{ flexGrow: 1, ml: '40px' }} variant="outlined">
                  <SdInput
                    variant="outlined"
                    onChange={(event) => setNewDesc(event.target.value)}
                    value={newTempDesc}
                    size="small"
                    autoFocus={false}
                  />
                </FormControl>
              )}
            />
          </Box>
        )}
      />

      {showJsonPyload && (
      <SdShowJsonDialog
        open={showJsonPyload}
        handleClose={() => setShowJsonPayload(false)}
        data={[
          {
            url: '/metadata/template',
            jsonData: {
              templateName: newTempName,
              ...(newTempDesc?.length > 0 && { description: newTempDesc }),
              templateType: tab === 'Metadata Fields' ? 'metadata' : 'calculatedFields'
            },
            swaggerLink: '/metadata/getMetadataTemplates'
          }
        ]}
        handleToastOpen={handleToastOpen}
      />
      )}
    </>
  );
};
