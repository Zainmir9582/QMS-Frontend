import { CHANGE_PASSWORD } from "@/api";
import Layout from "@/components/ui/Layout";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";

import { Button, TextField } from "@mui/material";
import { AxiosResponse } from "axios";
import { useFormik } from "formik";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, ref, string } from "yup";

const ChangePassword = () => {
  const router = useRouter();
  const axiosInstance = useAxiosAuth();
  const toastId = React.useRef<Id | null>(null);
  const [loading, setLoading] = useState<Boolean>(false);
  let formSchema = object({
    oldPassword: string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters long")
      .notOneOf(
        [ref("password")],
        "Current Password and new Password cannot be same"
      ),
    password: string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters long")
      .matches(/[a-z]/, "Password requires a letter")
      .matches(/[0-9]/, "Password requires a number")
      .matches(/[^\w]/, "Password requires a symbol"),

    confirmPassword: string()
      .oneOf([ref("password")], "Passwords must match")
      .required("Confirm Password is required"),
  });
  const formik = useFormik({
    initialValues: { oldPassword: "", password: "", confirmPassword: "" },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      setLoading(true);

      toastId.current = toast.loading("Loading...");
      console.log("i ran");
      axiosInstance
        .patch(`${CHANGE_PASSWORD}`, {
          oldPass: values.oldPassword,
          newPass: values.password,
        })
        .then((response: AxiosResponse) => {
          console.log("success function ran");
          toast.update(toastId.current!, {
            render: "Password changed successfully.",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          formik.resetForm();
          setLoading(false);
          router.push("/");
        })
        .catch((error: any) => {
          toast.update(toastId.current!, {
            render: error.response?.data?.message || error.message,
            type: "error",
            isLoading: false,
            closeOnClick: true,
          });
          setLoading(false);
        });
    },
  });

  return (
    <Layout>
      <div className="gird place-items-center max-w-fit mx-auto space-y-4 rounded shadow-stone-900 shadow-sm p-6 text-stone-900">
        <h2 className="text-center text-2xl">Change Password</h2>
        <div className=" bg-gray-500 h-[1px]"></div>
        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          <div className="flex flex-col space-y-4 w-96 px-2">
            <div className="form-control">
              <TextField
                size="small"
                id="oldPassword"
                label="Current Password*"
                variant="outlined"
                type="password"
                value={formik.values.oldPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.oldPassword &&
                  Boolean(formik.errors.oldPassword)
                }
                helperText={
                  formik.touched.oldPassword && formik.errors.oldPassword
                }
              />
            </div>
            <div className="form-control">
              <TextField
                size="small"
                id="password"
                label="Password*"
                variant="outlined"
                type="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.password && Boolean(formik.errors.password)
                }
                helperText={formik.touched.password && formik.errors.password}
              />
            </div>
            <div className="form-control">
              <TextField
                size="small"
                type="password"
                name="confirmPassword"
                label="Confirm Password*"
                variant="outlined"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.confirmPassword &&
                  Boolean(formik.errors.confirmPassword)
                }
                helperText={
                  formik.touched.confirmPassword &&
                  formik.errors.confirmPassword
                }
              />
            </div>

            <Button
              variant="contained"
              className="bg-blue-500"
              type="submit"
              disabled={loading ? true : false}
            >
              Submit
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default ChangePassword;
