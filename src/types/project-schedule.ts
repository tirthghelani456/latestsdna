export interface ProjectSchedule {
  scheduleType: any,
  daysOfWeek: any,
  startTime: string,
  stopTime: string,
  interval: number,
  intervalMins?: number,
  type?:string,
  dailyStartTime?: string,
  dailyStopTime?: string,
  weeklyStartTime?: string,
  weeklyStopTime?: string,
  clientMachineId?: string,
  jobGuid?: string
}
