"use client";

import React, { useEffect } from "react";
import { Autocomplete, Button, Link, TextField, useTheme } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Layout from "@/components/ui/Layout";
import * as Yup from "yup";
import { BASE_URL, INVITE_STAFF, LOCATION } from "@/api";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { useFormik } from "formik";
import { useParams } from "next/navigation";
import { Id, toast } from "react-toastify";
import dayjs from "dayjs";
import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";

interface ConvocationProps {
  convocation: {
    id: string;
    start_date: Date;
    application_deadline: Date;
    convocation: {
      title: string;
    };
    location: {
      venueName: string;
    };
    participants: {
      id: string;
      staff: {
        id: string;
        name: string;
        department: {
          name: string;
        };
      };
    }[];
  };
  session: any;
}
const UpdateAssignLocation: React.FC<ConvocationProps> = ({
  convocation,
  session,
}) => {
  const toastId = React.useRef<Id | null>(null);
  const params = useParams();
  const [locations, setLocations] = React.useState<any[]>([]);
  const [guests, setGuests] = React.useState<any[]>([]);

  useEffect(() => {
    async function getLocations() {
      try {
        const axiosInstance = axiosWithAuth(session.access_token);
        const response = await axiosInstance.get(`${LOCATION}`);
        const data = response.data;
        setLocations(data);
      } catch (error) {
        console.error("Error occurred while fetching locations:", error);
      }
    }
    getLocations();
  }, [session]);

  useEffect(() => {
    async function getGuests() {
      try {
        const axiosInstance = axiosWithAuth(session.access_token);
        const response = await axiosInstance.get(
          `${BASE_URL}/staff/roles/guest`
        );
        const data = response.data;
        setGuests(data);
      } catch (error) {
        console.error("Error occurred while fetching guests:", error);
      }
    }
    getGuests();
  }, [session]);

  const formik = useFormik({
    initialValues: {
      location_id: convocation.location.id,
      start_date: new Date(convocation.start_date),
      application_deadline: new Date(convocation.application_deadline),
      staff: convocation.staff.id,
    },
    validationSchema: Yup.object({
      location_id: Yup.string().required("Venue is required"),
      start_date: Yup.date().required("Convocation date is required"),
      application_deadline: Yup.date().required(
        "Registration closed date is required"
      ),
      staff: Yup.string().required("Guest of honor is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const currentDate = new Date();
        if (values.start_date < currentDate) {
          toast.error("Convocation date cannot be in the past", {
            closeOnClick: true,
            autoClose: 2000,
          });
          return;
        }
        if (values.application_deadline < currentDate) {
          toast.error("Application deadline cannot be in the past", {
            closeOnClick: true,
            autoClose: 2000,
          });
          return;
        }
        if (values.application_deadline < values.start_date) {
          toast.error(
            "Application deadline cannot be before convocation date",
            {
              closeOnClick: true,
              autoClose: 2000,
            }
          );
          return;
        }

        toastId.current = toast.loading("Loading...", { autoClose: false });

        const axiosInstance = axiosWithAuth(session.access_token);
        await axiosInstance.put(
          `${BASE_URL}/convocation/convocationlocation/${params.convocationLocationId}`,
          values
        );

        toast.update(toastId.current!, {
          render: "Data submitted successfully",
          type: "success",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
        formik.resetForm();
      } catch (error) {
        console.error("Error:", error);
        toast.update(toastId.current!, {
          render: "Guest is already assigend to particular location",
          type: "error",
          isLoading: false,
          closeOnClick: true,
          autoClose: 2000,
        });
      } finally {
        setSubmitting(false);
      }
    },
  });
  console.log(formik.values, convocation, guests);
  return (
    <Layout>
      <div className="flex justify-center items-center min-h-screen">
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col justify-center items-center border border-gray-200 w-full max-w-lg p-8"
        >
          <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
            Update Convocation Location
          </h2>
          <div className="mb-4 w-full">
            <Autocomplete
              disablePortal
              id="location_id"
              options={locations.map((item: any) => item.venueName)}
              value={
                locations.find(
                  (item: any) => item.id === formik.values.location_id
                )?.venueName
              }
              defaultValue={convocation.location.venueName}
              onChange={(event, location) => {
                formik.setFieldValue(
                  "location_id",
                  locations.find((item: any) => item.venueName === location)?.id
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Venue*"
                  error={
                    formik.touched.location_id &&
                    Boolean(formik.errors.location_id)
                  }
                  helperText={
                    formik.touched.location_id && formik.errors.location_id
                  }
                />
              )}
            />
          </div>
          <div className="w-full mb-4 flex justify-between space-x-4">
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Activity Start From"
                value={dayjs(formik.values.start_date)}
                onChange={(date) => {
                  formik.setFieldValue("start_date", dayjs(date).toDate());
                }}
                minDate={dayjs(new Date(Date.now()))}
              />
              <p className="text-red-500 text-sm">
                {formik.touched.start_date && Boolean(formik.errors.start_date)}
              </p>
            </LocalizationProvider>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Activity Ended On"
                value={dayjs(formik.values.application_deadline)}
                onChange={(date) => {
                  formik.setFieldValue(
                    "application_deadline",
                    dayjs(date).toDate()
                  );
                }}
                minDate={dayjs(new Date(Date.now()))}
              />
              <p className="text-red-500 text-sm">
                {formik.touched.application_deadline &&
                  Boolean(formik.errors.application_deadline)}
              </p>
            </LocalizationProvider>
          </div>
          <div className="mb-4 w-full">
            <Autocomplete
              disablePortal
              id="staff"
              options={guests.map((guest: any) => guest.name)}
              value={
                guests.find((item: any) => item.id === formik.values.staff)
                  ?.name
              }
              defaultValue={convocation.staff.name}
              onChange={(event, guest) => {
                formik.setFieldValue(
                  "staff",
                  guests.find((item: any) => item.name === guest)?.id
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Guest of Honor*"
                  error={formik.touched.staff && Boolean(formik.errors.staff)}
                  helperText={formik.touched.staff && formik.errors.staff}
                />
              )}
            />
          </div>
          <div className="flex justify-end space-x-4 w-full">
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

export default UpdateAssignLocation;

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
    const convocationLocationId = params?.convocationLocationId;

    const response = await axiosInstance.get(
      `${INVITE_STAFF}/${convocationLocationId}`
    );

    const convocationData = await response.data;

    return {
      props: {
        convocation: {
          ...convocationData,
          participants: convocationData.participants || [],
        },
        session: session,
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching location:", error);
    return {
      props: {
        session: null,
      },
    };
  }
};
