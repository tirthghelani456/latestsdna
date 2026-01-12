import type { FC } from 'react';
import PropTypes from 'prop-types';
// import { format } from 'date-fns';
// import numeral from 'numeral';
import { Card, CardHeader, Divider } from '@material-ui/core';
import type { ProjectDetailed } from '../../types/project-detailed';
import { PropertyList } from '../property-list';
import { PropertyListItem } from '../property-list-item';

interface ProjectPropertiesProps {
  project: ProjectDetailed;
}

export const ProjectProperties: FC<ProjectPropertiesProps> = (props) => {
  const { project, ...other } = props;

  return (
    <Card
      variant="outlined"
      {...other}
    >
      <CardHeader title="Project Properties" />
      <Divider />
      <PropertyList>
        <PropertyListItem
          divider
          label="Success?"
          value={project.DNARESULT._attributes.Success ? 'Yes' : 'No'}
        />
        <PropertyListItem
          divider
          label="job guid"
          value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].JOB._attributes.guid}
        />
        <PropertyListItem
          divider
          label="job id"
          value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].JOB._attributes.id}
        />
        <PropertyListItem
          label="archive gooid"
          value={project.DNARESULT.ARCHIVEINFO.JOBINFO[0].ARCHIVECLIENT._attributes.id}
        />
      </PropertyList>
    </Card>
  );
};

ProjectProperties.propTypes = {
  // @ts-ignore
  project: PropTypes.object.isRequired
};
