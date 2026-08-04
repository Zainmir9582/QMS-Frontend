import React, { useState } from "react";
import { ROLES, USERS } from "@/api";
import Layout from "@/components/ui/Layout";
import {
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  TextField,
} from "@mui/material";
import { AxiosError } from "axios";
import { useFormik } from "formik";
import { object, string, array, number as yupNumber } from "yup";
import { Id, toast } from "react-toastify";
import { useRouter } from "next/router";
import { GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";

interface PageProps {
  roles: { name: string; id: string }[]; // Define Roles based on your API response
}

const Add = ({ roles }: PageProps) => {
  const axiosInstance = useAxiosAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const toastId = React.useRef<Id | null>(null);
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
      .matches(/^03\d{9}$/, "Enter a valid phone"),
    emp_id: yupNumber()
      .required("Employee ID is required")
      .max(99999, "Employee ID cannot be more than 5 digits")
      .min(1, "Employee ID must be greater than 0"),

    roleIds: array()
      .of(string())
      .min(1, "Please select at least one role")
      .required(),
  });
  const formik = useFormik({
    initialValues: {
      email: "",
      name: "",
      emp_id: "",
      phone: "",
      roleIds: [] as string[],
    },
    validationSchema: userSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      axiosInstance
        .post(USERS, values)
        .then(() => {
          toast.update(toastId.current!, {
            render: "Data submitted successfully",
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          formik.resetForm();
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
          <h2 className="text-center text-2xl">User Registration</h2>
          <div className="flex-grow bg-gray-500 h-[1px]"></div>
          <div className="flex flex-col space-y-4 w-96 px-2">
            <div className="form-control">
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
            <div className="form-control ">
              <TextField
                size="small"
                id="email"
                label="Email *"
                variant="outlined"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />
            </div>
            <div className="form-control ">
              <TextField
                size="small"
                label="Employee ID *"
                name="emp_id"
                id="emp_id"
                placeholder="1234"
                value={formik.values.emp_id}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.emp_id && Boolean(formik.errors.emp_id)}
                helperText={formik.touched.emp_id && formik.errors.emp_id}
              />
            </div>
            <div className="form-control ">
              <TextField
                size="small"
                label="Mobile *"
                type="tel"
                name="phone"
                id="phone"
                placeholder="03101234567"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
              />
            </div>
            <div className="form-control ">
              <FormControl size="small">
                <InputLabel
                  error={
                    formik.touched.roleIds && Boolean(formik.errors.roleIds)
                  }
                >
                  Roles *
                </InputLabel>
                <Select
                  size="small"
                  autoComplete="off"
                  error={
                    formik.touched.roleIds && Boolean(formik.errors.roleIds)
                  }
                  // helperText={formik.touched.roleIds && formik.errors.roleIds}
                  id="roleIds"
                  name="roleIds"
                  multiple
                  value={formik.values.roleIds}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Roles"
                  input={<OutlinedInput label="Roles" />}
                  renderValue={(selected) => (
                    <>
                      {selected.map((item) => (
                        <span key={item}>
                          {`${roles.find((role) => item === role.id)?.name}, `}
                        </span>
                      ))}
                    </>
                  )}
                >
                  {roles.map((role) => (
                    <MenuItem key={role.id} value={role.id}>
                      <Checkbox
                        checked={formik.values.roleIds.includes(role.id)}
                      />

                      <ListItemText primary={role.name} />
                    </MenuItem>
                  ))}
                </Select>
                {formik.touched.roleIds && formik.errors.roleIds && (
                  <p className="form-error">{formik.errors.roleIds}</p>
                )}
              </FormControl>
            </div>
            <div className="flex justify-end space-x-3">
              <Button
                className="btn-secondary"
                type="reset"
                variant="outlined"
                disabled={loading}
                onClick={() => {
                  formik.resetForm();
                  router.push("/users");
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
                Save
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};
export default Add;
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
    const response = await axiosInstance.get(ROLES);
    return {
      props: {
        roles: response.data,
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
      roles: [],
    },
  };
}
