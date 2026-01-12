import React, { useContext } from 'react';
import { ProjectContext } from 'src/contexts/project-context';

export const ProxyPlayer = () => {
  const { project } = useContext(ProjectContext);
  console.log('🚀 ~ project:', project);

  return (
    <div>proxy-player</div>
  );
};
