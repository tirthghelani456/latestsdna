import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Box, Tab, Tabs } from '@material-ui/core';
import { SdPageHeader } from 'src/shared/components/sd-page-header';
import { SdPageContainer } from 'src/shared/components/sd-page-container';
import { projectApi } from 'src/api/project';
import { useMounted } from 'src/hooks/use-mounted';
import { ProjectWorkflow } from 'src/types/project-workflow';
import { ResourceUnavailable } from 'src/components/resource-unavailable';
import { ProjectCreateWorkflowFilter } from './project-create-workflow-filter';
import { ProjectCreateWorkflowList } from './project-create-workflow-list';

export const ProjectCreateSelectWorkflow: FC = () => {
  const mounted = useMounted();

  // state
  const [isLoadingState, setIsLoadingState] = useState(false);
  const [projectWorkflowsState, setProjectWorkflowsState] = useState<ProjectWorkflow[]>([]);
  const [workflowGroupsState, setWorkflowGroupsState] = useState(['All Project Types']);
  const [selectedGroup, setSelectedGroup] = useState<string>(localStorage.getItem('selectedWorkflowTab') || 'All Project Types');
  const [selectedTag, setSelectedTag] = useState<any>({
    id: -1,
    value: 'All tags',
  });
  // api
  const getProjectWorkflows = async () => {
    setIsLoadingState(() => true);

    try {
      const result = await projectApi.getProjectWorkflows();
      if (mounted.current) {
        const groups = result?.map((project: any) => project.workflowGroup).filter((value, index, array) => (array.indexOf(value) === index));
        setWorkflowGroupsState(() => (['All Project Types', ...groups]));
        setProjectWorkflowsState(() => result);
      }

      setIsLoadingState(() => false);
    } catch (err) {
      console.error(err);
      if (mounted.current) setProjectWorkflowsState(() => []);
      setIsLoadingState(() => false);
    }
  };

  const unique = projectWorkflowsState.filter((e) => e.workflowGroup === selectedGroup).map((project: any) => project.tags).flat(1);
  const allTags = projectWorkflowsState.map((item) => item.tags).flat(1);

  const tagList = selectedGroup === 'All Project Types' ? allTags.filter(
    (obj, index) => allTags.findIndex((item) => item.value === obj.value) === index
  ) : unique.filter(
    (obj, index) => unique.findIndex((item) => item.value === obj.value) === index
  );
  const handleSelectTag = (newTag: any): void => {
    setSelectedTag(() => newTag);
  };

  useEffect(() => {
    getProjectWorkflows();
  }, []);

  useEffect(() => {
    handleSelectTag({
      id: -1,
      value: 'All tags',
    });
  }, [selectedGroup]);

  return (
    <>
      <SdPageHeader header="Select a Workflow" subHeader="This section will allow you to manage your project create flow" />

      <SdPageContainer sx={{ padding: '0px', maxHeight: 'calc(100vh - 160px)', height: 'calc(100vh - 160px)' }}>
        {
          isLoadingState ? (
            <ResourceUnavailable sx={{ height: '100%', width: '100%' }} />
          ) : (
            <>
              <Box sx={{ backgroundColor: 'background.default', borderBottom: '1px solid #7E7F86', px: 2 }}>
                <Tabs
                  onChange={(_, value) => { setSelectedGroup(value); localStorage.setItem('selectedWorkflowTab', value); }}
                  allowScrollButtonsMobile
                  value={selectedGroup}
                  variant="scrollable"
                >
                  {
                    workflowGroupsState.map((group, index) => (
                      <Tab data-testid={`workflowTab${index}`} key={`workflow-group-${group}-${index.toString()}`} label={group} value={group} />
                    ))
                  }
                </Tabs>
              </Box>

              <Box sx={{ display: 'flex', height: 'calc(100% - 49px)', minHeight: 'calc(100% - 49px)' }}>
                <Box sx={{ flexGrow: 1, padding: '24px', minHeight: '100%', maxHeight: '100%', overflowY: 'auto' }}>
                  <ProjectCreateWorkflowList
                    setTag={handleSelectTag}
                    selectedTag={selectedTag}
                    selectedGroup={selectedGroup}
                    workflows={projectWorkflowsState}
                  />
                </Box>
                <ProjectCreateWorkflowFilter
                  setTag={handleSelectTag}
                  selectedTag={selectedTag}
                  tagList={tagList}
                />
              </Box>
            </>
          )
        }
      </SdPageContainer>
    </>
  );
};
