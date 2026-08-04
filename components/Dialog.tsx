import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Checkbox, FormControlLabel, FormLabel } from "@mui/material";
import { Permission } from "@/lib/interfaces/users-pagedata";
import { number as yupNumber, object, string, array } from "yup";
import { useFormik } from "formik";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { USERS } from "@/api";
import { useRouter } from "next/router";
import Swal from "sweetalert2";
import { AxiosError } from "axios";
import { usePathname, useSearchParams } from "next/navigation";
export default function DialogSelect({
  open,
  setOpen,
  permissions,
  userPermissions,
  userId,
  userName,
  userEmail,
}: {
  open: boolean;
  setOpen: Function;
  permissions: Permission[];
  userPermissions: Permission[];
  userId: string;
  userName: string;
  userEmail: string;
}) {
  const axiosAuth = useAxiosAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();
  const formSchema = object({
    permissionIds: array().of(string()).required(),
  });

  const formik = useFormik({
    initialValues: {
      permissionIds: userPermissions.map((permission) => permission.id),
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      console.log("clicked");
      try {
        const response = await axiosAuth.patch(
          `${USERS}/assignPermissions/${userId}`,
          values
        );
        router.replace(`${pathname}?${params.toString()}`);
        Swal.fire({
          title: "Success",
          titleText: response.data.message,
          icon: "success",
        });
      } catch (error) {
        if (error instanceof AxiosError)
          Swal.fire({
            title: "Error",
            titleText: error.response?.data?.message || "An error occured",
            icon: "error",
          });
      }
    },
  });

  const handleClose = (
    event: React.SyntheticEvent<unknown>,
    reason?: string
  ) => {
    if (reason !== "backdropClick") {
      setOpen(false);
    }
  };
  const handleSubmit = (
    event: React.SyntheticEvent<unknown>,
    reason?: string
  ) => {
    formik.handleSubmit();
    if (reason !== "backdropClick") {
      setOpen(false);
    }
  };

  const handleCheckboxChange = (id: string) => {
    const { permissionIds } = formik.values;
    const index = permissionIds.indexOf(id);

    if (index === -1) {
      formik.setFieldValue("permissionIds", [...permissionIds, id]);
    } else {
      const newPermissionIds = [...permissionIds];
      newPermissionIds.splice(index, 1);
      formik.setFieldValue("permissionIds", newPermissionIds);
    }
  };

  React.useEffect(() => {
    formik.setValues({
      permissionIds: userPermissions.map((permission) => permission.id),
    });
  }, [userPermissions]);
  return (
    <form className="" onSubmit={formik.handleSubmit}>
      <Dialog disableEscapeKeyDown open={open} onClose={handleClose}>
        <div className="flex justify-center items-center flex-col">
          <DialogTitle>Assign Permissions to</DialogTitle>
          <span className="text-stone-900">{userName}</span>

          <span className="text-green-900">{userEmail}</span>
          <DialogContent>
            <div>
              {permissions.map((permission) => {
                return (
                  <div key={permission.id}>
                    <h1 className="text-xl">
                      {permission.name
                        .split("_")
                        .map((str) => str[0].toUpperCase() + str.substring(1))
                        .join(" ")}
                    </h1>
                    {permission.children.map((child) => {
                      return (
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            ml: 3,
                          }}
                          key={child.id}
                        >
                          <FormControlLabel
                            label={child.name
                              .split("_")
                              .map(
                                (str) => str[0].toUpperCase() + str.substring(1)
                              )
                              .join(" ")}
                            control={
                              <Checkbox
                                checked={formik.values.permissionIds.includes(
                                  child.id
                                )}
                                onChange={() => {
                                  handleCheckboxChange(child.id);
                                }}
                              />
                            }
                          />
                        </Box>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose} variant="outlined">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              className="btn-primary"
            >
              Ok
            </Button>
          </DialogActions>
        </div>
      </Dialog>
    </form>
  );
}
