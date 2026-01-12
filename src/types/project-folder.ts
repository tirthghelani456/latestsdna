export interface ProjectFolder {
  id: number;
  jobId: number;
  path: string;
  type: string;
  enabled: number;
  flags: number;
  frameioPathInfo: string;
  lastChangeDate: Date;
  lastChangeUser: string;
  statusCode: number;
  statusMessage: string;
  targetFolder: any;
  configInfo: any;
  settings: {
    jobSuffix?: string;
    label?: string;
  };
  sourceFolders: any;
  diskCachePath?: any;
}
