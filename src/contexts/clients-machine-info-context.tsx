import React, { createContext, FC, useState } from 'react';
import PropTypes from 'prop-types';

export interface IClientMachineContextState {
  selectedClientInfo: any;
  setSelectedClientInfo: (id: object) => void;
  setClientMachineInfo: any;
  clientMachineInfo: any;
  isMachineUpdated: any;
  setIsMachineUpdated: (id: boolean) => void;
}

const ClientMachineContextDefaultValues: IClientMachineContextState = {
  selectedClientInfo: {
    auto_lan_mappings: '',
    clientdesc: '',
    clientguid: '',
    clientid: '',
    clientname: '',
    defaultuser: '',
    opersystem: '',
    isenabled: '',
    ostype: '',
    connected_ip: '',
    portalfolder: '',
    external_port: '',
    user_mappings: '',
    connected: '',
    owners: '',
    version: '',
    licenseexpires: '',
    licensekey: '',
    licensetype: '',
    dnaltinstall: '',
    quickinstall: '',
    emailnotification: '',
    users: []
  },
  setSelectedClientInfo: () => { },
  setClientMachineInfo: () => [],
  clientMachineInfo: () => [],
  isMachineUpdated: () => false,
  setIsMachineUpdated: () => false,
};

export const ClientMachineInfoContext = createContext<IClientMachineContextState>(
  ClientMachineContextDefaultValues
);

export const ClientMachineInfoProvider: FC = ({ children }) => {
  const [selectedClientInfo, setSelectedClientInfo] = useState<{}>(
    ClientMachineContextDefaultValues?.selectedClientInfo
  );
  const [clientMachineInfo, setClientMachineInfo] = useState<[]>(
    ClientMachineContextDefaultValues?.clientMachineInfo
  );
  const [isMachineUpdated, setIsMachineUpdated] = useState(false);
  return (
    <ClientMachineInfoContext.Provider
      value={{
        selectedClientInfo,
        setSelectedClientInfo,
        clientMachineInfo,
        setClientMachineInfo,
        isMachineUpdated,
        setIsMachineUpdated
      }}
    >
      {children}
    </ClientMachineInfoContext.Provider>
  );
};

ClientMachineInfoProvider.propTypes = {
  children: PropTypes.node.isRequired
};
