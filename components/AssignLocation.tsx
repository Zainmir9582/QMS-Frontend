"use client";
// import React, { useEffect } from "react";
// import {
//   Autocomplete,
//   Button,
//   Link,
//   SelectChangeEvent,
//   TextField,
//   useTheme,
// } from "@mui/material";
// import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
// import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
// import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
// import Layout from "@/components/ui/Layout";
// import * as Yup from "yup";
// import { BASE_URL, LOCATION } from "@/api";
// import { axiosWithAuth } from "@/lib/axiosAuth";
// import { useFormik } from "formik";
// import { useParams } from "next/navigation";
// import { Id, toast } from "react-toastify";
// import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
// import dayjs from "dayjs";

// const ITEM_HEIGHT = 48;
// const ITEM_PADDING_TOP = 8;
// const MenuProps = {
//   PaperProps: {
//     style: {
//       maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
//       width: 250,
//     },
//   },
// };

// interface ConvocationProps {
//   convocationData: {
//     id: any;
//     title: string;
//     start_date: Date;
//     application_deadline: Date;
//     is_active: boolean;
//     // Add other properties as needed
//   };
// }

// const AssignLocation: React.FC<ConvocationProps> = ({
//   convocationData,
//   session,
// }) => {
//   const toastId = React.useRef<Id | null>(null);

//   const theme = useTheme();
//   const params = useParams();
//   const [personName, setPersonName] = React.useState<string[]>([]);
//   const [locations, setLocations] = React.useState<any>([]);
//   const [selectedLocation, setSelectedLocation] = React.useState<any>(null);
//   const [guests, setGuests] = React.useState<any>([]);
//   const [selectedGuest, setSelectedGuest] = React.useState<any>(null);

//   useEffect(() => {
//     async function getLocations() {
//       try {
//         const axiosInstance = axiosWithAuth(session.access_token);
//         const response = await axiosInstance.get(`${LOCATION}`);
//         const data = response.data;
//         console.log(data);
//         setLocations(data);
//         console.log(locations);
//       } catch (error) {
//         console.error("Error occurred while fetching locations:", error);
//       }
//     }
//     getLocations();
//   }, [session]);

//   useEffect(() => {
//     async function getGuests() {
//       try {
//         const axiosInstance = axiosWithAuth(session.access_token);
//         const response = await axiosInstance.get(
//           `${BASE_URL}/staff/roles/guest`
//         );
//         const data = response.data;
//         console.log(data);
//         setGuests(data);
//         console.log(locations);
//       } catch (error) {
//         console.error("Error occurred while fetching locations:", error);
//       }
//     }
//     getGuests();
//   }, [session]);
//   const handleChange = (event: SelectChangeEvent<typeof personName>) => {
//     const {
//       target: { value },
//     } = event;
//     setPersonName(
//       // On autofill we get a stringified value.
//       typeof value === "string" ? value.split(",") : value
//     );
//   };

//   const formik = useFormik({
//     initialValues: {
//       location_id: "",
//       start_date: new Date(Date.now()),
//       application_deadline: new Date(Date.now()),
//       staff: "",
//     },
//     validationSchema: Yup.object({
//       location_id: Yup.string().required("Venue is required"),
//       start_date: Yup.date().required("Convocation date is required"),
//       application_deadline: Yup.date().required(
//         "Registration closed date is required"
//       ),
//       staff: Yup.string().required("Guest of honor is required"),
//     }),
//     onSubmit: async (values) => {
//       try {
//         const currentDate = new Date();
//         console.log(values);
//         console.log("form submitted");
      
      
//         if (values.start_date < currentDate) {
//           toast.error("Convocation date cannot be in the past", {
//             closeOnClick: true,
//             autoClose: 2000,
//           });
//           return; // Exit the function if validation fails
//         }
//         if (values.application_deadline < currentDate) {
//           toast.error("Application deadline cannot be in the past", {
//             closeOnClick: true,
//             autoClose: 2000,
//           });
//           return; // Exit the function if validation fails
//         }
//         if (values.application_deadline < values.start_date) {
//           toast.error("Application deadline cannot be before convocation date", {
//             closeOnClick: true,
//             autoClose: 2000,
//           });
//           return; // Exit the function if validation fails
//         }
  

//         toastId.current = toast.loading("Loading...", { autoClose: false });

//         // Example of calling an API using axiosWithAuth
//         const axiosInstance = axiosWithAuth(session.access_token);
//         const response = await axiosInstance
//           .put(
//             `${BASE_URL}/convocation/location/${params.convocationLocationId}`,
//             values
//           )
//           .then(() => {
//             toast.update(toastId.current!, {
//               render: "Data submitted successfully",
//               type: "success",
//               isLoading: false,
//               closeOnClick: true,
//               autoClose: 2000,
//             });
//             formik.resetForm();
//           })
//           .catch((error: any) => {
//             console.log(error);
//             toast.update(toastId.current!, {
//               render: "An error occurred",
//               type: "error",
//               isLoading: false,
//               closeOnClick: true,
//               autoClose: 2000,
//             });
//           });
//       } catch (error) {
//         console.error("Error:", error);
//       } finally {
//         setSubmitting(false);
//       }
//     },
//   });
//   console.log(formik.errors);

//   return (
//     <Layout>
//       <div className="flex justify-center items-center min-h-screen">
//         <form
//           onSubmit={formik.handleSubmit}
//           className="flex flex-col justify-center items-center border border-gray-200 w-full max-w-lg p-8"
//         >
//           <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
//             Convocation Location
//           </h2>
//           <div className="mb-4 w-full">
//             <Autocomplete
//               disablePortal
              
//               id="location_id"
//               options={locations.map((item: any) => item.venueName)}
//               onChange={(event, location) => {
//                 // setSelectedLocation(
//                 //   locations.find((item: any) => {
//                 //     return item.venueName === location;
//                 //   })?.id
//                 // );
//                 console.log(formik.values.location_id);
//                 formik.setFieldValue(
//                   "location_id",

//                   locations.find((item: any) => item.venueName === location)?.id
//                 );
//               }}
//               renderInput={(params) => <TextField {...params} label="Venue*" />}
//             />
//           </div>
//           <div className="w-full mb-4 flex justify-between space-x-4">
//             <LocalizationProvider dateAdapter={AdapterDayjs}>
//               <DateTimePicker
//                 label="Convocation Date"
//                 value={dayjs(formik.values.start_date)}
//                 onChange={(date) => {
//                   formik.setFieldValue("start_date", dayjs(date).toDate());
//                   console.log(dayjs(date).toDate());
//                 }} // Using formik.handleChange as the event handler
//                 onError={(error, value) => {
//                   console.log(error, value);
//                 }}
//                 minDate={dayjs(new Date(Date.now()))}
//               />
//               <p className="text-red-500 text-sm">
//                 {formik.touched.start_date && Boolean(formik.errors.start_date)}
//               </p>
//             </LocalizationProvider>
//             <LocalizationProvider dateAdapter={AdapterDayjs}>
//               <DateTimePicker
//                 label="Registration Closed on"
//                 value={dayjs(formik.values.application_deadline)}
//                 onChange={(date) => {
//                   formik.setFieldValue(
//                     "application_deadline",
//                     dayjs(date).toDate()
//                   );
//                   console.log(dayjs(date).toDate());
//                 }} // Using formik.handleChange as the event handler
//                 onError={(error, value) => {
//                   console.log(error, value);
//                 }}
//                 minDate={dayjs(new Date(Date.now()))}
//               />
//               <p className="text-red-500 text-sm">
//                 {formik.touched.application_deadline &&
//                   Boolean(formik.errors.application_deadline)}
//               </p>
//             </LocalizationProvider>
//           </div>
//           <div className="mb-4 w-full">
//             <Autocomplete
//               disablePortal
//               id="staff"
//               options={guests.map((guest: any) => (guest as any).name)}
//               onChange={(event, guest) => {
//                 formik.setFieldValue(
//                   "staff",

//                   guests.find((item: any) => item.name === guest)?.id
//                 );
//               }}
//               renderInput={(params) => (
//                 <TextField {...params} label="Guest of Honor" />
//               )}
//             />
//           </div>
//           <div className="flex justify-end space-x-4 w-full">
//             <Link href="/convocations">
//               {" "}
//               <Button
//                 className="btn-primary"
//                 variant="contained"
//                 style={{ backgroundColor: "#CCCCCC" }}
//               >
//                 Cancel
//               </Button>
//             </Link>

//             <Button className="btn-primary" variant="contained" type="submit">
//               Update
//             </Button>
//           </div>
//         </form>
//       </div>
//     </Layout>
//   );
// };

// export default AssignLocation;


import React, { useEffect } from "react";
import {
  Autocomplete,
  Button,
  Link,
  TextField,
  useTheme,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import Layout from "@/components/ui/Layout";
import * as Yup from "yup";
import { BASE_URL, LOCATION } from "@/api";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { useFormik } from "formik";
import { useParams } from "next/navigation";
import { Id, toast } from "react-toastify";
import dayjs from "dayjs";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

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

const AssignLocation: React.FC<ConvocationProps> = ({
  convocationData,
  session,
}) => {
  const toastId = React.useRef<Id | null>(null);

  const theme = useTheme();
  const params = useParams();
  const [locations, setLocations] = React.useState<any>([]);
  const [guests, setGuests] = React.useState<any>([]);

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
      location_id: "",
      start_date: new Date(Date.now()),
      application_deadline: new Date(Date.now()),
      staff: "",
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
          toast.error("Application deadline cannot be before convocation date", {
            closeOnClick: true,
            autoClose: 2000,
          });
          return;
        }

        toastId.current = toast.loading("Loading...", { autoClose: false });

        const axiosInstance = axiosWithAuth(session.access_token);
        await axiosInstance.put(
          `${BASE_URL}/convocation/location/${params.convocationLocationId}`,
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
          render: "An error occurred ",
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

  return (
    <Layout>
      <div className="flex justify-center items-center min-h-screen">
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col justify-center items-center border border-gray-200 w-full max-w-lg p-8"
        >
          <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
            Convocation Location
          </h2>
          <div className="mb-4 w-full">
            <Autocomplete
              disablePortal
              id="location_id"
              options={locations.map((item: any) => item.venueName)}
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
                    formik.touched.location_id &&
                    formik.errors.location_id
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
                {formik.touched.start_date &&
                  Boolean(formik.errors.start_date)}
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
              Save
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AssignLocation;
