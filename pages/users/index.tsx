import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  SelectChangeEvent,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SecurityIcon from "@mui/icons-material/Security";

import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";
import Person2OutlinedIcon from "@mui/icons-material/Person2Outlined";
import React, { useState } from "react";
import { Email, Phone } from "@mui/icons-material";
import Layout from "@/components/ui/Layout";
import { getSession } from "next-auth/react";
import { PERMISSIONS, USERS, USER_PAGEDATA } from "@/api";
import { GetServerSidePropsContext } from "next";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { PageData, Permission, Role } from "@/lib/interfaces/users-pagedata";
import { number as yupNumber, object, string } from "yup";
import { useFormik } from "formik";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/router";
import { stringify } from "querystring";
import Swal from "sweetalert2";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Axios, AxiosError } from "axios";
import DialogSelect from "@/components/Dialog";

interface PageProps {
  pageData: {
    pagedata: PageData;
    roles: Role[];
  };
  permissions: Permission[];
}

function Users(props: PageProps) {
  const { pageData, permissions } = props;
  const [open, setOpen] = React.useState(false);
  const [selectedUserId, setSeletedUserId] = useState<string>("");
  const [selectedUserEmail, setSeletedUserEmail] = useState<string>("");
  const [selectedUserName, setSeletedUserName] = useState<string>("");
  const [selectedPermissions, setSelectedPermissions] = useState<
    Array<Permission>
  >([]);
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();
  const router = useRouter();
  const axiosAuth = useAxiosAuth();
  // const [page, setPage] = React.useState(pageData.pagedata.meta.page);

  const formSchema = object({
    search: string(),
    role: string(),
  });

  const formik = useFormik({
    initialValues: {
      search: Array.isArray(router.query.search)
        ? router.query.search[0] || ""
        : router.query.search || "",
      role: Array.isArray(router.query.role)
        ? router.query.role[0] || ""
        : router.query.role || "",
      is_active: "",
      orderBy: "name",
      order: "DESC",
    },
    validationSchema: formSchema,
    onSubmit: (values) => {
      const params = new URLSearchParams();

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      params.set(
        "is_active",
        values.is_active === "0" || values.is_active === "1"
          ? values.is_active
          : ""
      );

      router.replace(`${pathname}?${params.toString()}`);
    },
    onReset: () => {
      router.replace("/users");
    },
  });

  const handlePageChange = (event: SelectChangeEvent) => {
    params.set("page", String(event.target.value));
    router.replace(`${pathname}?${params.toString()}`);
  };
  const handleRowsChange = (event: SelectChangeEvent) => {
    // setRows(+event.target.value);
    params.set("take", event.target.value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Layout>
      <DialogSelect
        open={open}
        setOpen={setOpen}
        permissions={permissions}
        userPermissions={selectedPermissions}
        userId={selectedUserId}
        userEmail={selectedUserEmail}
        userName={selectedUserName}
      />
      <div className="space-y-4">
        <h1 className="text-lg font-bold text-center">Users List</h1>
        <form
          className="w-full"
          onSubmit={formik.handleSubmit}
          onReset={formik.handleReset}
        >
          <Accordion>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel1-content"
              id="panel1-header"
            >
              <Typography className="font-bold">Filter and Sort</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <div className=" space-y-4 mb-4">
                <TextField
                  fullWidth
                  id="search"
                  type="text"
                  placeholder="Name"
                  variant="outlined"
                  size="small"
                  label="Name"
                  value={formik.values.search}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                ></TextField>
                <FormControl fullWidth>
                  <InputLabel id="demo-select-small-label">Role</InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="role"
                    size="small"
                    value={formik.values.role}
                    label="Role"
                    onChange={(event: SelectChangeEvent) => {
                      formik.setFieldValue("role", event.target.value);
                    }}
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {pageData.roles.map((role) => (
                      <MenuItem key={role.id} value={role.name}>
                        {role.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel id="demo-select-small-label">Status</InputLabel>
                  <Select
                    size="small"
                    labelId="demo-select-small-label"
                    id="role"
                    value={formik.values.is_active}
                    label="Status"
                    onChange={(event: SelectChangeEvent) => {
                      formik.setFieldValue("is_active", event.target.value);
                    }}
                  >
                    <MenuItem key={Math.random()} value="">
                      <em>None</em>
                    </MenuItem>

                    <MenuItem key={Math.random()} value={"1"}>
                      {"Active"}
                    </MenuItem>
                    <MenuItem key={Math.random()} value={"0"}>
                      {"Blocked"}
                    </MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel id="demo-select-small-label">Order By</InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="order-by"
                    size="small"
                    value={formik.values.orderBy}
                    label="Order By"
                    onChange={(event: SelectChangeEvent) => {
                      formik.setFieldValue("orderBy", event.target.value);
                    }}
                  >
                    <MenuItem key={Math.random()} value="">
                      <em>None</em>
                    </MenuItem>

                    <MenuItem key={Math.random()} value={"name"}>
                      {"Name"}
                    </MenuItem>
                    <MenuItem key={Math.random()} value={"role"}>
                      {"Role"}
                    </MenuItem>
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel id="demo-select-small-label">Order</InputLabel>
                  <Select
                    labelId="demo-select-small-label"
                    id="order"
                    size="small"
                    value={formik.values.order}
                    label="Order"
                    onChange={(event: SelectChangeEvent) => {
                      formik.setFieldValue("order", event.target.value);
                    }}
                  >
                    <MenuItem key={Math.random()} value="">
                      <em>None</em>
                    </MenuItem>

                    <MenuItem key={Math.random()} value={"ASC"}>
                      {"Ascending"}
                    </MenuItem>
                    <MenuItem key={Math.random()} value={"DESC"}>
                      {"Descending"}
                    </MenuItem>
                  </Select>
                </FormControl>
              </div>
              <div className="flex items-end justify-end space-x-4">
                <Button
                  variant="contained"
                  className="btn-primary"
                  type="submit"
                >
                  Submit
                </Button>
                <Button
                  className="btn-secondary"
                  variant="outlined"
                  type="reset"
                >
                  Reset
                </Button>
              </div>
            </AccordionDetails>
          </Accordion>
          <div className=" mt-4 flex items-end justify-end">
            <Button variant="outlined" className="btn-secondary">
              <Link href={"/users/add"}>
                <AddIcon />
                <span>Add User</span>
              </Link>
            </Button>
          </div>
        </form>
        <div className="overflow-x-scroll">
          <Table className="">
            <TableHead className="bg-blue-500 text-white">
              <TableRow className="">
                <TableCell className=" text-white font-extrabold">
                  <span>#</span>
                </TableCell>
                <TableCell className=" text-white font-extrabold">
                  User
                </TableCell>
                <TableCell className=" text-white font-extrabold">
                  Role
                </TableCell>
                <TableCell className=" text-white font-extrabold">
                  Status
                </TableCell>
                <TableCell className=" text-white font-extrabold">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pageData.pagedata.data.map((user, index) => (
                <TableRow className="" key={user.id}>
                  <TableCell className="">{index + 1}</TableCell>
                  <TableCell>
                    <p className="flex items-center justify-start text-blue-500 font-light">
                      <Person2OutlinedIcon className="h-5" />
                      {user.name}
                      <Tooltip title="Employee ID">
                        <span>({user.emp_id})</span>
                      </Tooltip>
                    </p>
                    <p className="text-emerald-600 ">
                      <Email className="h-5" />
                      <span>{user.email}</span>
                    </p>
                    <p className="text-indigo-700 ">
                      <Phone className="h-5" />
                      <span>{user.phone}</span>
                    </p>
                  </TableCell>
                  <TableCell className="">
                    {user.roles.map((role) => role.name).join(", ")}
                  </TableCell>
                  <TableCell className="">
                    <Switch
                      checked={user.is_active}
                      onChange={async () => {
                        try {
                          const res = await axiosAuth.patch(
                            `${USERS}/switchStatus/${user.id}`
                          );

                          router.replace(window.location.href);
                        } catch (e: any) {
                          if (e instanceof AxiosError)
                            Swal.fire({
                              text: e.response?.data.message,
                              icon: "error",
                            });
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell className="">
                    <Tooltip title="Edit User">
                      <Button
                        href={`/users/edit/${user.id}`}
                        LinkComponent={Link}
                      >
                        <EditIcon />
                      </Button>
                    </Tooltip>
                    <Tooltip title="View User">
                      <Button>
                        <VisibilityIcon />
                      </Button>
                    </Tooltip>
                    <Tooltip title="Delete User">
                      <Button
                        onClick={async () => {
                          const result = await Swal.fire({
                            title: "Are you sure you want to delete this user?",
                            text: `${user.name} ${user.email}`,
                            icon: "warning",
                            showConfirmButton: true,
                            showDenyButton: true,
                            confirmButtonText: "Yes",
                            confirmButtonColor: "red",
                            denyButtonColor: "green",
                            preConfirm: async function () {
                              Swal.showLoading();
                            },
                          });
                          if (result.isConfirmed) {
                            try {
                              const response = await axiosAuth.delete(
                                `${USERS}/${user.id}`
                              );

                              Swal.fire({
                                text: response.data.message,
                                icon: "success",
                              });
                            } catch (e) {
                              if (e instanceof AxiosError)
                                Swal.fire({
                                  text: e.response?.data.message,
                                  icon: "error",
                                });
                            }
                            router.replace(router.pathname);
                          }
                        }}
                      >
                        <DeleteOutlineIcon />
                      </Button>
                    </Tooltip>
                    <Tooltip title="Assign Permission">
                      <Button
                        onClick={() => {
                          setSelectedPermissions(user.permissions);
                          setSeletedUserEmail(user.email);
                          setSeletedUserName(user.name);
                          setSeletedUserId(user.id);
                          setOpen(true);
                        }}
                      >
                        <SecurityIcon />
                      </Button>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="w-full mt-4">
          <div className="flex justify-between">
            <div className="space-x-4">
              <FormControl>
                <InputLabel>Page</InputLabel>
                <Select
                  value={String(pageData.pagedata.meta.page)}
                  onChange={handlePageChange}
                  label="Page"
                >
                  {Array.from(
                    { length: pageData.pagedata.meta.pageCount },
                    (value, index) => index + 1
                  ).map((item) => (
                    <MenuItem value={item} key={Math.random()}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <InputLabel>Rows</InputLabel>
                <Select
                  value={String(pageData.pagedata.meta.take)}
                  onChange={handleRowsChange}
                  label="Rows Per Page"
                >
                  <MenuItem key={Math.random()} value={1}>
                    1
                  </MenuItem>
                  <MenuItem key={Math.random()} value={10}>
                    10
                  </MenuItem>
                  <MenuItem key={Math.random()} value={25}>
                    25
                  </MenuItem>
                  <MenuItem key={Math.random()} value={50}>
                    50
                  </MenuItem>
                </Select>
              </FormControl>
            </div>
            <Pagination
              count={pageData.pagedata.meta.pageCount}
              showFirstButton
              showLastButton
              defaultPage={1}
              onChange={(e, page) => {
                params.set("page", String(page));
                router.replace(`${pathname}?${params.toString()}`);
              }}
            />
          </div>
        </div>
        <div className="flex justify-between mt-2"></div>
      </div>
    </Layout>
  );
}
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
    const res = await axiosInstance.get(`${USER_PAGEDATA}?${query}`);
    const permissions = await axiosInstance.get(`${PERMISSIONS}`);

    if (!res.data.error) {
      return {
        props: {
          pageData: res.data,
          permissions: permissions.data,
        },
      };
    }
  } catch (e) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }
}
export default Users;
