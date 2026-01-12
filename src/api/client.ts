import { ApiHelper } from 'src/shared/utils/api-helper';
import { throttle } from '../config';
import type { Client } from '../types/client';
import { wait } from '../utils/wait';

class ClientApi {
  async getClients(projectId: number): Promise<Client[]> {
    if (throttle) await wait(throttle);
    const res = await ApiHelper.get(`/wildfly/clients?projectId=${projectId}`);
    return res.data;
  }
}

export const clientApi = new ClientApi();
