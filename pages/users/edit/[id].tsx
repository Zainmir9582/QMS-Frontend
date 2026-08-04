import { ROLES, USERS } from "@/api";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Role } from "@/lib/interfaces/users-pagedata";
import {
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { User } from "next-auth";
import { getSession, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { array, object, string } from "yup";
interface PageProps {
  roles: Role[];
  user: {
    name: string;
    emp_id: string;
    email: string;
    phone: string;
    roles: Array<Role>;
  };
}

const EditUser = ({ roles, user }: PageProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const axiosAuth = useAxiosAuth();
  const session = useSession();

  const router = useRouter();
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

    roleIds: array()
      .of(string())
      .min(1, "Please select at least one role")
      .required(),
  });
  const formik = useFormik({
    initialValues: {
      email: user.email,
      name: user.name,
      emp_id: user.emp_id,
      phone: user.phone,
      roleIds: user.roles.map((role) => role.id),
    },
    validationSchema: userSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toastId.current = toast.loading("Loading...");
      axiosWithAuth(session.data?.access_token)
        .patch(`${USERS}/${router.query.id}`, values)
        .then((res) => {
          toast.update(toastId.current!, {
            render: res.data.message,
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

  return (
    <Layout>
      <div className=" max-w-fit mx-auto space-y-2 rounded shadow-stone-900 shadow-sm p-6 text-stone-900">
        <form className="space-y-4" onSubmit={formik.handleSubmit}>
          <h2 className="text-center text-2xl">Update User</h2>
          <div className="flex-grow bg-gray-500 h-[1px]"></div>
          <div className="flex flex-col space-y-4 w-96 px-2">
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
            <TextField
              size="small"
              id="email"
              label="Email"
              variant="outlined"
              sx={{ zIndex: 0 }}
              value={formik.values.email}
              disabled
            />
            <TextField
              size="small"
              id="emp_id"
              label="Employee ID"
              variant="outlined"
              sx={{ zIndex: 0 }}
              value={formik.values.emp_id}
              disabled
            />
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
            />{" "}
            <FormControl size="small">
              <InputLabel
                error={formik.touched.roleIds && Boolean(formik.errors.roleIds)}
              >
                Roles *
              </InputLabel>
              <Select
                size="small"
                autoComplete="off"
                error={formik.touched.roleIds && Boolean(formik.errors.roleIds)}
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
            <div className="flex justify-end space-x-3">
              <Button
                variant="outlined"
                LinkComponent={Link}
                href="/users"
                disabled={!!loading}
              >
                Cancel
              </Button>
              <Button className="btn-primary" disabled={loading} type="submit">
                Update
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditUser;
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
  const rolesResponse = await axiosInstance.get(`${ROLES}/`);
  const userResponse = await axiosInstance.get(`${USERS}/${id}`);
  return {
    props: {
      roles: rolesResponse.data,
      user: userResponse.data,
    },
  };
}
