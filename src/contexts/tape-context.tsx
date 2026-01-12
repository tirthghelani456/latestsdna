import React, { createContext, FC, useState } from 'react';
import PropTypes from 'prop-types';

export interface IProjectContextState {
  isTapeProcessRunning: any;
  setTapeProcessRunning: (type: any) => void;
  progressStatus: any;
  setProgressStatus: (id: object) => void;
  tapePaylod: any;
  setTapePayload: (id: object) => void;
  activeProcess: any;
  setActiveProcess: (type: any) => void;
}

const TapeContextDefaultValues: IProjectContextState = {
  isTapeProcessRunning: [],
  setTapeProcessRunning: () => { },
  progressStatus: {
    format: {
      count: '0',
      message: '',
      status: '' || 'success' || 'error' || 'warning'
    },
    verify: {
      count: '0',
      message: '',
      status: '' || 'success' || 'error' || 'warning'
    },
    duplicate: {
      count: '0',
      message: '',
      status: '' || 'success' || 'error' || 'warning'
    },
    import: {
      count: '0',
      message: '',
      status: '' || 'success' || 'error' || 'warning'
    }
  },
  tapePaylod: {
    format: {
      clientMachine: '',
      deviceId: 'No device',
      isAutoLoader: 'yes',
      tapeSerial: [],
      targetTapeSerial: [],
      forceFormat: true,
      clearCatalogs: false,
      formatType: 'NORMAL',
      autoLoaderId: '',
      archiveType: '',
      targetdeviceId: '',
      terms: false,
      importedCatalogs: false,
      removeCatalogVerify: false,
      produceMhlManifests: false,
      verifyLevel: '1',
    },
    verify: {
      clientMachine: '',
      deviceId: 'No device',
      isAutoLoader: 'yes',
      tapeSerial: [],
      targetTapeSerial: [],
      forceFormat: true,
      clearCatalogs: false,
      formatType: 'NORMAL',
      autoLoaderId: '',
      archiveType: '',
      targetdeviceId: '',
      terms: false,
      importedCatalogs: false,
      removeCatalogVerify: false,
      produceMhlManifests: false,
      verifyLevel: '1',
    },
    duplicate: {
      clientMachine: '',
      deviceId: 'No device',
      isAutoLoader: 'yes',
      tapeSerial: [],
      targetTapeSerial: [],
      forceFormat: true,
      clearCatalogs: false,
      formatType: 'NORMAL',
      autoLoaderId: '',
      archiveType: '',
      targetdeviceId: '',
      terms: false,
      importedCatalogs: false,
      removeCatalogVerify: false,
      produceMhlManifests: false,
      verifyLevel: '1',
    },
    import: {
      clientMachine: '',
      deviceId: 'No device',
      isAutoLoader: 'yes',
      tapeSerial: [],
      targetTapeSerial: [],
      forceFormat: true,
      clearCatalogs: false,
      formatType: 'NORMAL',
      autoLoaderId: '',
      archiveType: '',
      targetdeviceId: '',
      terms: false,
      importedCatalogs: false,
      removeCatalogVerify: false,
      produceMhlManifests: false,
      verifyLevel: '1',
    }
  },
  setProgressStatus: () => { },
  setTapePayload: () => { },
  activeProcess: [],
  setActiveProcess: () => { }
};

export const TapeContext = createContext<IProjectContextState>(
  TapeContextDefaultValues
);

export const TapeProvider: FC = ({ children }) => {
  const [isTapeProcessRunning, setTapeProcessRunning] = useState<any>(
    TapeContextDefaultValues?.isTapeProcessRunning
  );

  const [progressStatus, setProgressStatus] = useState<{}>(
    TapeContextDefaultValues?.progressStatus
  );

  const [tapePaylod, setTapePayload] = useState<{}>(
    TapeContextDefaultValues?.tapePaylod
  );

  const [activeProcess, setActiveProcess] = useState<any>(
    TapeContextDefaultValues?.activeProcess
  );

  return (
    <TapeContext.Provider
      value={{
        isTapeProcessRunning,
        setTapeProcessRunning,
        progressStatus,
        setProgressStatus,
        tapePaylod,
        setTapePayload,
        activeProcess,
        setActiveProcess
      }}
    >
      {children}
    </TapeContext.Provider>
  );
};

TapeProvider.propTypes = {
  children: PropTypes.node.isRequired
};
