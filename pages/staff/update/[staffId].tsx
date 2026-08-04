import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";
import { useFormik } from "formik";
import Layout from "@/components/ui/Layout";
import { Autocomplete, Button, Link, TextField } from "@mui/material";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { DESIGNATIONS, Departments, STAFF, STAFF_ROLES } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { axiosWithAuth } from "@/lib/axiosAuth";

interface UpdateStaffProps {
  departments: { id: string; name: string }[];
  designations: { id: string; name: string }[];
  roles: { id: string; name: string }[];
  initialStaff: {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: string;
    emp_id: string;
    staff_role: string;
    department: string;
    designation: string;
  };
}

const UpdateStaff: React.FC<UpdateStaffProps> = ({
  departments,
  designations,
  roles,
  initialStaff,
}) => {
  const toastId = React.useRef<Id | null>(null);
  const axiosWithAuth = useAxiosAuth();
  const router = useRouter();

  const staffSchema = object({
    name: string().required("Name is required"),
    email: string()
      .email("Invalid email address")
      .required("Email is required"),
    phone: string().required("Phone number is required"),
    gender: string().required("Gender is required"),
    emp_id: string()
      .required("Employee ID is required")
      .max(5, "Employee ID must be at least 5 characters long"),
    staff_role_id: string().required("Staff role is required"),
    department_id: string().required("Department is required"),
    designation_id: string().required("Designation is required"),
  });

  const formik = useFormik({
    initialValues: {
      id: initialStaff.id,
      name: initialStaff.name,
      email: initialStaff.email,
      phone: initialStaff.phone,
      gender: initialStaff.gender,
      emp_id: initialStaff.emp_id,
      staff_role_id: initialStaff.staff_role.id,
      department_id: initialStaff.department.id,
      designation_id: initialStaff.designation.id,
    },
    validationSchema: staffSchema,
    onSubmit: async (values) => {
      console.log("Submitting form with values:", values); // Log values being submitted
      toastId.current = toast.loading("Loading...", { autoClose: false });
      try {
        await axiosWithAuth.put(`${STAFF}/${values.id}`, values);
        console.log("Staff updated successfully");
        toast.update(toastId.current, {
          render: "Staff updated successfully",
          type: "success",
          isLoading: false,
          autoClose: 2000,
        });
        // router.push("/staff/list");
      } catch (error) {
        console.error("Error updating staff", error);
        toast.update(toastId.current, {
          render: "Failed to update staff",
          type: "error",
          isLoading: false,
          autoClose: 2000,
        });
      }
    },
  });
  console.log(
    "Changed",
    initialStaff.designation,
    initialStaff.department,
    initialStaff.staff_role
  );
  console.log(formik.errors);
  return (
    <Layout>
      <div className="flex justify-center items-center min-h-screen">
        <div
          className="space-y-4 rounded shadow-lg p-6 text-stone-900"
          style={{ width: "500px" }}
        >
          <h2 className="text-center font-bold text-blue-500 text-2xl">
            Update Staff
          </h2>
          <form onSubmit={formik.handleSubmit}>
            <div className="flex flex-col space-y-4">
              <TextField
                size="small"
                id="name"
                label="Name *"
                variant="outlined"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="email"
                label="Email *"
                variant="outlined"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="emp_id"
                label="Employee ID *"
                variant="outlined"
                value={formik.values.emp_id}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.emp_id && Boolean(formik.errors.emp_id)}
                helperText={formik.touched.emp_id && formik.errors.emp_id}
                sx={{ width: "100%" }}
              />
              <TextField
                size="small"
                id="phone"
                label="Phone *"
                variant="outlined"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                sx={{ width: "100%" }}
              />

              <TextField
                size="small"
                id="gender"
                label="Gender *"
                variant="outlined"
                value={formik.values.gender}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.gender && Boolean(formik.errors.gender)}
                helperText={formik.touched.gender && formik.errors.gender}
                sx={{ width: "100%" }}
              />
              <Autocomplete
                size="small"
                id="staff_role_id"
                options={roles}
                getOptionLabel={(role) => role.name}
                value={
                  roles.find(
                    (role) => role.id === formik.values.staff_role_id
                  ) || null
                }
                onChange={(event, newValue) => {
                  formik.setFieldValue(
                    "staff_role_id",
                    newValue ? newValue.id : ""
                  );
                }}
                onBlur={formik.handleBlur}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Staff Role *"
                    variant="outlined"
                    error={
                      formik.touched.staff_role_id &&
                      Boolean(formik.errors.staff_role_id)
                    }
                    helperText={
                      formik.touched.staff_role_id &&
                      formik.errors.staff_role_id
                    }
                    sx={{ width: "100%" }}
                  />
                )}
              />

              <Autocomplete
                size="small"
                id="department_id"
                options={departments}
                getOptionLabel={(department) => department.name}
                value={
                  departments.find(
                    (department) => department.id === formik.values.department_id
                  ) || null
                }
                onChange={(event, newValue) => {
                  formik.setFieldValue(
                    "department_id",
                    newValue ? newValue.id : ""
                  );
                }}
                onBlur={formik.handleBlur}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Department *"
                    variant="outlined"
                    error={
                      formik.touched.department_id &&
                      Boolean(formik.errors.department_id)
                    }
                    helperText={
                      formik.touched.department_id && formik.errors.department_id
                    }
                    sx={{ width: "100%" }}
                  />
                )}
              />

              <Autocomplete
                size="small"
                id="designation_id"
                options={designations}
                getOptionLabel={(designation) => designation.name}
                value={
                  designations.find(
                    (designation) =>
                      designation.id === formik.values.designation_id
                  ) || null
                }
                onChange={(event, newValue) => {
                  formik.setFieldValue(
                    "designation_id",
                    newValue ? newValue.id : ""
                  );
                }}
                onBlur={formik.handleBlur}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Designation *"
                    variant="outlined"
                    error={
                      formik.touched.designation_id &&
                      Boolean(formik.errors.designation_id)
                    }
                    helperText={
                      formik.touched.designation_id && formik.errors.designation_id
                    }
                    sx={{ width: "100%" }}
                  />
                )}
              />

              <div className="flex justify-end space-x-4">
                <Link href="/staff/list">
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
                  Update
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
  const { params } = context;
  const { staffId } = params as { staffId: any };

  const axiosInstance = axiosWithAuth(session.access_token);
  try {
    const [
      departmentsResponse,
      designationsResponse,
      rolesResponse,
      staffResponse,
    ] = await Promise.all([
      axiosInstance.get(Departments),
      axiosInstance.get(DESIGNATIONS),
      axiosInstance.get(STAFF_ROLES),
      axiosInstance.get(`${STAFF}/${staffId}`),
    ]);

    const departments = departmentsResponse.data;
    const designations = designationsResponse.data;
    const roles = rolesResponse.data;
    const initialStaff = staffResponse.data;

    return {
      props: {
        departments,
        designations,
        roles,
        initialStaff,
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching data:", error);
    return {
      redirect: {
        destination: "/staff/list",
        permanent: false,
      },
    };
  }
};

export default UpdateStaff;
