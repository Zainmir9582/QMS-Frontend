import Layout from "@/components/ui/Layout";
import {
  Avatar,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { useFormik } from "formik";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { object, string, array } from "yup";
import { Id, toast } from "react-toastify";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { GetServerSidePropsContext } from "next";
import { ADDSTUDENT, LOCATIONS, STUDENTS, STUDYPROGRAMS } from "@/api";
import { getSession } from "next-auth/react";
import { stringify } from "querystring";
import {
  Convocation,
  Convocation_Location,
  DegreeProgram,
  Location,
  Student,
  studyProgram,
} from "@/lib/interfaces/commonInterfaces";
import CustomSelectAbbreviation from "@/components/CustomSelect/customselectabbreviation";
import React from "react";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Edit, Photo } from "@mui/icons-material";
import { AxiosError, AxiosInstance } from "axios";
import { imageSchema } from "@/lib/imageSchema";
import { genders } from "@/lib/constants";

interface AddStudent {
  StudyProgram: studyProgram[];
  locations: Convocation_Location[];
  addStudentData: {
    degrees: DegreeProgram[];
    convocations: Convocation[];
  };
  student: Student;
}

function Add(props: AddStudent) {
  console.log(props.locations);
  const router = useRouter();
  const [gender, setGender] = useState("");
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [relatedStudyPrograms, setRelatedStudyPrograms] = useState<
    studyProgram[]
  >([]);
  const [relatedlocations, setRelatedLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const axiosInstance = useAxiosAuth();
  const toastId = React.useRef<Id | null>(null);

  const handleDegreeChange = async (
    event: SelectChangeEvent,
    axiosInstance: AxiosInstance
  ) => {
    const selectedDegreeId = event.target.value;
    // console.log(selectedDegreeId);
    try {
      const response = await axiosInstance.get(
        `${STUDYPROGRAMS}/${selectedDegreeId}`
      );
      // console.log(response);
      setRelatedStudyPrograms(response.data);
    } catch (error) {
      console.error("Error fetching study programs:", error);
    }
  };

  // // creating object for validation
  let userSchema = object({
    name: string()
      .required("Name is required")
      .matches(
        /^[A-Za-z]+(?: [A-Za-z]+)*$/,
        "Name can only contain alphabets and space"
      ),
    email: string().email().required("Email is required"),
    phone: string()
      .required("Mobile is required")
      .length(11, "Mobile should be 11 caharcters long")
      .matches(/^03\d{9}$/, "Enter a valid phone like '03XXXXXXXXX'"),
    vuid: string()
      .required("VUID is required")
      .max(11)
      .matches(/^[A-Za-z]{2}\d{9}$/, "VUID Must be a Like this 'abXXXXXXXXX'"),
    cnic: string()
      .required("cinic is required")
      .length(15, "cnic should be 15 characters long")
      .matches(
        /^\d{5}-\d{7}-\d$/,
        "CNIC should be in the format XXXXX-XXXXXXX-X"
      ),
    address: string().required("Address is required").min(5),
    gender: string().required("Gender is required"),
    studyprogramId: string().required("Study is required"),
    degreeprogramId: string().required("Degree is required"),
    convocationId: string().required("convocation is required"),
    locationId: string(),
    image: imageSchema,
  });
  const formik = useFormik({
    initialValues: {
      email: "",
      name: "",
      vuid: "",
      phone: "",
      cnic: "",
      address: "",
      gender: "",
      convocationId:
        props.addStudentData.convocations.length > 0
          ? props.addStudentData.convocations[0].id
          : "",
      locationId: "",
      studyprogramId: "",
      image: "",
      degreeprogramId: "",
    },
    validationSchema: userSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      // const formData = new FormData();
      // formData.append("name", values.name);
      // formData.append("phone", values.phone);
      // formData.append("email", values.email);
      // formData.append("cnic", values.cnic);
      // formData.append("address", values.address);
      // formData.append("vuid", values.vuid);
      // formData.append("gender", values.gender);
      // formData.append("location", values.location);
      // formData.append("studyprogramId", values.studyprogramId);
      // formData.append("degreeprogramId", values.degreeprogramId);
      // // formData.append("image", values.image! as string);

      // if (uploadedImage) {
      //   formData.append("image", values.image);
      // }
      axiosInstance
        .post(ADDSTUDENT, values)
        .then(() => {
          toast.update(toastId.current!, {
            render: "Student submitted successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });

          formik.resetForm();
          router.push("/students");
          setLoading(false);
        })
        .catch((error: any) => {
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

  // console.log(formik.values.image);
  return (
    <Layout>
      <div className="flex justify-center ">
        <div className=" rounded shadow-stone-900 shadow-sm p-6 text-stone-900  w-6/12 max-w-2xl ">
          <form onSubmit={formik.handleSubmit}>
            <h1 className="text-3xl text-blue-400 font-serif font-bold text-center mb-4">
              Add Student
            </h1>
            <div className="flex-grow bg-gray-500 h-[1px]"></div>

            {/* Image Upload */}

            <div className="flex justify-center mb-4 mt-1 ">
              {/* <div className="relative w-fit">
                <Avatar
                  sx={{ height: 100, width: 100 }}
                  src={uploadedImage ? URL.createObjectURL(uploadedImage) : ""}
                  alt={formik.values.name}
                />
                <label
                  htmlFor="image"
                  className="cursor-pointer absolute right-0 bottom-0 p-[1px] bg-slate-200 rounded-full "
                >
                  <Edit />
                </label>
                <input
                  type="file"
                  name="image"
                  id="image"
                  className="hidden"
                  accept=".jpg, .jpeg, .png"
                  onChange={(e) => {
                    const file = e.target.files ? e.target.files[0] : null;
                    if (file) {
                      formik.setFieldValue("image", file);
                      setUploadedImage(file);
                    }
                  }}
                />
              </div> */}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1 mt-3">
              {/* Email */}
              <div className="form-control mt-2 ">
                <TextField
                  size="small"
                  id="email"
                  className="w-full"
                  label="Email *"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  placeholder="bcXXXXXXXXX@vu.edu.pk"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                />
              </div>
              {/* Name */}
              <div className="form-control mt-2">
                <TextField
                  size="small"
                  id="name"
                  label="Name *"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.name && Boolean(formik.errors.name)}
                  helperText={formik.touched.name && formik.errors.name}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1">
              {/* Vuid */}
              <div className="form-control mt-2 ">
                <TextField
                  size="small"
                  id="vuid"
                  className="w-full"
                  label="VUID *"
                  placeholder="bcXXXXXXXXX"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  value={formik.values.vuid}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.vuid && Boolean(formik.errors.vuid)}
                  helperText={formik.touched.vuid && formik.errors.vuid}
                />
              </div>
              {/* Phone */}
              <div className="form-control mt-2">
                <TextField
                  size="small"
                  id="phone"
                  label="Phone *"
                  placeholder="03XXXXXXXXX"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.phone && Boolean(formik.errors.phone)}
                  helperText={formik.touched.phone && formik.errors.phone}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1">
              {/* Cnic */}
              <div className="form-control mt-2 ">
                <TextField
                  size="small"
                  id="cnic"
                  className="w-full"
                  label="CNIC *"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  placeholder="XXXXX-XXXXXXX-X"
                  value={formik.values.cnic}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.cnic && Boolean(formik.errors.cnic)}
                  helperText={formik.touched.cnic && formik.errors.cnic}
                />
              </div>
              {/* Gender */}
              <div className=" mt-2">
                <FormControl fullWidth error={!!formik.errors.gender}>
                  <InputLabel id={`gemder-label`} className="mt-[-5px]">
                    Gender
                  </InputLabel>
                  <Select
                    labelId={`gender-label`}
                    id={"gender"}
                    size="small"
                    value={formik.values.gender}
                    label={"gender"}
                    onChange={(e) => {
                      formik.setFieldValue("gender", e.target.value);
                    }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {genders.map((option) => (
                      <MenuItem key={option.id} value={option.name}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>

                  <span className="text-sm font-light text-red-500">
                    {formik.errors.gender}
                  </span>
                </FormControl>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1">
              {/* degree */}
              <div className="mt-2 ">
                <div>
                  <CustomSelectAbbreviation
                    label="Degree Program *"
                    id="degreeprogramId"
                    options={props.addStudentData.degrees}
                    value={formik.values.degreeprogramId}
                    onChange={(e: SelectChangeEvent) => {
                      formik.setFieldValue("degreeprogramId", e.target.value);
                      handleDegreeChange(e, axiosInstance); // Call the function to fetch related study programs
                    }}
                    error={formik.errors.degreeprogramId}
                    disabled={false}
                  />
                </div>
              </div>
              {/* Study */}
              <div className="mt-2">
                <div>
                  <CustomSelectAbbreviation
                    label="Study Program *"
                    id="studyprogramId"
                    options={relatedStudyPrograms}
                    value={formik.values.studyprogramId || ""}
                    disabled={!formik.values.degreeprogramId}
                    onChange={(e: SelectChangeEvent) => {
                      formik.setFieldValue("studyprogramId", e.target.value);
                    }}
                    error={formik.errors.studyprogramId}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1">
              {/* Convocation */}
              <div className="mt-2">
                <FormControl fullWidth error={!!formik.errors.convocationId}>
                  <InputLabel id="convocation-label" className="mt-[-5px]">
                    Convocation
                  </InputLabel>
                  <Select
                    labelId="convocation-label"
                    id="convocationId"
                    size="small"
                    value={formik.values.convocationId}
                    label="Convocation"
                    // onSelect={(e) => {
                    //   formik.handleChange(e);
                    //   handleConvocationChange(e);
                    // }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {props.addStudentData.convocations.map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.title}
                      </MenuItem>
                    ))}
                  </Select>
                  <span className="text-sm font-light text-red-500">
                    {formik.errors.convocationId}
                  </span>
                </FormControl>
              </div>

              {/* Location */}
              <div className="mt-2">
                <FormControl size="small" className="w-full">
                  <InputLabel id="demo-select-small-label">Location</InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="locationId"
                    value={formik.values.locationId}
                    label="Location"
                    // disabled={!selectedConvocation} // Disable if no Convocation is selected
                    onChange={(e: SelectChangeEvent) => {
                      formik.setFieldValue("locationId", e.target.value);
                    }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {props.locations.map((location) => (
                      <MenuItem
                        key={location.location.id}
                        value={location.location.id}
                      >
                        {location.location.venueName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>
            </div>
            <div>
              {/* Address */}
              <div className="form-control mt-2">
                <TextField
                  size="small"
                  id="address"
                  label="Address *"
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  value={formik.values.address}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={
                    formik.touched.address && Boolean(formik.errors.address)
                  }
                  helperText={formik.touched.address && formik.errors.address}
                />
              </div>
            </div>
            {/* Buttons */}
            <div className="mt-5 flex justify-end space-x-4">
              <Button
                className="btn-secondary"
                variant="outlined"
                type="reset"
                onClick={() => {
                  formik.resetForm();
                  router.push("/students");
                }}
              >
                Cancel
              </Button>
              <Button
                className="btn-primary"
                type="submit"
                disabled={loading}
                variant="contained"
              >
                Submit
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
export default Add;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  const query = stringify(context.query);

  // first check that there is a token
  if (!session?.access_token) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
  const axiosInstance = axiosWithAuth(session.access_token);
  // Use the api route to check the validity of token
  try {
    const res = await axiosInstance.get(`${ADDSTUDENT}`);
    if (res.data.convocations.length === 0) {
    }
    const res2 = await axiosInstance.get(
      `${LOCATIONS}/${res.data.convocations[0]?.id}`
    );
    // console.log(res2.data);

    if (!res.data.error) {
      return {
        props: {
          addStudentData: res.data,
          locations: res2?.data || [],
        },
      };
    }
  } catch (e) {
    if (e)
      if (e instanceof AxiosError && e.response?.status === 401)
        return {
          redirect: {
            destination: "/login",
            permanent: false,
          },
        };
  }
}
