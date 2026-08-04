import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import * as React from "react";
import { Button, TextField } from "@mui/material";
import Link from "next/link";
import Layout from "./ui/Layout";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";
import { useFormik } from "formik";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import dayjs from "dayjs";
import * as Yup from "yup";
import { CONVOCATIONS } from "@/api";

interface ConvocationProps {
  title: any[];
}

const AddConvocation: React.FC<ConvocationProps> = (params) => {
  const toastId = React.useRef<Id | null>(null);
  const axiosInstance = useAxiosAuth();

  let locationSchema = object({
    title: string().required("Title is required"),
    start_date: Yup.date().required(),
    application_deadline: Yup.date().required(),
  });

  const formik = useFormik({
    initialValues: {
      title: "",
      start_date: new Date(Date.now()),
      application_deadline: new Date(Date.now()),
      is_active: false,
    },

    validationSchema: locationSchema,
    onSubmit: (values) => {
      const currentDate = new Date(); // Get the current date

      // Check if the start_date is before the current date
      if (values.start_date < currentDate) {
        toast.error("Convocation date cannot be in the past", {
          closeOnClick: true,
          autoClose: 2000,
        });
        return; // Exit the function if validation fails
      }
      if (values.application_deadline < currentDate) {
        toast.error("Application deadline cannot be in the past", {
          closeOnClick: true,
          autoClose: 2000,
        });
        return; // Exit the function if validation fails
      }
      if (values.application_deadline < values.start_date) {
        toast.error("Application deadline cannot be before convocation date", {
          closeOnClick: true,
          autoClose: 2000,
        });
        return; // Exit the function if validation fails
      }

      // Proceed with form submission if validation passes
      console.log(values);
      console.log("form submitted");
      formik.resetForm();
      toastId.current = toast.loading("Loading...", { autoClose: false });
      const response = axiosInstance
        .post(CONVOCATIONS, {
          ...values,
        })
        .then(() => {
          toast.update(toastId.current!, {
            render: "Data submitted successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
            autoClose: 2000,
          });
          formik.resetForm();
        })
        .catch((error: any) => {
          console.log(error);
          toast.update(toastId.current!, {
            render: "An error occurred",
            type: "error",
            isLoading: false,
            closeOnClick: true,
            autoClose: 2000,
          });
        });
    },
  });
  return (
    <Layout>
      <div className="flex justify-center items-center min-h-screen">
        <form
          className="px-4 pt-6 pb-8 mt-4 mb-4 border border-gray-200 w-full md:w-1/2 lg:w-1/3"
          onSubmit={formik.handleSubmit}
        >
          <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
            Add Convocation
          </h2>

          <div className="flex flex-wrap -mx-3 mb-4 mt-8">
            <div className="w-full px-3 mb-6">
              <TextField
                className="w-full"
                id="title"
                label="Title *"
                variant="outlined"
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.title && Boolean(formik.errors.title)}
                helperText={formik.touched.title && formik.errors.title}
              />
            </div>
          </div>

          <div className="flex flex-wrap -mx-3 mb-6">
            <div className="w-full px-3 mb-6 md:w-1/2">
              <label
                className="block tracking-wide text-black text-s mb-2"
                htmlFor="grid-email"
              >
                Convoction Duration (From) *
              </label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  className="w-full"
                  value={dayjs(formik.values.start_date)}
                  onChange={(date) => {
                    formik.setFieldValue("start_date", dayjs(date).toDate());
                    console.log(dayjs(date).toDate());
                  }}
                  onError={(error, value) => {
                    console.log(error, value);
                  }}
                  minDate={dayjs(new Date(Date.now()))}
                />
                <p className="text-red-500 text-sm">
                  {formik.touched.start_date &&
                    Boolean(formik.errors.start_date)}
                </p>
              </LocalizationProvider>
            </div>
            <div className="w-full px-3 md:w-1/2">
              <label
                className="block tracking-wide text-black text-s mb-2"
                htmlFor="grid-phone"
              >
                Convoction Duration (To) *
              </label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  className="w-full"
                  value={dayjs(formik.values.application_deadline)}
                  onChange={(date) => {
                    formik.setFieldValue(
                      "application_deadline",
                      dayjs(date).toDate()
                    );
                    console.log(dayjs(date).toDate());
                  }}
                  onError={(error, value) => {
                    console.log(error, value);
                  }}
                  minDate={dayjs(new Date(Date.now()))}
                />
                <p className="text-red-500 text-sm">
                  {formik.touched.application_deadline &&
                    Boolean(formik.errors.application_deadline)}
                </p>
              </LocalizationProvider>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link href="/convocations">
              <Button
                className="btn-primary"
                variant="contained"
                style={{ backgroundColor: "#CCCCCC" }}
              >
                Cancel
              </Button>
            </Link>
            <Button className="btn-primary" variant="contained" type="submit">
              Submit
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};
export default AddConvocation;
