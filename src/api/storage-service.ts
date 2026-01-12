import { ApiHelper } from 'src/shared/utils/api-helper';

const addFileSystemConfig = async (reqBody: any): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/config', { ...reqBody });
  return res?.data ? res?.data : {};
};

const editFileSystemConfig = async (clientMachine: string, configName: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/autoMount/config/${clientMachine}?configName=${configName}`);
  return res?.data ? res?.data : {};
};

const getFileSystems = async (clientMachine?: string): Promise<any> => {
  const endPoint = clientMachine?.length > 0 ? `?clientMachine=${clientMachine}` : '';
  const res = await ApiHelper.get(`/wildfly/client/autoMount${endPoint}`);
  return res?.data ? res?.data : {};
};

const toggleFileSystemStatus = async (clientMachine: string, configName: string, status: string = 'disable'): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/toggle', { clientMachine, configName, status });
  return res?.data ? res?.data : {};
};

const refreshStatus = async (processId:string, runGuid: string, clientMachine: string): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/refreshStatus', { runGuid, processId, clientMachine });
  return res?.data ? res?.data : {};
};

const refreshOneFileSystem = async (clientMachine: string, configName: string): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/refreshOne', { clientMachine, configName });
  return res?.data ? res?.data : {};
};

const refreshAllFileSystem = async (clientMachine: string): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/refreshAll', { clientMachine });
  return res?.data ? res?.data : {};
};

const getFileSystemMountedShares = async (clientMachine: string, configName: string, basePath: string, reload: boolean = false): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/autoMount/shares/${clientMachine}?reload=${reload}&configName=${configName}&basePath=${basePath}`);
  return res?.data ? res?.data : {};
};

const removeFileSystem = async (clientMachine: string, configNames: string[]): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/remove', { clientMachine, configNames });
  return res?.data ? res?.data : {};
};

const removeOneFileSystem = async (clientMachine: string, configName: string): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/autoMount/removeOne', { clientMachine, configName });
  return res?.data ? res?.data : {};
};

const getFileSystemConnectionTypes = async (clientMachine: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/autoMount/connectionType/${clientMachine}`);
  return res?.data ? res?.data : {};
};

const getClientMachine = async (): Promise<any> => {
  const res = await ApiHelper.get('/wildfly/clients');
  return res?.data ? res?.data : {};
};

const getDownloadLogList = async (clientMachine: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/autoMount/viewLogs?requestpath=/Client Logs/${clientMachine}/AutoMount`);
  return res?.data ? res?.data : {};
};

const removeSelectedLogs = async (clientMachineId: string, logFiles: any): Promise<any> => {
  const res = await ApiHelper.deleteRec(`/wildfly/removeLogs/${clientMachineId}`, { logFiles });
  return res?.data ? res?.data : {};
};

const downloadLog = async (clientMachine: string, fileName: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/downloadLogs/${clientMachine}?fileName=${fileName}`);
  return res?.data ? res?.data : {};
};

const clearAllLogs = async (clientMachineId: string): Promise<any> => {
  const res = await ApiHelper.deleteRec(`/wildfly/clearLogs/${clientMachineId}`);
  return res?.data ? res?.data : {};
};

const getObjectConfigsList = async (type?: string, projectTypeId?: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/remoteConfig/list${(projectTypeId?.length || type?.length) ? `?${projectTypeId?.length ? `projectTypeId=${projectTypeId}` : ''}${projectTypeId?.length && type?.length ? '&' : ''}${type?.length ? `type=${type}` : ''}` : ''}`);
  return res?.data ? res?.data : {};
};

const getObjConfigCount = async () : Promise<any> => {
  const res = await ApiHelper.get('/wildfly/remoteConfig/count');
  return res?.data ? res?.data : {};
};

const loadSelectedConfig = async (configName: string, configId: string, fieldRequired: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/remoteConfig/load?configName=${configName}&configId=${configId}&fieldRequired=${fieldRequired}`);
  return res?.data ? res?.data : {};
};

const getProviders = async (): Promise<any> => {
  const res = await ApiHelper.get('/wildfly/remoteConfig/providerList');
  return res?.data ? res?.data : {};
};

const getDefaultConfig = async (configName: string, configProvider : string): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/remoteConfig/generate', { configName, configProvider });
  return res?.data ? res?.data : {};
};

const updateConfig = async (mode: string, configName: string, configSettings: string, configId : string, userIds : string): Promise<any> => {
  const res = await ApiHelper.put('/wildfly/remoteConfig/update', { mode, configName, configSettings, configId, userIds });
  return res?.data ? res?.data : {};
};

const deleteSelectedConfig = async (configName: string, configId : number): Promise<any> => {
  const res = await ApiHelper.deleteRec('/wildfly/remoteConfig/remove', { configName, configId });
  return res?.data ? res?.data : {};
};

const addPathsToProject = async (jobGuid: string, jobName : string, folderList : string, frameioDetails : string = ''): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/project/addFolders', { jobGuid, jobName, folderList, frameioDetails });
  return res?.data ? res?.data : {};
};

const getFsCount = async (): Promise<any> => {
  const res = await ApiHelper.get('/wildfly/automount/fsCount');
  return res?.data ? res?.data : {};
};

const getTape = async (autoLoaderId: string, clientId:string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/clientTapeDevice/autoLoader/load?clientId=${clientId}&autoLoaderId=${autoLoaderId}`);
  return res?.data ? res?.data : {};
};

const getClientDetails = async (clientId:string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/clientTapeDevice/details?clientId=${clientId}`);
  return res?.data ? res?.data : {};
};

const getAutoLoader = async (autoLoaderId: string, clientId:string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/clientTapeDevice/autoLoader/items?clientId=${clientId}&autoLoaderId=${autoLoaderId}`);
  return res?.data ? res?.data : {};
};

const getTapeFormat = async (deviceId: string, autoLoaderId: string, clientId:string, filter?:string, requestType?:string, repoGuid?:string, deviceGeneration?:string): Promise<any> => {
  const buildUrl = `/wildfly/clientTapeDevice/autoLoader/items?deviceId=${deviceId}&clientId=${clientId}&autoLoaderId=${autoLoaderId}&requestType=${requestType}&repoGuid=${repoGuid}&deviceGeneration=${deviceGeneration}`;
  const res = await ApiHelper.get(filter.length ? `${buildUrl}&filter=${filter}` : buildUrl);
  return res?.data ? res?.data : {};
};

const bulkFormatTapSetting = async (payload:any, cancelToken): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/clientTapeDevice/bulkFormat', payload, cancelToken);
  return res?.data ? res?.data : {};
};

const bulkFormatProgress = async (payload:any): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/clientTapeDevice/formatProgress', payload);
  return res?.data ? res?.data : {};
};

const tapeSetting = async (payload:any, url: string, cancelToken): Promise<any> => {
  const res = await ApiHelper.post(`/wildfly/clientTapeDevice/${url}`, payload, cancelToken);
  return res?.data ? res?.data : {};
};

const tapeSettingCompletion = async (payload:any, url:string): Promise<any> => {
  const res = await ApiHelper.post(`/wildfly/clientTapeDevice/${url}`, payload);
  return res?.data ? res?.data : {};
};

const getTapeList = async (filterTapes:object): Promise<any> => {
  let url = '/wildfly/clientTapeDevice/tape/list';
  Object.entries(filterTapes).forEach(([key, value], index) => {
    url = index === 0
      ? `${url}?${key}=${value}`
      : `${url}&${key}=${value}`;
  });
  const res = await ApiHelper.get(url);
  return res?.data ? res?.data : {};
};

const tapeDevicesActions = async (payload, url): Promise<any> => {
  const res = await ApiHelper.post(`/wildfly/clientTapeDevice/${url}`, payload);
  return res?.data ? res?.data : {};
};

const deleteSelectedTapes = async (tapeSerials: object): Promise<any> => {
  const res = await ApiHelper.deleteRec('/wildfly/clientTapeDevice/tape', tapeSerials);
  return res?.data ? res?.data : {};
};

const editSelectedTapes = async (id, payload: object): Promise<any> => {
  const res = await ApiHelper.put(`/wildfly/clientTapeDevice/tape/${id}`, payload);
  return res?.data ? res?.data : {};
};

const tapeDevicesBulkLoad = async (payload): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/clientTapeDevice/bulkLoad', payload);
  return res?.data ? res?.data : {};
};

const tapeActionsProgress = async (payload:any, cancelToken): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/clientTapeDevice/checkProgress', payload, cancelToken);
  return res?.data ? res?.data : {};
};

const stopTapeActions = async (payload:any): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/clientTapeDevice/stopProcess', payload);
  return res?.data ? res?.data : {};
};

const refreshTapeActions = async (clientId, deviceId): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/clientTapeDevice/device/loadInfo?clientId=${clientId}&deviceId=${deviceId}`);
  return res?.data ? res?.data : {};
};

const getTapeDetails = async (id): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/clientTapeDevice/tape/details?id=${id}`);
  return res?.data ? res?.data : {};
};

const getTapeAlertsList = async (payload): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/alerts/list', payload);
  return res?.data ? res?.data : {};
};

const applyMarkRead = async (payload): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/alerts/mark-read', payload);
  return res?.data ? res?.data : {};
};

const applyMarkUnread = async (payload): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/alerts/mark-unread', payload);
  return res?.data ? res?.data : {};
};

const deleteTapeAlert = async (payload): Promise<any> => {
  const res = await ApiHelper.post('/wildfly/alerts/delete', payload);
  return res?.data ? res?.data : {};
};

export const StorageService = {
  editFileSystemConfig,
  addFileSystemConfig,
  getFileSystems,
  toggleFileSystemStatus,
  refreshOneFileSystem,
  refreshAllFileSystem,
  getFileSystemMountedShares,
  removeFileSystem,
  removeOneFileSystem,
  getFileSystemConnectionTypes,
  getClientMachine,
  getDownloadLogList,
  removeSelectedLogs,
  downloadLog,
  clearAllLogs,
  getObjectConfigsList,
  getObjConfigCount,
  loadSelectedConfig,
  getProviders,
  getDefaultConfig,
  updateConfig,
  deleteSelectedConfig,
  addPathsToProject,
  getFsCount,
  refreshStatus,
  getTape,
  getClientDetails,
  getAutoLoader,
  bulkFormatTapSetting,
  getTapeFormat,
  bulkFormatProgress,
  getTapeList,
  tapeDevicesActions,
  deleteSelectedTapes,
  tapeSetting,
  tapeSettingCompletion,
  editSelectedTapes,
  tapeDevicesBulkLoad,
  tapeActionsProgress,
  stopTapeActions,
  refreshTapeActions,
  getTapeDetails,
  getTapeAlertsList,
  applyMarkRead,
  applyMarkUnread,
  deleteTapeAlert
};
