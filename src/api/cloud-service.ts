import { ApiHelper } from 'src/shared/utils/api-helper';

const getConfigs = async (clientMachine: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/cloud/configs/${clientMachine}`);
  return res?.data ? res?.data : {};
};

const getBuckets = async (clientMachine: string, cloudConfig: string): Promise<any> => {
  const res = await ApiHelper.get(`/wildfly/cloud/buckets/${clientMachine}/${cloudConfig}`);
  return res?.data ? res?.data : {};
};

export const CloudService = {
  getConfigs,
  getBuckets
};
