/* eslint-disable */
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Radio,
  Select,
  Stack,
  styled,
  TextField,
  Typography,
} from "@material-ui/core";
// import moment from "moment";
import * as Yup from "yup";
// import TimePicker from "@material-ui/lab/TimePicker/TimePicker";
import { FC, useEffect, useState, useContext } from "react";
import { useFormik } from "formik";
import { useParams } from "react-router-dom";
import { LoadingObject } from "src/types/loading-object";
import { useAuth } from "src/hooks/use-auth";
import { projectApi } from "../api/project";
import { useMounted } from "../hooks/use-mounted";
import type { ProjectSchedule as ProjectScheduleType } from "../types/project-schedule";
import gtm from "../lib/gtm";
import { SdPageContainer } from "src/shared/components/sd-page-container";
import useToast from "src/hooks/use-toast";
import { useRouterBlocker } from "src/hooks/use-router-blocker";
import { ProjectContext } from "src/contexts/project-context";
import { darkPrimary, darkSuccess } from "src/colors";
import SdTimeField from "src/components/sd-time-field";
import { SdShowJsonDialog } from "src/shared/components/sd-show-json-dialog";
import { SdButtonGroup } from "src/shared/components/sd-json-button-group";
import { GetJsonIcon } from "src/icons/get-json";

const CheckboxLabel = styled("span")(() => ({
  fontSize: 12,
  fontWeight: 400,
  letterSpacing: 0.15,
  lineHeight: 1.6,
}));

const stringToDate = (dateStr: string) => {
  if (dateStr?.length === 0) {
    return null;
  }
  return new Date(
    2022,
    1,
    1,
    Number.parseInt(dateStr?.substring(0, 2), 10),
    Number.parseInt(dateStr?.substring(3, 5), 10)
  );
};

const intervalData = [
  { name: "1 min", value: "1" },
  { name: "2 mins", value: "2" },
  { name: "5 mins", value: "5" },
  { name: "30 mins", value: "30" },
  { name: "1 hour", value: "60" },
  { name: "2 hours", value: "120" },
  { name: "4 hours", value: "240" },
  { name: "8 hours", value: "480" },
  { name: "12 hours", value: "720" },
];

export const ProjectSchedule: FC = () => {
  const mounted = useMounted();
  const { logout } = useAuth();

  const [scheduleState, setScheduleState] = useState<LoadingObject<ProjectScheduleType>>({
    isLoading: true,
  });
  const [isSaveLoading, setIsSaveLoading] = useState(false);
  const schType = scheduleState?.data?.scheduleType;
  const [initialUpdatedData, setInitialUpdatedData] = useState<LoadingObject<ProjectScheduleType>>({
    isLoading: true,
  });
  const { Toast, handleOpen: handleToastOpen } = useToast();
  const [isUpdate, setIsUpdate] = useState(false);

  const { setIsTabChanged, project, routeBlocker } = useContext(ProjectContext);

  const { jobGuid } = useParams();
  const [weekdaysError, setWeekdaysError] = useState(false);
  const [showJsonPyload, setShowJsonPayload] = useState('');
  const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

  // state change handlers
  const getSchedule = async () => {
    setScheduleState(() => ({ isLoading: true }));

    try {
      const newState = await projectApi.getLoadProjectSchedule(jobGuid);
      if (mounted.current) {
        setScheduleState({ isLoading: false, data: newState });
      }
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 401) {
        await logout();
      }
      if (mounted.current) {
        setScheduleState(() => ({ isLoading: false, error: err.message }));
      }
    }
  };

  const { values, handleChange, handleSubmit, handleBlur, touched, errors, setFieldValue } =
    useFormik({
      enableReinitialize: true,
      initialValues: {
        scheduleType: scheduleState?.data?.scheduleType || "",
        interval: scheduleState?.data?.interval || "1",
        dailyStartTime: schType === "daily" ? (scheduleState?.data?.startTime) : null,
        dailyStopTime: schType === "daily" ? (scheduleState?.data?.stopTime) : null,
        weeklyStartTime: schType === "weekly" ? (scheduleState?.data?.startTime) : null,
        weeklyStopTime: schType === "weekly" ? (scheduleState?.data?.stopTime) : null,
        sunday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.sunday : true,
        monday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.monday : true,
        tuesday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.tuesday : true,
        wednesday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.wednesday : true,
        thursday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.thursday : true,
        friday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.friday : true,
        saturday: schType === "weekly" ? scheduleState?.data?.daysOfWeek?.saturday : true,
        daysOfWeek: {},
        startTime: "",
        stopTime: "",
        jobGuid: project?.jobGuid,
        clientMachineId: project?.clientmachineId,
      },
      validationSchema: Yup.object().shape({
        dailyStartTime: Yup.string()
          .nullable()
          .when("scheduleType", {
            is: "daily",
            then: Yup.string().required("Start time is required").nullable()
              .test('isInvalidDate', 'Invalid Date', (value) => {
                return value !== 'Invalid Date'; // Check if value is 'Invalid Date'
              }),
          }),
        dailyStopTime: Yup.string()
          .nullable()
          .test('isInvalidDate', 'Invalid Date', (value) => {
            if (!value) return true; // If no value, it's optional
            return value !== 'Invalid Date'; // Check if value is 'Invalid Date'
          }),
        weeklyStartTime: Yup.string()
          .nullable()
          .when("scheduleType", {
            is: "weekly",
            then: Yup.string().required("Start time is required").nullable()
              .test('isInvalidDate', 'Invalid Date', (value) => {
                return value !== 'Invalid Date'; // Check if value is 'Invalid Date'
              }),
          }),
        weeklyStopTime: Yup.string()
          .nullable()
          .test('isInvalidDate', 'Invalid Date', (value) => {
            if (!value) return true; // If no value, it's optional
            return value !== 'Invalid Date'; // Check if value is 'Invalid Date'
          }),
      }),
      onSubmit: async (payload) => {
        if (!(values.scheduleType === "weekly" && weekdaysError)) {
          setIsSaveLoading(true);
          const newPayload = {
            ...payload,
          };

          if (values?.scheduleType === "interval" || values?.scheduleType === "manual") {
            newPayload.startTime = "";
            newPayload.stopTime = "";

            delete newPayload.dailyStartTime;
            delete newPayload.weeklyStopTime;

            delete newPayload.weeklyStartTime;
            delete newPayload.dailyStopTime;
          }

          if (["interval", "daily", "manual"].includes(values?.scheduleType)) {
            newPayload.daysOfWeek = {
              sunday: false,
              monday: false,
              tuesday: false,
              wednesday: false,
              thursday: false,
              friday: false,
              saturday: false,
            };
          }
          if (values?.scheduleType === "weekly") {
            newPayload.daysOfWeek = {
              sunday: values.sunday,
              monday: values.monday,
              tuesday: values.tuesday,
              wednesday: values.wednesday,
              thursday: values.thursday,
              friday: values.friday,
              saturday: values.saturday,
            };
          }

          ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].forEach(
            (item) => delete newPayload?.[item]
          );

          if (["daily"]?.includes(values?.scheduleType)) {
            newPayload.startTime = values?.dailyStartTime
              ? (newPayload.dailyStartTime)
              : "";
            newPayload.stopTime = values?.dailyStopTime
              ? (newPayload.dailyStopTime)
              : "";
          }

          if (["weekly"]?.includes(values?.scheduleType)) {
            newPayload.startTime = values?.weeklyStartTime
              ? (newPayload.weeklyStartTime)
              : "";
            newPayload.stopTime = values?.weeklyStopTime
              ? (newPayload.weeklyStopTime)
              : "";
          }

          if (values?.scheduleType !== "interval") {
            delete newPayload?.interval
          }

          delete newPayload?.dailyStartTime;
          delete newPayload?.dailyStopTime;
          delete newPayload?.weeklyStartTime;
          delete newPayload?.weeklyStopTime;

          // api call
          try {
            const res = await projectApi.setProjectSchedule(newPayload);
            setIsSaveLoading(false);
            handleToastOpen({
              status: true,
              message: res?.message,
            });
            await getSchedule()
          } catch (err) {
            console.error(err);
            setIsSaveLoading(false);
            handleToastOpen({
              status: false,
              message: err?.data?.result,
            });
            if (err?.response?.status === 401) {
              await logout();
            }
          }
        }
      },
    });

  useEffect(() => {
    if (values.scheduleType === "weekly") {
      if (
        !values.sunday &&
        !values.monday &&
        !values.tuesday &&
        !values.wednesday &&
        !values.thursday &&
        !values.friday &&
        !values.saturday
      ) {
        setWeekdaysError(true);
      } else {
        setWeekdaysError(false);
      }
    }
  }, [values]);

  const ConfirmationBlockerDialog = useRouterBlocker({ when: !routeBlocker ? isUpdate : false });

  useEffect(() => {
    if (routeBlocker) {
      setIsTabChanged(false);
    }
  }, [routeBlocker]);

  useEffect(() => {
    if (scheduleState?.data && values) {
      const changedState = {
        scheduleType: values.scheduleType,
        ...(values.scheduleType === "interval" && {
          interval: values.interval,
        }),
        startTime: values.scheduleType === "weekly" ? (values?.weeklyStartTime ? (values?.weeklyStartTime): "") : (values?.dailyStartTime ? (values?.dailyStartTime) : ""),
        stopTime: values.scheduleType === "weekly" ? (values?.weeklyStopTime ? (values?.weeklyStopTime) : "" ) : (values?.dailyStopTime ? (values?.dailyStopTime) : ""),
        daysOfWeek: {
          sunday: values.sunday,
          monday: values.monday,
          tuesday: values.tuesday,
          wednesday: values.wednesday,
          thursday: values.thursday,
          friday: values.friday,
          saturday: values.saturday,
        },
      }
      const { interval, ...updatedData } = scheduleState?.data;

      const flag = (JSON.stringify(values.scheduleType !== "interval" ? updatedData : scheduleState?.data) === JSON.stringify(changedState))
      setIsUpdate(!flag);
      setIsTabChanged(!flag);
    }
  }, [values]);


  // effects
  useEffect(() => {
    getSchedule().catch(console.error);
  }, []);

  useEffect(() => {
    gtm.push({ event: "page_view" });
  }, []);

  const handleReset = () => {
    getSchedule().catch(console.error);
  };

  const getPayload = () => {
    const newPayload = {
      ...values,
    };

    if (values?.scheduleType === "interval" || values?.scheduleType === "manual") {
      newPayload.startTime = "";
      newPayload.stopTime = "";

      delete newPayload.dailyStartTime;
      delete newPayload.weeklyStopTime;

      delete newPayload.weeklyStartTime;
      delete newPayload.dailyStopTime;
    }

    if (["interval", "daily", "manual"].includes(values?.scheduleType)) {
      newPayload.daysOfWeek = {
        sunday: false,
        monday: false,
        tuesday: false,
        wednesday: false,
        thursday: false,
        friday: false,
        saturday: false,
      };
    }
    if (values?.scheduleType === "weekly") {
      newPayload.daysOfWeek = {
        sunday: values.sunday,
        monday: values.monday,
        tuesday: values.tuesday,
        wednesday: values.wednesday,
        thursday: values.thursday,
        friday: values.friday,
        saturday: values.saturday,
      };
    }

    ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].forEach(
      (item) => delete newPayload?.[item]
    );

    if (["daily"]?.includes(values?.scheduleType)) {
      newPayload.startTime = values?.dailyStartTime
        ? (newPayload.dailyStartTime)
        : "";
      newPayload.stopTime = values?.dailyStopTime
        ? (newPayload.dailyStopTime)
        : "";
    }

    if (["weekly"]?.includes(values?.scheduleType)) {
      newPayload.startTime = values?.weeklyStartTime
        ? (newPayload.weeklyStartTime)
        : "";
      newPayload.stopTime = values?.weeklyStopTime
        ? (newPayload.weeklyStopTime)
        : "";
    }

    if (values?.scheduleType !== "interval") {
      delete newPayload?.interval
    }

    delete newPayload?.dailyStartTime;
    delete newPayload?.dailyStopTime;
    delete newPayload?.weeklyStartTime;
    delete newPayload?.weeklyStopTime;
    return newPayload;
  }

  return (
    <SdPageContainer>
      <Toast />
      <Grid container>
        <Grid item xl={3}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Typography variant="subtitle1">Schedule Job</Typography>
              <IconButton sx={{ p: 0 }} onClick={() => setShowJsonPayload('get')}>
                <GetJsonIcon sx={{ 'svg path': { fill: darkPrimary.main } }} />
              </IconButton>
            </Box>
          <Typography
            variant="subtitle2"
            sx={{ color: "text.secondary", fontWeight: 400, paddingRight: "10px" }}
          >
            Sets the job to run manually or onselected intervals
          </Typography>
        </Grid>
        <Grid item xl={9}>
          <Stack sx={{ maxWidth: "700px", width: "100%" }}>
            {/* interval */}
            <Box sx={{ display: "flex" }}>
              <Box sx={{ flex: "0 0 100px", mt: "-5px" }}>
                <FormControlLabel
                  control={
                    <Radio
                      name="interval"
                      onChange={(e) => {
                        setFieldValue("scheduleType", "interval");
                        setFieldValue("dailyStartTime", null);
                        setFieldValue("dailyStopTime", null);
                        setFieldValue("weeklyStartTime", null);
                        setFieldValue("weeklyStopTime", null);
                      }}
                      checked={values?.scheduleType === "interval"}
                    />
                  }
                  label="Interval"
                />
              </Box>
              <Box sx={{ flexGrow: 1, mb: "25px" }}>
                <Typography
                  variant="subtitle2"
                  display="block"
                  gutterBottom
                  sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                >
                  Run the selected directories every:
                </Typography>
                <FormControl sx={{ mt: "6px" }}>
                  <Select
                    value={values?.interval}
                    sx={{
                      height: "36px",
                      width: "110px",
                      backgroundColor: "#1E212A",
                      border: "1px solid rgba(80, 97, 118, 0.5)",
                      boxShadow: "0px 1px 2px rgba(9, 30, 66, 0.08)",
                    }}
                    name="interval"
                    disabled={values?.scheduleType !== "interval"}
                    onChange={handleChange}
                    displayEmpty
                    inputProps={{ "aria-label": "Without label" }}
                  >
                    {intervalData.map((data) => {
                      return <MenuItem value={data.value}>{data.name}</MenuItem>;
                    })}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* daily */}
            <Box sx={{ display: "flex" }}>
              <Box sx={{ flex: "0 0 100px", mt: "-5px" }}>
                <FormControlLabel
                  control={
                    <Radio
                      name="daily"
                      onChange={(e) => {
                        setFieldValue("scheduleType", "daily");
                        setFieldValue("weeklyStartTime", null);
                        setFieldValue("weeklyStopTime", null);
                        delete errors.weeklyStartTime;
                      }}
                      checked={values?.scheduleType === "daily"}
                    />
                  }
                  label="Daily"
                />
              </Box>
              <Box sx={{ flexGrow: 1, mb: "25px" }}>
                <div style={{ display: "flex", gap: "33px", width: "100%" }}>
                  <div style={{ width: "100%" }}>
                    <Typography
                      variant="subtitle2"
                      display="block"
                      gutterBottom
                      sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                    >
                      Run the selected directories every day at:
                    </Typography>
                    <div
                      style={{
                        marginTop: "10px",
                      }}
                    >
                      <SdTimeField 
                        value={values?.dailyStartTime}
                        onChange={(e) => setFieldValue("dailyStartTime", e)}
                        disabled={values?.scheduleType !== "daily"}
                        minutesStep={5}
                        placeholder="Start time"
                        error={
                          !!(
                            values.scheduleType === "daily" &&
                            touched.dailyStartTime &&
                            errors.dailyStartTime
                          )
                        }
                        helperText={
                          values.scheduleType === "daily" &&
                          touched.dailyStartTime &&
                          errors.dailyStartTime
                        }
                      />
                    </div>
                  </div>
                  <div style={{ width: "100%" }}>
                    <Typography
                      variant="subtitle2"
                      display="block"
                      gutterBottom
                      sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                    >
                      Set stop time (optional):
                    </Typography>
                    <div
                      style={{
                        marginTop: "10px",
                      }}
                    >
                      <SdTimeField 
                        value={values?.dailyStopTime}
                        onChange={(e) => setFieldValue("dailyStopTime", e)}
                        disabled={values?.scheduleType !== "daily"}
                        minutesStep={5}
                        placeholder="Stop time"
                        error={
                          !!(
                            values.scheduleType === "daily" &&
                            touched.dailyStopTime &&
                            errors.dailyStopTime
                          )
                        }
                        helperText={
                          values.scheduleType === "daily" &&
                          touched.dailyStopTime &&
                          errors.dailyStopTime
                        }                      />
                    </div>
                  </div>
                </div>
              </Box>
            </Box>

            {/* weekly */}
            <Box sx={{ display: "flex" }}>
              <Box sx={{ flex: "0 0 100px", mt: "-5px" }}>
                <FormControlLabel
                  control={
                    <Radio
                      name="weekly"
                      onChange={(e) => {
                        setFieldValue("scheduleType", "weekly");
                        setFieldValue("dailyStartTime", null);
                        setFieldValue("dailyStopTime", null);
                        delete errors.dailyStartTime;
                      }}
                      checked={values?.scheduleType === "weekly"}
                    />
                  }
                  label="Weekly"
                />
              </Box>
              <Box sx={{ flexGrow: 1, mb: "21px" }}>
                <div style={{ display: "flex", gap: "31px", marginBottom: "22px", width: "100%" }}>
                  <div style={{ width: "100%" }}>
                    <Typography
                      variant="subtitle2"
                      display="block"
                      gutterBottom
                      sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                    >
                      Run the selected directories every week at:
                    </Typography>
                    <div style={{ marginTop: "10px" }}>
                      <SdTimeField 
                        value={values?.weeklyStartTime}
                        onChange={(e) => setFieldValue("weeklyStartTime", e)}
                        disabled={values?.scheduleType !== "weekly"}
                        minutesStep={5}
                        placeholder="Start time"
                        error={
                          !!(
                            values.scheduleType === "weekly" &&
                            touched.weeklyStartTime &&
                            errors.weeklyStartTime
                          )
                        }
                        helperText={
                          values.scheduleType === "weekly" &&
                          touched.weeklyStartTime &&
                          errors.weeklyStartTime
                        }
                      />
                    </div>
                  </div>
                  <div style={{ width: "100%" }}>
                    <Typography
                      variant="subtitle2"
                      display="block"
                      gutterBottom
                      sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                    >
                      Set stop time (optional):
                    </Typography>
                    <div
                      style={{
                        marginTop: "10px",
                      }}
                    >
                      <SdTimeField 
                        value={values?.weeklyStopTime}
                        onChange={(e) => setFieldValue("weeklyStopTime", e)}
                        disabled={values?.scheduleType !== "weekly"}
                        minutesStep={5}
                        placeholder="Stop time"
                        error={
                          !!(
                            values.scheduleType === "weekly" &&
                            touched.weeklyStopTime &&
                            errors.weeklyStopTime
                          )
                        }
                        helperText={
                          values.scheduleType === "weekly" &&
                          touched.weeklyStopTime &&
                          errors.weeklyStopTime
                        }                      />
                    </div>
                  </div>
                </div>
                <Grid
                  container
                  item
                  xs={12}
                  md={12}
                  columnSpacing={3}
                  sx={{ position: "relative" }}
                >
                  <Grid item xs={3} md={3}>
                    <FormControlLabel
                      disabled={values?.scheduleType !== "weekly"}
                      control={
                        <Checkbox
                          checked={weekDays.every((day: string) =>
                            values?.[day]
                          )}
                          onChange={(e) => {
                            setFieldValue('monday', e.target.checked)
                            setFieldValue('tuesday', e.target.checked)
                            setFieldValue('wednesday', e.target.checked)
                            setFieldValue('thursday', e.target.checked)
                            setFieldValue('friday', e.target.checked)
                            setFieldValue('saturday', e.target.checked)
                            setFieldValue('sunday', e.target.checked)
                          }}
                        />
                      }
                      label="All"
                    />
                  </Grid>
                  {weekDays.map((key) => (
                    <Grid key={key} item xs={3} md={3}>
                      <FormControlLabel
                        label={
                          <CheckboxLabel>
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </CheckboxLabel>
                        }
                        control={
                          <Checkbox
                            onChange={(e) => setFieldValue(key, e.target.checked)}
                            checked={values?.scheduleType === "weekly" && values?.[key]}
                            disabled={values?.scheduleType !== "weekly"}
                          />
                        }
                      />
                    </Grid>
                  ))}
                  {values.scheduleType === "weekly" && weekdaysError && (
                    <Grid item xl={12} display={"flex"} direction={"row-reverse"}>
                      <small style={{ color: "red", marginRight: "10px" }}>
                        This field is required
                      </small>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Box>

            {/* manual */}
            <Box sx={{ display: "flex" }}>
              <Box sx={{ flex: "0 0 100px", mt: "-5px" }}>
                <FormControlLabel
                  control={
                    <Radio
                      name="manual"
                      onChange={(e) => {
                        setFieldValue("scheduleType", "manual");
                        setFieldValue("dailyStartTime", null);
                        setFieldValue("dailyStopTime", null);
                        setFieldValue("weeklyStartTime", null);
                        setFieldValue("weeklyStopTime", null);
                      }}
                      checked={values?.scheduleType === "manual"}
                    />
                  }
                  label="Manual"
                />
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography
                  variant="subtitle2"
                  display="block"
                  gutterBottom
                  sx={{ color: "text.secondary", whiteSpace: "nowrap" }}
                >
                  Jobs will be manually controlled.
                </Typography>
              </Box>
            </Box>
            <form onSubmit={handleSubmit}>
              <Box sx={{ display: "flex", mt: "50.5px", justifyContent: "flex-end" }}>
                <div style={{ display: "flex", gap: "27px", alignItems: "center" }}>
                  <Button variant="text" onClick={handleReset}>
                    Reset
                  </Button>
                  {/* <Button
                    size="large"
                    variant="contained"
                    type="submit"
                    startIcon={
                      isSaveLoading ? (
                        <CircularProgress size="1rem" sx={{ color: darkSuccess.contrast }} />
                      ) : (
                        ""
                      )
                    }
                  >
                    Save
                  </Button> */}
                  <SdButtonGroup 
                    variant="contained"
                    type="submit"
                    startIcon={
                      isSaveLoading ? (
                        <CircularProgress size="1rem" sx={{ color: darkSuccess.contrast }} />
                      ) : (
                        ""
                      )
                    }
                    label="Save"
                    handleJsonClick={() => setShowJsonPayload('save')}
                  />
                </div>
              </Box>
            </form>
          </Stack>
        </Grid>
      </Grid>
      {isUpdate && <ConfirmationBlockerDialog />}

      {showJsonPyload?.length > 0 && (
        <SdShowJsonDialog
          open={showJsonPyload?.length > 0}
          handleClose={() => setShowJsonPayload('')}
          data={[{
            ...(showJsonPyload === 'save' ? {jsonData: getPayload()} : {}),
            url: showJsonPyload === 'get' ? `/wildfly/loadJobSchedule/${jobGuid}` : "/wildfly/jobs/schedule",
            swaggerLink: showJsonPyload === 'get' ? '/wildfly/getWildflyLoadjobscheduleJobguid' : '/wildfly/putWildflyJobsSchedule'
          }]}
          handleToastOpen={handleToastOpen}
        />
      )}
    </SdPageContainer>
  );
};
