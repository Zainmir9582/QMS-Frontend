import React from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Autocomplete,
  Link,
  Modal,
  backdropClasses,
  Dialog,
  DialogProps,
} from "@mui/material";
import Layout from "@/components/ui/Layout";
import { Id, toast, ToastContainer } from "react-toastify";
import { Student } from "@/lib/interfaces/commonInterfaces";
import { useFormik } from "formik";
import * as Yup from "yup";
import { GENERATE_TOKEN } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { AxiosError } from "axios";
interface Props extends DialogProps {
  student?: Student;
  token?: number;
}

const StudentInformationForm = (props: Props) => {
  const toastId = React.useRef<Id | null>(null);
  const useAuth = useAxiosAuth();
  const validationSchema = Yup.object({
    isVerified: Yup.number().required("Verification Status is required"),
    description: Yup.string(),
  });
  const formik = useFormik({
    initialValues: {
      isVerified: 0,
      description: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      console.log(values);
      toastId.current = toast.info("Updating token");
      try {
        const response = await useAuth.patch(`${GENERATE_TOKEN}`, {
          token_number: props.token,
          isVerified: +values.isVerified,
          description: values.description,
        });

        toastId.current = toast.success("Token Updated");
      } catch (e) {
        console.log(e);
        if (e instanceof AxiosError) {
          toastId.current = e.response?.data.message
            ? toast.error(e.response?.data.message)
            : toast.error("An error occured");
        }
      }
    },
  });

  console.log(props);
  return (
    <Dialog open={props.open} onClose={props.onClose}>
      {props.student && (
        <Box>
          <div className="flex justify-center items-center min-h-screen ">
            <form
              onSubmit={formik.handleSubmit}
              className="px-4 pt-6 pb-20 mt-4 mb-4 border border-gray-200 max-w-md mx-auto"
              style={{ position: "relative" }} // Set position relative for the form
            >
              <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
                Student Attendance
              </h2>
              <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
                Token: {props.token}
              </h2>

              <div className="mb-4">
                <p>
                  <span className="font-bold">Name :</span> {props.student.name}
                </p>
                <p>
                  <span className="font-bold">VUID : </span>
                  {props.student.vuid}
                </p>
                <p>
                  <span className="font-bold">CNIC : </span>
                  {props.student.cnic}
                </p>
                <p>
                  <span className="font-bold">Email ID : </span>
                  {props.student.email}
                </p>
                <p>
                  <span className="font-bold">Phone Number : </span>
                  {props.student.phone}
                </p>
                <p>
                  <span className="font-bold">Degree Program : </span>
                  {props.student.degree.abbreviation}
                </p>
                <p>
                  <span className="font-bold">Study Program : </span>

                  {props.student.studyProgram.title}
                </p>
                <p>
                  <span className="font-bold">Convocation : </span>
                  {props.student.convocation.title +
                    ", " +
                    props.student.location.venueName}
                </p>
              </div>
              <FormControl sx={{ width: "90%", mt: 4, ml: 1 }}>
                <InputLabel id="verification-status-label">
                  Verification Status
                </InputLabel>
                <Select
                  labelId="verification-status-label"
                  id="isVerified"
                  value={formik.values.isVerified}
                  onChange={(e) => {
                    // Handle the change event here
                    formik.setFieldValue("isVerified", e.target.value);
                  }}
                  label="Verification Status"
                >
                  <MenuItem value={1}>Verified</MenuItem>
                  <MenuItem value={0}>Not Verified</MenuItem>
                </Select>
              </FormControl>
              <TextField
                size="small"
                id="Reason"
                label="Reason"
                multiline
                rows={4}
                sx={{ width: "90%", mt: 4, ml: 1 }}
              />

              <Box
                sx={{
                  position: "absolute",
                  right: 10,
                  bottom: 10, // Keep buttons within the form
                }}
              >
                <Button
                  className="btn-primary"
                  variant="contained"
                  type="submit"
                >
                  Submit
                </Button>
              </Box>
            </form>
          </div>
        </Box>
      )}
    </Dialog>
  );
};

export default StudentInformationForm;
