import React, { useState } from "react";
import Layout from "./ui/Layout";
import { Button, Link, TextField } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";
import { useFormik } from "formik";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import * as Yup from "yup";
import { BASE_URL } from "@/api";

interface ConvocationProps {
  convocationData: {
    id: any;
    title: string;
    start_date: Date;
    application_deadline: Date;
    is_active: boolean;
    // Add other properties as needed
  };
}

const UpdateConvocation: React.FC<ConvocationProps> = ({ convocationData }) => {
  const toastId = React.useRef<Id | null>(null);
  const axiosInstance = useAxiosAuth();
  let locationSchema = object({
    title: string().required("Title is required"),
    start_date: Yup.date().required(),
    application_deadline: Yup.date().required(),
  });

  const formik = useFormik({
    initialValues: {
      title: convocationData.title,
      start_date: convocationData.start_date,
      application_deadline: convocationData.application_deadline,
      is_active: convocationData.is_active,
    },
    validationSchema: locationSchema,
    onSubmit: (values: any) => {
      console.log(values);
      console.log("form submitted");
      const currentDate = new Date(Date.now()); // Get the current date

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
        return;
      }

      if (values.application_deadline < values.start_date) {
        toast.error("Application deadline cannot be before convocation date", {
          closeOnClick: true,
          autoClose: 2000,
        });
        return; // Exit the function if validation fails
      }

      toastId.current = toast.loading("Loading...", { autoClose: false });
      const response = axiosInstance
        .put(`${BASE_URL}/convocation/${convocationData.id}`, {
          ...values,
        })
        .then(() => {
          toast.update(toastId.current!, {
            render: "Data updated successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
            autoClose: 2000,
          });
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
          className="px-4 pt-6 pb-8 mt-4 mb-4 border border-gray-200 w-100 "
          onSubmit={formik.handleSubmit}
        >
          <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
            Update Convocation
          </h2>

          <div className="flex flex-wrap -mx-3 mb-4 mt-8">
            <div className="w-full px-3 mb-6 md:mb-0">
              <TextField
                className="flex flex-col place-content-center space-y-1 w-full"
                id="title"
                label=" Title *"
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
            <div className="w-full md:w-1/2 px-3 mb-6 md:mb-0">
              <label
                className="block tracking-wide text-black text-s mb-2"
                htmlFor="grid-email"
              >
               Convoction Duration (From) *
              </label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  className="w-60"
                  value={dayjs(formik.values.start_date)}
                  onChange={(date) => {
                    formik.setFieldValue("start_date", dayjs(date).toDate());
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

            <div className="w-full md:w-1/2 px-3">
              <label
                className="block tracking-wide text-black text-s mb-2"
                htmlFor="grid-phone"
              >
               Convoction Duration (To) *
              </label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  className="w-60"
                  value={dayjs(formik.values.application_deadline)}
                  onChange={(date) => {
                    formik.setFieldValue(
                      "application_deadline",
                      dayjs(date).toDate()
                    );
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
          <div>
            <label htmlFor="is_active">
              Status :{" "}
              <strong>{formik.values.is_active ? "Open" : "Close"}</strong>
            </label>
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
              Update
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default UpdateConvocation;
