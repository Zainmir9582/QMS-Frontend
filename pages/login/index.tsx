import { CHECK_AUTH, LOGIN } from "@/api";
import { axiosWithAuth } from "@/lib/axiosAuth";

import useAxiosAuth, { axiosAuth } from "@/lib/hooks/useAxiosAuth";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Button, IconButton, InputAdornment, TextField } from "@mui/material";
import axios, { AxiosResponse } from "axios";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { getSession, signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";

function Login() {
  const router = useRouter();
  const axiosAuth = useAxiosAuth();
  const toastId = React.useRef<Id | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  let formSchema = object({
    email: string()
      .required("Email is required")
      .email("Please enter a valid email"),
    password: string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters long"),
  });
  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      // Loading State
      setIsLoading(true);
      toastId.current = toast.loading("Loading...");
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      // Handling Successful Login
      if (res?.ok) {
        toast.update(toastId.current!, {
          render: "Login successful",
          type: "success",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
        formik.resetForm();
        setIsLoading(false);
        router.push("/users");
      }
      // Handling Errors
      else {
        toast.update(toastId.current!, {
          render: res?.error || "An Error occured",
          type: "error",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
        setIsLoading(false);
      }
    },
  });

  // To handle show hide password icon event
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">

      {/* Form component */}
      <div className="max-w-md w-full space-y-8 border-solid border shadow-lg">
        {/* Form title */}
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Login</h2>
        </div>
        {/* form */}
        <form className="mt-8 space-y-2 mx-2" onSubmit={formik.handleSubmit}>
          {/* email control */}
          <div className="form-control">
            <TextField
              size="small"
              id="email"
              label="Email *"
              variant="outlined"
              placeholder="john.doe@mail.com"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
          </div>
              
          <div className="form-control">
          <TextField
              size="small"
              id="password"
              label="Password *"
              variant="outlined"
              placeholder="xxxxxxxx"
              type={showPassword ? "text" : "password"}
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={handleClickShowPassword}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </div>

          <div className="form-control">
            <Link
                href="/forgotPassword"
                className="text-sm underline text-gray-700 hover:text-gray-900 text-right"
            >
                Forgot Password?
            </Link>          
          </div>    

          <div  className="form-control pb-6">
            <Button
              className="btn-primary"
              variant="contained"
              type="submit"
              disabled={isLoading}
            >
              Login
            </Button>
         </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
export async function getServerSideProps(context: GetServerSidePropsContext) {
  try {
    const session = await getSession(context);
    const token = session?.access_token;
    // If no token in session do not redirect user
    if (!token) {
      return {
        props: {},
      };
    }

    const axiosInstance = axiosWithAuth(token);
    const response = await axiosInstance.get(CHECK_AUTH);

    if (response.data.isAuthenticated) {
      // if user is authenticated redirect the user
      return {
        redirect: {
          destination: "/users",
          permanent: false,
        },
      };
    }
  } catch (error) {
    // console.error("Error checking authentication:", error);
    // If there is not session
    return {
      props: {},
    };
  }

  return {
    props: {},
  };
}
