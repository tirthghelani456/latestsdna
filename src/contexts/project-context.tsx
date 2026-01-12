import React, { createContext, FC, useState } from 'react';
import PropTypes from 'prop-types';
import { useSearchParams } from 'react-router-dom';

export interface IProjectContextState {
  project: any;
  setProject: (id: object) => void;
  viewType : string;
  setViewType: (id: string) => void;
  searchedPath:string;
  setSearchedPath:(path:string) =>void;
  isProgress: boolean;
  setIsProgress: (id: boolean) => void;
  isStopProgress: boolean;
  setIsStopProgress: (id: boolean) => void;
  isTabChanged: boolean;
  setIsTabChanged: (id: boolean) => void;
  searchFileName: string;
  setSearchFileName: (id: string) => void;
  filterExists: boolean;
  setFilterExists: (id: boolean) => void;
  reindexingStatus: string;
  setReindexingStatus: (id: string) => void;
  routeBlocker: boolean;
  setRouteBlocker: (id: boolean) => void;
  searchMetadataFileName: string;
  setSearchMetadataFileName:(id: string) => void;
  searchedMetadataPath: string;
  setSearchedMetadataPath: (path: string) => void;
  searchedDataByUSer: string;
  setSearchedDataByUser: (path: string) => void;
}

const ProjectContextDefaultValues: IProjectContextState = {
  project: {
    id: null,
    jobGuid: '',
    projectPrefix: '',
    restoreJobGuid: '',
    isApiProject: false,
    storeJobGuid: '',
    sourceProjectName: '',
    jobType: '',
    jobName: '',
    repoName: '',
    repoGuid: '',
    jobOwner: '',
    projectTypeId: null,
    projectTypeName: '',
    jobEnabled: false,
    loggingEnabled: false,
    clientmachineId: '',
    clientMachine: '',
    projectFlowDescription: '',
    clearDetailsEnabled: false,
    targetObjectProvider: '',
    sourceObjectProvider: '',
    sourceProjectDisplayName: '',
    sourceProjectStoreGuid: '',
    indexInfo: '',
    multiJobProjectType: '',
    targetFolder: '',
    isTapePool: '',
    tapePoolVale: '',
    tapes: [],
    isProjectPark: false,
  },
  setProject: () => { },
  viewType: '',
  setViewType: () => '',
  searchedPath: '/',
  setSearchedPath: () => {},
  isProgress: false,
  setIsProgress: () => {},
  isStopProgress: false,
  setIsStopProgress: () => {},
  isTabChanged: false,
  setIsTabChanged: () => {},
  searchFileName: '',
  setSearchFileName: () => '',
  filterExists: false,
  setFilterExists: () => {},
  reindexingStatus: '',
  setReindexingStatus: () => '',
  routeBlocker: false,
  setRouteBlocker: () => '',
  searchMetadataFileName: '',
  setSearchMetadataFileName: () => '',
  searchedMetadataPath: '',
  setSearchedMetadataPath: () => '',
  searchedDataByUSer: '*',
  setSearchedDataByUser: () => '',
};

export const ProjectContext = createContext<IProjectContextState>(
  ProjectContextDefaultValues
);

export const ProjectProvider: FC = ({ children }) => {
  const [searchParams] = useSearchParams();
  const [project, setProject] = useState<{}>(
    ProjectContextDefaultValues?.project
  );
  const [viewType, setViewType] = useState<string>(
    ProjectContextDefaultValues?.project
  );
  const [reindexingStatus, setReindexingStatus] = useState<string>(
    ProjectContextDefaultValues?.reindexingStatus
  );
  const [isProgress, setIsProgress] = useState<boolean>(
    ProjectContextDefaultValues?.isProgress
  );

  const [isStopProgress, setIsStopProgress] = useState<boolean>(
    ProjectContextDefaultValues?.isProgress
  );

  const [isTabChanged, setIsTabChanged] = useState<boolean>(
    ProjectContextDefaultValues?.isTabChanged
  );

  const [searchFileName, setSearchFileName] = useState<string>(
    searchParams.get('filename') || ProjectContextDefaultValues?.searchFileName
  );

  const [searchedPath, setSearchedPath] = useState<string>(
    searchParams.get('path') || ProjectContextDefaultValues?.searchedPath
  );

  const [searchMetadataFileName, setSearchMetadataFileName] = useState<string>(
    ProjectContextDefaultValues?.searchMetadataFileName
  );

  const [searchedMetadataPath, setSearchedMetadataPath] = useState<string>(
    ProjectContextDefaultValues?.searchedMetadataPath
  );

  const [filterExists, setFilterExists] = useState<boolean>(
    ProjectContextDefaultValues?.filterExists
  );

  const [routeBlocker, setRouteBlocker] = useState<boolean>(
    ProjectContextDefaultValues?.routeBlocker
  );

  const [searchedDataByUSer, setSearchedDataByUser] = useState<string>(
    localStorage.getItem('clipSearchText') || ProjectContextDefaultValues?.searchedDataByUSer
  );
  return (
    <ProjectContext.Provider
      value={{
        project,
        setProject,
        viewType,
        setViewType,
        searchedPath,
        setSearchedPath,
        isProgress,
        setIsProgress,
        isStopProgress,
        setIsStopProgress,
        isTabChanged,
        setIsTabChanged,
        searchFileName,
        setSearchFileName,
        filterExists,
        setFilterExists,
        reindexingStatus,
        setReindexingStatus,
        routeBlocker,
        setRouteBlocker,
        searchMetadataFileName,
        setSearchMetadataFileName,
        searchedMetadataPath,
        setSearchedMetadataPath,
        searchedDataByUSer,
        setSearchedDataByUser
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

ProjectProvider.propTypes = {
  children: PropTypes.node.isRequired
};
