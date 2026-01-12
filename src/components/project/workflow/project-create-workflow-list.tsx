import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, CardActions, CardContent, Grid, styled, Typography } from '@material-ui/core';
import { East } from '@material-ui/icons';
import { ProjectWorkflow } from 'src/types/project-workflow';
import { getProjectIconBackground, getProjectTypeIcon } from 'src/utils/get-project-type-icon';
import { SdCard } from 'src/shared/components/sd-card';
import { SdChip } from 'src/shared/components/sd-chip';

const QueryRoot = styled('div')({
  overflowX: 'auto',
  overflowY: 'hidden',
  display: 'flex',
  width: '100%',
  maxWidth: '100%',
  marginTop: '24px',
  '&::-webkit-scrollbar': { display: 'none', width: '0px' }
});

interface IProjectCreateWorkflowListProps {
  selectedTag: any,
  selectedGroup: string,
  workflows: Array<ProjectWorkflow>,
  setTag: (tag) => void,
}

export const ProjectCreateWorkflowList = (props: IProjectCreateWorkflowListProps) => {
  const { selectedTag, selectedGroup, workflows, setTag } = props;

  const filteredWorkflows = () => workflows.map((wf) => {
    const isIncludeTag = wf.tags.find((tag: any) => tag.value === selectedTag.value);
    if (wf.workflowGroup !== selectedGroup && selectedGroup !== 'All Project Types') return false;
    if (!isIncludeTag && selectedTag.id !== -1) return false;

    return (
      <Grid item lg={12} xl={6} key={wf.id} sx={{ width: '100%', maxWidth: '100%' }}>
        <SdCard>
          <CardContent sx={{ height: '100%', pb: '8px' }}>
            <Box sx={{ display: 'flex' }}>
              {/* icon */}
              <Box
                width="54px"
                height="54px"
                sx={{ display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minWidth: '54px',
                  border: `2px solid ${getProjectIconBackground(wf.workflowGroup)}`,
                  color: getProjectIconBackground(wf.workflowGroup),
                  borderRadius: '6px' }}
              >
                {getProjectTypeIcon(wf.name, getProjectIconBackground(wf.workflowGroup))}
              </Box>

              {/* text */}
              <Box sx={{ ml: 2 }}>
                <Typography sx={{ fontSize: '16px', fontWeight: '500' }}>{wf.name}</Typography>
                <Typography sx={{ fontSize: '12px', fontWeight: '300', minHeight: '74px', mt: '12px' }}>{wf.fullDesc}</Typography>
              </Box>
            </Box>

            {/* chips */}
            {
              wf.tags?.length > 0 && (
                <QueryRoot sx={{ mt: '8px' }}>
                  {wf.tags.map((tag: any, index) => (<SdChip data-testid={`workflowChip${index}`} key={tag?.value} label={tag?.value} onClick={() => setTag(tag)} />))}
                </QueryRoot>
              )
            }
          </CardContent>

          <CardActions sx={{ display: 'flex', justifyContent: 'end', paddingTop: '0px' }}>
            <Button
              data-testid={`wfProceed${wf?.id}`}
              color="primary"
              component={RouterLink}
              endIcon={<East fontSize="small" />}
              to={`/dashboard/projects/create/${wf.id}`}
              state={{ data: `${wf.prefix}` }}
              variant="text"
              size="small"
            >
              Proceed
            </Button>
          </CardActions>
        </SdCard>
      </Grid>
    );
  });

  return (
    <>
      <Grid container spacing={3}>
        {filteredWorkflows()}
      </Grid>
    </>
  );
};
