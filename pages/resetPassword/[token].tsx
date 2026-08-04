import { RESET_PASSWORD, VERIFY_RESET_TOKEN } from "@/api";
import { Alert, Backdrop, Button, TextField } from "@mui/material";
import axios, { AxiosResponse } from "axios";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, ref, string } from "yup";

const ResetPassword = ({ token }: { token: string }) => {
  const router = useRouter();
  const toastId = React.useRef<Id | null>(null);
  const [loading, setLoading] = useState<Boolean>(false);
  let formSchema = object({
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
    initialValues: { password: "", confirmPassword: "" },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      setLoading(true);
      console.log(token);

      toastId.current = toast.loading("Loading...");
      axios
        .patch(`${RESET_PASSWORD}/${token}`, values)
        .then((response: AxiosResponse) => {
          console.log("success function ran");
          toast.update(toastId.current!, {
            render: "Password reset successfully. You can now login.",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          formik.resetForm();
          setLoading(false);
          router.push("/login");
        })
        .catch((error: any) => {
          console.log(error);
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
    <>
      {token === null && (
        <Backdrop
          sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
          open={true}
          //   onClick={handleClose}
        >
          <Alert severity="error">
            <h1 className="font-bold text-lg">An error occured</h1>
            <p>Your link is invalid</p>
          </Alert>
        </Backdrop>
      )}
      <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] space-y-4 rounded shadow-stone-950 shadow-sm  p-6 text-stone-900">
        <h2 className="text-center text-2xl">Reset Password</h2>
        <div className="flex-grow bg-gray-500 h-[1px]"></div>
        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          <div className="flex flex-col space-y-4 w-96 px-2">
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
              className="btn-primary"
              variant="contained"
              type="submit"
              disabled={loading ? true : false}
            >
              Submit
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default ResetPassword;
export async function getServerSideProps(context: GetServerSidePropsContext) {
  try {
    const { params } = context!;
    // console.log(params);
    // Fetch Token
    const response: AxiosResponse = await axios.get(
      `${VERIFY_RESET_TOKEN}/${params?.token}`
    );
    console.log(response.data), " = ", params;

    return {
      props: {
        token: response.data ? response.data?.token : "", // Assuming data is an array of roles
      },
    };
  } catch (error) {
    return { props: { token: null } };
  }
}
