"use client";
import { LOCATION, PROVINCE } from "@/api";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Autocomplete, Button, TextField } from "@mui/material";
import { useFormik } from "formik";
import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Id, toast } from "react-toastify";
import { number, object, string } from "yup";

interface LocationProps {
  provinces: any[];
  // Update the type according to the actual type of provinces
}

const Location: React.FC<LocationProps> = ({ provinces }) => {
  const toastId = React.useRef<Id | null>(null);

  const locationSchema = object({
    venue_name: string().required("Venue Name is required"),
    address: string().required("Address is required"),
    map_url: string()
      .url("Map URL must be a valid URL.")
      .required("Map URL is required"),
    zip_code: number(),
    description: string(),
  });

  const formik = useFormik({
    initialValues: {
      venue_name: "",
      map_url: "",
      address: "",
      zip_code: "",
      description: "",
    },
    validationSchema: locationSchema,
    onSubmit: async (values) => {
      if (!selectedProvince || !selectedCity) {
        toast.error("Please select both province and city", {
          closeOnClick: true,
          autoClose: 2000,
        });
        return;
      }

      toastId.current = toast.loading("Loading...", { autoClose: false });

      try {
        await axiosAuth.post(LOCATION, {
          ...values,
          city_id: selectedCity.id,
          province_id: selectedProvince.id,
          zip_code: +values.zip_code,
        });

        toast.update(toastId.current!, {
          render: "Data submitted successfully",
          type: "success",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
        formik.resetForm();
        setSelectedProvince(null);
        setSelectedCity(null);
        setCities([]);
      } catch (error) {
        toast.update(toastId.current!, {
          render: "An error occurred",
          type: "error",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
      }
    },
  });

  const [selectedProvince, setSelectedProvince] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [cities, setCities] = useState<any[]>([]);

  const axiosAuth = useAxiosAuth();

  useEffect(() => {
    const fetchCities = async () => {
      if (!selectedProvince) {
        setCities([]);
        return;
      }

      try {
        const response = await axiosAuth.get(
          `${PROVINCE}/${selectedProvince.id}`
        );
        setCities(response.data.cities);
      } catch (error) {
        console.error("Error occurred while fetching cities:", error);
      }
    };

    fetchCities();
  }, [selectedProvince, axiosAuth]);

  return (
    <Layout>
      <div className="flex justify-center items-center min-h-screen">
        <div
          className="space-y-4 rounded shadow-lg p-6 text-stone-900"
          style={{ width: "500px" }}
        >
          <h2 className="text-center font-bold text-blue-500 text-2xl">
            Convocation Location
          </h2>
          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col space-y-4">
              <TextField
                size="small"
                id="venue_name"
                label="Venue *"
                variant="outlined"
                value={formik.values.venue_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.venue_name && Boolean(formik.errors.venue_name)
                }
                helperText={
                  formik.touched.venue_name && formik.errors.venue_name
                }
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="address"
                label="Address *"
                variant="outlined"
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.address && Boolean(formik.errors.address)}
                helperText={formik.touched.address && formik.errors.address}
                sx={{ width: "100%" }}
              />
              <div className="flex space-x-2">
                <Autocomplete
                  disablePortal
                  id="province"
                  size="small"
                  options={provinces.map((province) => province.name)}
                  onChange={(event, province) => {
                    setSelectedProvince(
                      provinces.find((item) => item.name === province) || null
                    );
                    setSelectedCity(null);
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Province"
                      required
                      sx={{ width: "100%" }}
                    />
                  )}
                  sx={{ width: "48%" }}
                />
                <Autocomplete
                  disablePortal
                  id="city"
                  size="small"
                  value={selectedCity?.name || ""}
                  onChange={(event, city) => {
                    setSelectedCity(
                      cities.find((item) => item.name === city) || null
                    );
                  }}
                  options={cities.map((city) => city.name)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="City"
                      required
                      sx={{ width: "100%" }}
                    />
                  )}
                  sx={{ width: "48%" }}
                />
              </div>
              <TextField
                size="small"
                id="zip_code"
                label="Zip Code"
                variant="outlined"
                value={formik.values.zip_code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.zip_code && Boolean(formik.errors.zip_code)
                }
                helperText={formik.touched.zip_code && formik.errors.zip_code}
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="map_url"
                label="Map URL *"
                variant="outlined"
                value={formik.values.map_url}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.map_url && Boolean(formik.errors.map_url)}
                helperText={formik.touched.map_url && formik.errors.map_url}
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="description"
                label="Description"
                multiline
                rows={4}
                variant="outlined"
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.description &&
                  Boolean(formik.errors.description)
                }
                helperText={
                  formik.touched.description && formik.errors.description
                }
                sx={{ width: "100%" }}
              />
              <div className="flex justify-end space-x-4">
                <Link href="/locations/list">
                  <Button
                    variant="contained"
                    style={{ backgroundColor: "#CCCCCC" }}
                  >
                    Cancel
                  </Button>
                </Link>
                <Button
                  className="btn-primary"
                  variant="contained"
                  type="submit"
                >
                  Submit
                </Button>
              </div>
              {formik.status && (
                <div className="text-center text-red-500 mt-2">
                  {formik.status}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Location;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);

  if (!session?.access_token) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  try {
    const axiosInstance = axiosWithAuth(session.access_token);
    const response = await axiosInstance.get(PROVINCE);
    const provinces = response.data;

    provinces.sort((a, b) => a.name.localeCompare(b.name));

    return {
      props: {
        provinces,
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching provinces:", error);
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
};
