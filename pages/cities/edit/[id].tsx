import { CITIES, PROVINCES } from "@/api";
import CustomSelect from "@/components/CustomSelect/customselect";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { City, Province } from "@/lib/interfaces/commonInterfaces";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { getSession, useSession } from "next-auth/react";
import router from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";

interface CityProps {
  city: City;
  provinces: Province[];
}
const Edit = (props: CityProps) => {
  const axiosInstance = useAxiosAuth();
  const session = useSession();
  // handle provinces select
  const [province, setProvince] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const toastId = React.useRef<Id | null>(null);
  let userSchema = object({
    province_id: string().required("Please select a province"),
    name: string().required("City is required"),
  });

  const formik = useFormik({
    initialValues: {
      province_id: props.city.province.id,
      name: props.city.name,
    },
    validationSchema: userSchema,
    onSubmit: async (values) => {
      console.log(values);
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      const lowercaseValues = {
        province_id: values.province_id.toLowerCase(),
        name: values.name.toLowerCase().trim(),
      };
      axiosWithAuth(session.data?.access_token)
        .patch(`${CITIES}/${router.query.id}`, lowercaseValues)
        .then((res) => {
          toast.update(toastId.current!, {
            render: "City updated successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          setLoading(false);
          router.push("/cities");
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
          <h2 className="text-center text-2xl">Update City</h2>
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
              {/* Save Button */}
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

export default Edit;
export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  const id = context.params?.id;

  if (!session?.access_token) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
  const axiosInstance = axiosWithAuth(session.access_token);
  const cityResponse = await axiosInstance.get(`${CITIES}/${id}`);
  const provincesResponse = await axiosInstance.get(`${PROVINCES}`);
  return {
    props: {
      city: cityResponse.data,
      provinces: provincesResponse.data,
    },
  };
}
