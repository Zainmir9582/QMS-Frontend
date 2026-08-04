import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import PublishIcon from "@mui/icons-material/Publish";
import BlockIcon from "@mui/icons-material/Block";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Location,
  Convocation,
  DegreeProgram,
  studyProgram,
  Convocation_Location,
  Phase,
} from "@/lib/interfaces/commonInterfaces";
import { usePathname, useSearchParams } from "next/navigation";
import CustomSelectAbbreviation from "../CustomSelect/customselectabbreviation";
import { object, string } from "yup";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { useRouter } from "next/router";
import { useFormik } from "formik";
import { AxiosInstance } from "axios";
import { LOCATIONS, STUDYPROGRAMS } from "@/api";

interface Studentfilter {
  degrees: DegreeProgram[];
  convocations: Convocation[];
  phases: Phase[];
}
const StudentFilters: React.FC<Studentfilter> = ({
  convocations,
  degrees,
  phases,
}) => {
  const [open, setOpen] = React.useState(false);
  const [selectedUserId, setSeletedUserId] = useState<string>("");
  const [selectedUserEmail, setSeletedUserEmail] = useState<string>("");
  const [selectedUserName, setSeletedUserName] = useState<string>("");
  const axiosInstance = useAxiosAuth();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();
  const router = useRouter();
  const axiosAuth = useAxiosAuth();
  const [relatedStudyPrograms, setRelatedStudyPrograms] = useState<
    studyProgram[]
  >([]);
  const [relatedlocations, setRelatedLocations] = useState<
    Convocation_Location[]
  >([]);
  // const [page, setPage] = React.useState(pageData.pagedata.meta.page);

  const formik = useFormik({
    initialValues: {
      search: "",
      selectdegree: "",
      selectstudy: "",
      selectconvocation: "",
      selectlocation: "",
      selectstatus: "",
      selectblock: "",
      selectphase: "",
    },
    onSubmit: (values) => {
      console.log(values);
      const params = new URLSearchParams();

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      router.replace(`/students?${params.toString()}`);
    },
    onReset: () => {
      router.replace("/students");
    },
  });

  const handleDegreeChange = async (
    event: SelectChangeEvent,
    axiosInstance: AxiosInstance
  ) => {
    const selectedDegreeId = event.target.value;

    try {
      const response = await axiosInstance.get(
        `${STUDYPROGRAMS}/${selectedDegreeId}`
      );
      console.log(response);
      setRelatedStudyPrograms(response.data);
    } catch (error) {
      console.error("Error fetching study programs:", error);
    }
  };

  const handleConvocationChange = async (
    event: SelectChangeEvent,
    axiosInstance: AxiosInstance
  ) => {
    const selectedConvocationId = event.target.value;
    console.log(selectedConvocationId);
    try {
      const response = await axiosInstance.get(
        `${LOCATIONS}/${selectedConvocationId}`
      );
      console.log(response);
      setRelatedLocations(response.data);
    } catch (error) {
      console.error("Error fetching location:", error);
    }
  };
  return (
    <form
      className="w-full"
      onSubmit={formik.handleSubmit}
      onReset={formik.handleReset}
    >
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Typography className="font-bold">Filter and Sort</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <div className=" space-y-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 gap-y-2">
              {/* Search */}
              <TextField
                fullWidth
                id="search"
                type="text"
                placeholder="Name/Vuid/Email"
                variant="outlined"
                value={formik.values.search}
                onChange={formik.handleChange}
                size="small"
                label="Name/Vuid/Email"
              ></TextField>
              {/* Convocation */}
              <FormControl size="small" className="w-full">
                <InputLabel id="demo-select-small-label">
                  Convocation
                </InputLabel>
                <Select
                  labelId="demo-select-small-label"
                  id="convocationId"
                  size="small"
                  value={formik.values.selectconvocation}
                  label="Convocation"
                  onChange={(e: SelectChangeEvent) => {
                    formik.setFieldValue("selectconvocation", e.target.value);
                    handleConvocationChange(e, axiosInstance); // Call the function to fetch related study programs
                  }}
                  // error={formik.errors.convocationId}
                  disabled={false}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {convocations.map((convocation) => (
                    <MenuItem key={convocation.id} value={convocation.id}>
                      {convocation.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {/* Location */}
              <FormControl
                size="small"
                className="w-full"
                disabled={!formik.values.selectconvocation}
              >
                <InputLabel id="demo-select-small-label">Location</InputLabel>
                <Select
                  size="small"
                  labelId="demo-select-small-label"
                  id="locationId"
                  value={formik.values.selectlocation}
                  label="Location"
                  onChange={(e: SelectChangeEvent) => {
                    formik.setFieldValue("selectlocation", e.target.value);
                  }}
                >
                  <MenuItem key={Math.random()} value="">
                    <em>None</em>
                  </MenuItem>
                  {relatedlocations.map((location) => (
                    <MenuItem
                      key={location.location.id}
                      value={location.location.id}
                    >
                      <em>{location.location.venueName}</em>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 gap-y-2">
              {/* Degree Program */}
              <CustomSelectAbbreviation
                label="Degree Program"
                id="degreeprogramId"
                options={degrees}
                value={formik.values.selectdegree}
                onChange={(e: SelectChangeEvent) => {
                  formik.setFieldValue("selectdegree", e.target.value);
                  handleDegreeChange(e, axiosInstance); // Call the function to fetch related study programs
                }}
                disabled={false}
              />
              {/* Study Program */}
              <CustomSelectAbbreviation
                label="Study Program"
                id="studyprogramId"
                options={relatedStudyPrograms}
                value={formik.values.selectstudy || ""}
                disabled={!formik.values.selectdegree}
                onChange={(e: SelectChangeEvent) => {
                  formik.setFieldValue("selectstudy", e.target.value);
                }}
              />
              {/* Status */}
              <FormControl size="small" className="w-full">
                <InputLabel id="demo-select-small-label">Status</InputLabel>
                <Select
                  size="small"
                  labelId="demo-select-small-label"
                  id="status"
                  value={formik.values.selectstatus}
                  label="Status"
                  onChange={(event: SelectChangeEvent) => {
                    formik.setFieldValue("selectstatus", event.target.value);
                  }}
                >
                  <MenuItem key={Math.random()} value="">
                    <em>None</em>
                  </MenuItem>

                  <MenuItem key={Math.random()} value={"true"}>
                    {"Active"}
                  </MenuItem>
                  <MenuItem key={Math.random()} value={"false"}>
                    {"InActive"}
                  </MenuItem>
                </Select>
              </FormControl>

              {/* Blocked */}
              <FormControl size="small" className="w-full">
                <InputLabel id="demo-select-small-label">
                  Blocekd Status
                </InputLabel>
                <Select
                  size="small"
                  labelId="demo-select-small-label"
                  id="blocked"
                  value={formik.values.selectblock}
                  label="Blocked Status"
                  onChange={(event: SelectChangeEvent) => {
                    formik.setFieldValue("selectblock", event.target.value);
                  }}
                >
                  <MenuItem key={Math.random()} value="">
                    <em>None</em>
                  </MenuItem>

                  <MenuItem key={Math.random()} value={"true"}>
                    {"Blocked"}
                  </MenuItem>
                  <MenuItem key={Math.random()} value={"false"}>
                    {"unBlocked"}
                  </MenuItem>
                </Select>
              </FormControl>
              {/* Phase */}
              <FormControl size="small" className="w-full">
                <InputLabel id="demo-select-small-label">Phases</InputLabel>
                <Select
                  labelId="demo-select-small-label"
                  id="phaseId"
                  size="small"
                  value={formik.values.selectphase}
                  label="Phases"
                  onChange={(e: SelectChangeEvent) => {
                    formik.setFieldValue("selectphase", e.target.value);
                    handleConvocationChange(e, axiosInstance); // Call the function to fetch related study programs
                  }}
                  // error={formik.errors.convocationId}
                  disabled={false}
                >
                  <MenuItem value="">
                    <em>None</em>
                  </MenuItem>
                  {phases.map((phase) => (
                    <MenuItem key={phase.id} value={phase.id}>
                      {phase.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </div>
          {/* Filters Buttons */}
          <div className="flex items-end justify-end space-x-4">
            <Button variant="contained" className="btn-primary" type="submit">
              Apply
            </Button>
            <Button className="btn-secondary" variant="outlined" type="reset">
              Reset
            </Button>
          </div>
        </AccordionDetails>
      </Accordion>
    </form>
  );
};

export default StudentFilters;
