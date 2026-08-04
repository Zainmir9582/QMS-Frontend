import { CITIES, PROVINCES } from "@/api";
import CustomSelect from "@/components/CustomSelect/customselect";

import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { AxiosError } from "axios";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";
import router from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { array, object, string } from "yup";
interface ProvinceProps {
  provinces: { name: string; id: string }[];
}

const Page = (props: ProvinceProps) => {
  const axiosInstance = useAxiosAuth();
  const [loading, setLoading] = useState(false);
  const toastId = React.useRef<Id | null>(null);

  let userSchema = object({
    province_id: string().required("Please select a province"),
    name: string().required("City is required"),
  });

  const formik = useFormik({
    initialValues: {
      province_id: "",
      name: "",
    },
    validationSchema: userSchema,
    onSubmit: async (values) => {
      console.log(values);
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      // Convert field values to lowercase
      const lowercaseValues = {
        province_id: values.province_id.toLowerCase(),
        name: values.name.toLowerCase().trim(),
      };
      axiosInstance
        .post(CITIES, lowercaseValues)
        .then(() => {
          toast.update(toastId.current!, {
            render: "City submitted successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          formik.resetForm();
          router.push("/cities");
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
    <Layout>
      <div className=" gird place-items-center max-w-fit mx-auto space-y-2 rounded shadow-stone-900 shadow-sm p-6 text-stone-900">
        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          <h2 className="text-center text-2xl">Add City</h2>
          <div className="flex-grow bg-gray-500 h-[1px]"></div>
          <div className="flex flex-col space-y-4 w-96 px-2">
            {/* Province List Drop Down */}
            <div>
              <CustomSelect
                label="Provinces *"
                id="province_id"
                options={props.provinces}
                value={formik.values.province_id}
                onChange={(e: SelectChangeEvent) => {
                  formik.setFieldValue("province_id", e.target.value);
                }}
                error={formik.errors.province_id}
              />
            </div>
            {/* City Name */}
            <div>
              <TextField
                size="small"
                id="name"
                label="City *"
                variant="outlined"
                className="w-full"
                sx={{ zIndex: 0 }}
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </div>
            <div className="flex justify-end space-x-3">
              {/* Cancel button */}
              <Button
                className="btn-secondary"
                type="reset"
                variant="outlined"
                disabled={loading}
                onClick={() => {
                  formik.resetForm();
                  router.push("/cities");
                }}
              >
                Cancel
              </Button>
              {/* Save button */}
              <Button
                className="btn-primary"
                type="submit"
                disabled={loading}
                variant="contained"
              >
                Save
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  if (!session?.access_token) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
  const axiosInstance = axiosWithAuth(session.access_token);
  try {
    const response = await axiosInstance.get(PROVINCES);
    return {
      props: {
        provinces: response.data,
      },
    };
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      // Handle AxiosError with response data
      console.log(error.status);
      console.error("Error response:", error.response.data);
      if (error.response.data.statusCode === 401)
        return {
          redirect: {
            destination: "/login",
            permanent: false,
          },
        };
    }
  }
  return {
    props: {
      provinces: [],
    },
  };
}
