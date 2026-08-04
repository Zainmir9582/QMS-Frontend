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
  location: {
    id: string;
    venueName: string;
    address: string;
    province: { name: string; id: string };
    city: { name: string; id: string };
    zipCode: string;
    mapUrl: string;
    description: string;
  };
  provinces: any[];
}

const Location: React.FC<LocationProps> = ({ location, provinces }) => {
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
      venue_name: location.venueName,
      map_url: location.mapUrl,
      address: location.address,
      zip_code: location.zipCode,
      description: location.description,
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
        const response = await axiosAuth.patch(`${LOCATION}/${location.id}`, {
          ...values,
          city_id: selectedCity.id,
          province_id: selectedProvince.id,
          zip_code: +values.zip_code,
        });

        if (response.status === 200 || response.status === 201) {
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
        } else {
          toast.update(toastId.current!, {
            render: "An error occurred",
            type: "error",
            isLoading: false,
            closeOnClick: true,
            autoClose: 2000,
          });
        }
      } catch (error) {
        toast.update(toastId.current!, {
          render: "Failed to update.",
          type: "error",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
      }
    },
  });

  const [selectedProvince, setSelectedProvince] = useState<any>(
    location.province
  );
  const [selectedCity, setSelectedCity] = useState<any>(location.city);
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
            Update Location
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
                  value={selectedProvince?.name || ""}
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
    const { params } = context;
    const { locationId } = params as { locationId: any };

    const response = await axiosInstance.get(`${LOCATION}/${locationId}`);
    const locationData = await response.data;

    const provincesResponse = await axiosInstance.get(PROVINCE);
    const provincesData = await provincesResponse.data;

    return {
      props: {
        location: locationData,
        provinces: provincesData,
      },
    };
  } catch (error) {
    console.error("Error fetching location data:", error);
    return {
      notFound: true,
    };
  }
};
