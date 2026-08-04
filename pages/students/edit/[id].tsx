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
import { getSession, useSession } from "next-auth/react";
import { object, string, array } from "yup";
import { Id, toast } from "react-toastify";
import CustomSelect from "@/components/CustomSelect/customselect";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { GetServerSidePropsContext } from "next";
import { ADDSTUDENT, LOCATIONS, STUDENTS, STUDYPROGRAMS } from "@/api";
import { stringify } from "querystring";
import {
  Convocation,
  Convocation_Location,
  DegreeProgram,
  Student,
  studyProgram,
} from "@/lib/interfaces/commonInterfaces";
import CustomSelectAbbreviation from "@/components/CustomSelect/customselectabbreviation";
import React from "react";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Edit, Photo } from "@mui/icons-material";
import axios, { AxiosInstance } from "axios";
import { imageSchema } from "@/lib/imageSchema";
import { genders } from "@/lib/constants";

interface AddStudent {
  StudyProgram: studyProgram[];
  locations: Convocation_Location[];
  student: Student;
  addStudentData: {
    degrees: DegreeProgram[];
    convocations: Convocation[];
  };
}

function EditStudent(props: AddStudent) {
  const router = useRouter();
  const session = useSession();
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [relatedStudyPrograms, setRelatedStudyPrograms] = useState<
    studyProgram[]
  >([]);
  const [loading, setLoading] = useState(false);
  const axiosInstance = useAxiosAuth();
  const toastId = React.useRef<Id | null>(null);

  const [selectedConvocation, setSelectedConvocation] = useState("");

  useEffect(() => {
    // Set default value here. Assume the first item as default.
    if (props.addStudentData.convocations.length > 0) {
      setSelectedConvocation(props.addStudentData.convocations[0].id);
    }
  }, [props.addStudentData.convocations]);
  // const formData = new FormData();
  const handleConvocationChange = (event: any) => {
    setSelectedConvocation(event.target.value);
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
    address: string().required("Address is required"),
    gender: string().required("Gender is required"),
    locationId: string(),
    // studyprogramId: string().required("Study is required"),
    // degreeprogramId: string().required("Degree is required"),
    // image: imageSchema,
  });

  const formik = useFormik({
    initialValues: {
      email: props.student.email,
      name: props.student.name,
      vuid: props.student.vuid,
      phone: props.student.phone,
      cnic: props.student.cnic,
      address: props.student.address,
      gender: props.student.gender,
      studyprogramId: props.student.studyProgram.id,
      photo: props.student.photo,
      convocationId: props.student.convocation.id,
      degreeprogramId: props.student.degree.id,
      locationId: props.student.location?.id || "",
      image: null,
    },

    validationSchema: userSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      // const formData = new FormData();

      // Object.keys(values).forEach((key) => {
      //   if (key === "image" && values[key]) {
      //     formData.append(key, values[key]);
      //   } else {
      //     formData.append(key, values[key]);
      //   }
      // });

      // if (uploadedImage) {
      //   formData.append("image", uploadedImage);
      // }
      // console.log(formData);
      axiosWithAuth(session.data?.access_token)
        .patch(`${STUDENTS}/${router.query.id}`, values)
        .then((res) => {
          toast.update(toastId.current!, {
            render: "Student updated successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });

          setLoading(false);
        })
        .catch((error: any) => {
          console.log(error);
          let errorMessage = Array.isArray(error.response.data.message)
            ? error.response.data.message.join(", ")
            : error.response.data.message;
          console.log(errorMessage);
          toast.update(toastId.current!, {
            render: errorMessage || "An error occured", // Render the error message
            type: "error",
            isLoading: false,
            closeOnClick: true,
          });
          setLoading(false);
        });
    },
  });
  console.log(formik.errors);
  // console.log(formData.get("image"));
  return (
    <Layout>
      <div className="flex justify-center ">
        <div className=" rounded shadow-stone-900 shadow-sm p-6 text-stone-900  w-6/12 max-w-2xl ">
          <form onSubmit={formik.handleSubmit}>
            <h1 className="text-3xl text-blue-400 font-serif font-bold text-center mb-4">
              Update Student
            </h1>
            <div className="flex-grow bg-gray-500 h-[1px]"></div>

            {/* Image Upload */}

            <div className="flex justify-center mb-4 mt-1 ">
              {/* <div className="relative w-fit">
                <Avatar
                  sx={{ height: 100, width: 100 }}
                  src={
                    uploadedImage
                      ? URL.createObjectURL(uploadedImage)
                      : `${process.env.NEXT_PUBLIC_BASE_URL}/${props.student.photo}`
                  }
                  alt={formik.values.name}
                />
                <label
                  htmlFor="profilePhoto"
                  className="cursor-pointer absolute right-0 bottom-0 p-[1px] bg-slate-200 rounded-full "
                >
                  <Edit />
                </label>
                <input
                  type="file"
                  name="profilePhoto"
                  id="profilePhoto"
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
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                  disabled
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
                  variant="outlined"
                  sx={{ zIndex: 0 }}
                  value={formik.values.vuid}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.vuid && Boolean(formik.errors.vuid)}
                  helperText={formik.touched.vuid && formik.errors.vuid}
                  disabled
                />
              </div>
              {/* Phone */}
              <div className="form-control mt-2">
                <TextField
                  size="small"
                  id="phone"
                  label="Phone *"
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
                <FormControl size="small" className="w-full">
                  <InputLabel id="demo-select-small-label">
                    Degree Program
                  </InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="degree program"
                    value={formik.values.degreeprogramId}
                    label="Degree Program"
                    // onChange={handleConvocationChange}
                    disabled
                  >
                    <MenuItem
                      key={props.student.degree?.id || ""}
                      value={props.student.degree?.id || ""}
                    >
                      {props.student.degree?.title || ""}
                    </MenuItem>
                  </Select>
                </FormControl>
              </div>
              {/* Study */}
              <div className="mt-2">
                <FormControl size="small" className="w-full">
                  <InputLabel id="demo-select-small-label">
                    Study Program
                  </InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="study program"
                    value={formik.values.studyprogramId}
                    label="Study Program"
                    // onChange={handleConvocationChange}
                    disabled
                  >
                    <MenuItem
                      key={props.student.studyProgram.id}
                      value={props.student.studyProgram.id}
                    >
                      {props.student.studyProgram.title}
                    </MenuItem>
                  </Select>
                </FormControl>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 gap-y-1">
              {/* Convocation */}
              <div className=" mt-2">
                <FormControl size="small" className="w-full">
                  <InputLabel id="demo-select-small-label">
                    Convoaction
                  </InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="convocation"
                    value={formik.values.convocationId}
                    label="Convocation"
                    onChange={handleConvocationChange}
                    disabled
                  >
                    <MenuItem
                      key={props.student.convocation.id}
                      value={props.student.convocation.id}
                    >
                      {props.student.convocation.title}
                    </MenuItem>
                  </Select>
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
                    onChange={(e) => {
                      formik.setFieldValue("locationId", e.target.value);
                    }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {props.locations.map((loc) => (
                      <MenuItem key={loc.location.id} value={loc.location.id}>
                        {loc.location.venueName}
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
export default EditStudent;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  const id = context.params?.id;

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
    const studentResponse = await axiosInstance.get(`${STUDENTS}/${id}`);

    const res2 = await axiosInstance.get(
      `${LOCATIONS}/${res.data.convocations[0].id}`
    );
    // console.log(studentResponse);
    return {
      props: {
        addStudentData: res.data,
        locations: res2.data,
        student: studentResponse.data,
      },
    };
  } catch (e) {
    console.log(e);
  }
}
