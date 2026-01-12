import { useEffect, FC } from 'react';
import { Box, Container, Typography } from '@material-ui/core';
import { projectApi } from 'src/api/project';
import { useNavigate } from 'react-router-dom';

export const StubRedirection: FC = () => {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const folderName = urlParams.get('foldername');
  const projectName = urlParams.get('projectname');
  const fileName = urlParams.get('filename');

  const fetchJobGuid = async () => {
    try {
      const result = await projectApi.getStoreJobDetails(projectName);
      navigate(`/dashboard/projects/${result?.jobDetails?.jobGuid}/browse&search?path=${folderName}&filename=${fileName}`);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const testUUID = projectName.match(/^[0-9A-Za-z]{8}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{4}-[0-9A-Za-z]{12}$/);
    if (!testUUID) {
      fetchJobGuid();
    } else {
      navigate(`/dashboard/projects/${projectName}/browse&search?path=${folderName}&filename=${fileName}`);
    }
  }, [projectName]);

  return (
    <Box sx={{ backgroundColor: 'background.default' }}>
      <Container
        maxWidth="md"
        sx={{
          px: 5,
          py: 14,
          alignItems: 'center',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Typography>Please wait...</Typography>
      </Container>
    </Box>
  );
};
