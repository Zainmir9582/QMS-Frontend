import { FORGOT_PASSWORD } from "@/api";
import { Button, TextField } from "@mui/material";
import axios, { AxiosResponse } from "axios";
import { useFormik } from "formik";
import Link from "next/link";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";

const ForgotPassword = () => {
  const [loading, setLoading] = useState<Boolean>(false);
  const toastId = React.useRef<Id | null>(null);
  let formSchema = object({
    email: string()
      .required("Email is required")
      .email("Please enter a valid email"),
  });
  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      axios
        .post(FORGOT_PASSWORD, values)
        .then((res: AxiosResponse) => {
          toast.update(toastId.current!, {
            render: res.data.message,
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          formik.resetForm();
          setLoading(false);
        })
        .catch((error: any) => {
          console.log(error);
          toast.update(toastId.current!, {
            render: error.response?.data?.message,
            type: "error",
            isLoading: false,
            closeOnClick: true,
          });
          setLoading(false);
        });
    },
  });
  return (
    <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] space-y-4 rounded shadow-stone-950 shadow-sm  p-6 text-stone-900">
      <h2 className="text-center text-2xl">Forgot Password</h2>
      <div className="flex-grow bg-gray-500 h-[1px]"></div>
      <form className="space-y-4" onSubmit={formik.handleSubmit}>
        <div className="flex flex-col space-y-4 w-96 px-2">
          <div className="form-control">
            <TextField
              size="small"
              id="email"
              label="Email *"
              variant="outlined"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
          </div>

          <div className="flex space-x-3 justify-end items-center">
            <Button
              className="btn-secondary"
              variant="outlined"
              disabled={loading ? true : false}
            >
              <Link href={"/login"}>Cancel</Link>
            </Button>
            <Button
              className="btn-primary"
              variant="outlined"
              type="submit"
              disabled={loading ? true : false}
            >
              Send Link
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
