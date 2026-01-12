import { ProjectProvider } from 'src/contexts/project-context';
import { Project } from './project';

export const ProjectIndex = () => (
  <>
    <ProjectProvider>
      <Project />
    </ProjectProvider>
  </>
);
