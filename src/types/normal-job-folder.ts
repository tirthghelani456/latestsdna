export interface NormalJobFolder {
  id: number,
  lastChangeDate: Date,
  lastChangeUser: string,
  flags: number,
  enabled: number,
  jobId: number,
  frameioPathInfo: string,
  path: string,
  statusCode: number,
  statusMessage: string,
  type: string
}