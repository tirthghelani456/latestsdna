import type { FC } from 'react';
import PropTypes from 'prop-types';
import { Box, ListItem, Typography } from '@material-ui/core';
import type { ListItemProps } from '@material-ui/core';

interface ProjectJobsItemProps extends ListItemProps {
  jobId: number,
  name: string,
  guid: string
}

export const ProjectJobsItem: FC<ProjectJobsItemProps> = (props) => {
  const {
    jobId,
    name,
    guid,
    ...other
  } = props;

  return (
    <ListItem
      sx={{
        px: 3,
        py: 2.5
      }}
      {...other}
    >
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex'
        }}
      >
        <div>
          <Typography
            color="textSecondary"
            variant="body2"
          >
            <Typography
              color="textPrimary"
              variant="subtitle2"
              component="span"
            >
              {jobId}
            </Typography>
            {' '}
            {name}
          </Typography>
          <Typography
            color="textSecondary"
            variant="caption"
            sx={{ fontWeight: 400 }}
          >
            {guid}
          </Typography>
        </div>
      </Box>
    </ListItem>
  );
};

ProjectJobsItem.propTypes = {
  jobId: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  guid: PropTypes.string.isRequired
};
