export interface ProjectWorkflow {
  id: number,
  name: string,
  fullDesc: string,
  shortDesc: string,
  prefix: string,
  projectTypeId: number,
  workflowGroup: string,
  tags: Array<any>
}
