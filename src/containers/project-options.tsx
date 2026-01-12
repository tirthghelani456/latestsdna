/* eslint-disable */
import { FC, useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AppBar, IconButton, styled, Typography } from '@material-ui/core';
import TextField from '@mui/material/TextField';
import SearchIcon from '@mui/icons-material/Search';
import { DeletesSkips } from 'src/components/options/deletes-skips';
import { FiltersAndPolicies } from 'src/components/options/filters-and-policies';
import { LoggingNotification } from 'src/components/options/logging-notification';
import { Performance } from 'src/components/options/performance';
import { OptionMenuCards } from 'src/components/options/option-menu-cards';
import { DataStoreAndTransferQuotas } from 'src/components/options/data-store-and-transfer-quotas';
import { SnapsLinksAndStubs } from 'src/components/options/snaps-links-and-stubs';
import { VerificationAndProbe } from 'src/components/options/verification-and-probe';
import { VolumeAndManagement } from 'src/components/options/volume-and-management';
import { SdAccordion } from 'src/shared/components/sd-accordion';
import { Close } from '@material-ui/icons';
import { FrameIoProxyAndWorkflows } from 'src/components/options/frame-io-proxy-and-workflows';
import { Permissions } from 'src/components/options/permissions';
import { FsIntelliscan } from 'src/components/options/fs-intelliscan';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { useAuth } from 'src/hooks/use-auth';
import { OptionAppBar } from 'src/components/options/components/option-app-bar';
import debounce from 'src/shared/utils/debounce';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { DuplicationAnalysis } from 'src/components/options/duplication-analysis';
import { ProjectContext } from 'src/contexts/project-context';
import { hideOptions } from 'src/shared/utils/hide-options';
import { AILinking } from 'src/components/options/ai-linking';

const ContainerDiv = styled('div')(
  () => ({
    display: 'flex',
  })
);

const HiddenScrollDiv = styled('div')(
  () => ({
    overflow: 'auto',
    '&::-webkit-scrollbar': {
      width: 0
    },
  })
);

export const ProjectOption: FC = () => {
  const { jobGuid } = useParams();
  const mounted = useMounted();
  const { logout } = useAuth();
  const { project: { projectFlowDescription, sourceObjectProvider, targetObjectProvider } } = useContext(ProjectContext);

  const [selectedOption, setSelectedOption] = useState({ header: null, component: null });
  const [optionsMenus, setOptionsMenus] = useState<any>([]);
  const [searchValue, setSearchValue] = useState('');
  const [accordionData, setAccordionData] = useState<any>([]);
const [isTemplateApplied, setIsTemplateApplied]= useState(false)

  // api
  const getProject = async () => {
    let activeOptions;
    try {
      const res = await projectApi.getOptions(jobGuid); // TODO: include job guid or something
      const result = Array.isArray(res) ? res : [];

      if (['Remote Source Index', 'Remote Target to FS', 'FS to Remote Target', 'Remote Source to Remote Target'].includes(projectFlowDescription)) {
        activeOptions = hideOptions(result, projectFlowDescription, projectFlowDescription === 'FS to Remote Target' ? targetObjectProvider : sourceObjectProvider)
      } else {
        activeOptions = result;
      }

      if (mounted.current) {
        setOptionsMenus(activeOptions);
        setAccordionData(activeOptions)
      }
      return activeOptions;
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) { await logout(); }
      return null;
    }
  };

  // lifecycle hooks
  useEffect(() => {
    getProject();
  }, [isTemplateApplied]);
  
  const openOptionClickHandler = (listData?: any, subOptionHeader?: string, isReinitialize: boolean = false) => {
    let Component = null;
    if (isReinitialize) {
      getProject().catch(console.error);
    }

    switch (listData?.name) {
      case 'Deletes & Skips':
        Component = (item) => <DeletesSkips option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Filters & Policies':
        Component = (item) => <FiltersAndPolicies option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Logging & Notification':
        Component = (item) => <LoggingNotification option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Performance':
        Component = (item) => <Performance option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Permissions':
        Component = (item) => <Permissions option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Frame.IO Proxy & Workflows':
        Component = (item) => <FrameIoProxyAndWorkflows option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Snaps, Links & Stubs':
        Component = (item) => <SnapsLinksAndStubs option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} optionsMenus={optionsMenus} />;
        break;

      case 'Verification':
        Component = (item) => <VerificationAndProbe option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Volume Management':
        Component = (item) => <VolumeAndManagement option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Data Store & Transfer Quotas':
        Component = (item) => <DataStoreAndTransferQuotas option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'FS Intelliscan':
        Component = (item) => <FsIntelliscan option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'Duplication Analysis':
        Component = (item) => <DuplicationAnalysis option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      case 'AI & Proxy':
      case 'AI Linking':
        Component = (item) => <AILinking option={listData} selectedSectionId={subOptionHeader} backClickHandler={openOptionClickHandler} {...item} />;
        break;

      default:
        Component = <OptionMenuCards options={optionsMenus} editOption={openOptionClickHandler} setIsTemplateApplied={setIsTemplateApplied} />;
        break;
    }

    const isSnapTransferEnable = optionsMenus?.map((e) => e?.subOptions?.find((item)=> item?.key === "delete-after-transfer-enabled")).filter((i)=> i)?.[0]?.value === 'true';
    const isDeleteTransferEnable = optionsMenus?.map((e) => e?.subOptions?.find((item)=> item?.key === "create-hyperlink-enabled")).filter((i)=> i)?.[0]?.value === 'true';
    const isSnapshotEnable = optionsMenus?.map((e) => e?.subOptions?.find((item)=> item?.key === "target-snapshots")).filter((i)=> i)?.[0]?.value === 'true';
    const isMirrorDeleteEnable = optionsMenus?.map((e) => e?.subOptions?.find((item)=> item?.key === "mirror-delete-enabled")).filter((i)=> i)?.[0]?.value === 'true';
    
    const newComponent = listData?.name ?
      <OptionAppBar header={listData?.name}
        backClickHandler={openOptionClickHandler}
      >
        {
          ({ setIsDisable, isSaveChangesClicked, handleChange, setIsRightSideTableHasData }) => (
            <div style={{ height: 'calc(100vh - 400px)', overflow: 'auto' }} >{Component({ setIsDisable, isSaveChangesClicked, handleChange, setIsRightSideTableHasData, isTransferEnable: isSnapTransferEnable,isMirrorDeleteEnable, isDeleteTransferEnable,isSnapshotEnable })}</div>
          )
        }
      </OptionAppBar> : Component

    setSelectedOption(() => ({
      header: listData?.name, component: newComponent
    }));
  };

  const searchAndSetValue = (search) => {
    setSearchValue(() => search);
    debounce(() => {
      if (search) {
        let searchedData = []
        optionsMenus.forEach((item) => {              
             if(item?.name.toLowerCase().includes(search.toLowerCase())){
              searchedData = [item]
            } else if(item.subOptions.map(i => i.display.toLowerCase().includes(search.toLowerCase()))) {
              const filteredData = item.subOptions.filter(i => i.display.toLowerCase().includes(search.toLowerCase()))
              if (filteredData.length) {
                  searchedData = [...searchedData, { ...item, subOptions: filteredData }]
                }
            }            
            //  else{
            //   const filteredData = item.subOptions.filter(i => i.display.toLowerCase().includes(search.toLowerCase()))
            //   if (filteredData.length) {
            //     searchedData = [...searchedData, { ...item, subOptions: filteredData }]
            //   }
            // }
            })
        setAccordionData(searchedData)
      } else {
        setAccordionData(optionsMenus)
      }
    }, 500)
  };

  useEffect(() => {
    if (optionsMenus?.length) openOptionClickHandler();
  }, [optionsMenus]);

  return (
    <SdPageContainer sx={{ padding: '0px' }}>
      <ContainerDiv>
        <div style={{ width: '80%', height: '100%' }}>
          {selectedOption.component}
        </div>

        <HiddenScrollDiv sx={{ width: '20%', backgroundColor: '#1E212A', height: '100%' }}>
          <AppBar component="nav" position="sticky">
            <Typography variant="h6" sx={{ p: '16px 24px' }}>Select Options</Typography>

            <TextField
              placeholder="Search..."
              fullWidth
              size="small"
              variant="outlined"
              value={searchValue}
              onChange={(event) => searchAndSetValue(event.target.value)}
              InputProps={{
                sx: { borderRadius: '0px', height: '32px', fontSize: '14px', fontWeight: '300' },
                startAdornment: (
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary', mr: 1 }} />
                ),
                endAdornment: searchValue && (
                  <IconButton sx={{ p: 0 }} onClick={() => {
                    setAccordionData(optionsMenus)
                    searchAndSetValue('')
                  }}>
                    <Close fontSize="small" sx={{ color: 'text.secondary', ml: 1 }} />
                  </IconButton>
                )
              }}
            />
          </AppBar>
          <div style={{ height: 'calc(100vh - 405px)', overflow: 'auto', paddingBottom: '16px' }}>
            {
              accordionData?.map((listData, index) => (
                <SdAccordion
                  key={`SdAccordion-${listData.name}-${index.toString()}-key`}
                  header={listData.name} options={listData?.subOptions}
                  isShowOption={listData.visible === 'true'}
                  active={listData.name === selectedOption.header}
                  optionClick={(subHeader) => openOptionClickHandler(listData, subHeader)}
                />
              ))
            }
          </div>
        </HiddenScrollDiv>
      </ContainerDiv>
    </SdPageContainer>
  );
};
