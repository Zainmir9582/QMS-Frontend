import { CONVOCATIONS, GENERATE_TOKEN } from "@/api";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import {
  Convocation,
  Convocation_Location,
  Student,
} from "@/lib/interfaces/commonInterfaces";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
} from "@mui/material";
import { AxiosError } from "axios";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { getSession, useSession } from "next-auth/react";
import React, { Suspense, useEffect, useState } from "react";
import { Id, toast } from "react-toastify";
import * as yup from "yup";
import TokenModal from "@/components/TokenModal";
interface PageProps {
  convocations: Convocation[];
}
interface GeneretedTokenForm {
  student: Student;
  token: number;
}
const Page = (props: PageProps) => {
  const session = useSession();
  const [convocationLocations, setConvocationLocations] = useState<
    Convocation_Location[]
  >([]);
  const [open, setOpen] = useState(false);
  const toastId = React.useRef<Id | null>(null);
  const [receivedToken, setReceivedToken] = useState<GeneretedTokenForm | null>(
    null
  );
  const useAuth = useAxiosAuth();
  const formSchema = yup.object().shape({
    convocationId: yup.string().required("Convocation is required"),
    locationId: yup.string().required("Location is required"),
    studentId: yup
      .string()
      .trim()
      .required("Student is required")
      .matches(/^(MC|BC|mc|bc)[0-9]{9}$/, "Invalid Student ID"),
  });

  const formik = useFormik({
    initialValues: {
      convocationId: "",
      locationId: "",
      studentId: "",
    },
    validationSchema: formSchema,

    onSubmit: async (values) => {
      toastId.current = toast.loading("Generating token...");
      try {
        const response = await useAuth.post(
          `${GENERATE_TOKEN}/tokengenerate`,
          values
        );

        toast.update(toastId.current!, {
          render: "Token genreated successfully",
          type: "success",
          isLoading: false,
          closeOnClick: true,
        });
        setReceivedToken(response.data);
        setOpen(true);
        setReceivedToken(response.data);
      } catch (e) {
        console.log(e);
        if (e instanceof AxiosError) {
          toastId.current = e.response?.data.message
            ? toast.error(e.response?.data.message)
            : toast.error("An error occured");
        }
      }
    },
  });
  useEffect(() => {
    async function fetchLocations() {
      if (
        session.status === "authenticated" &&
        formik.values.convocationId !== ""
      ) {
        try {
          const response = await useAuth.get(
            `${CONVOCATIONS}/location/${formik.values.convocationId}`
          );
          if (response.status === 200) setConvocationLocations(response.data);
        } catch (e) {
          console.log(e);
          if (e instanceof AxiosError) {
            toastId.current = e.response?.data.message
              ? toast.error(e.response?.data.message)
              : toast.error("An error occured");
          }
        }
      }
    }
    fetchLocations();
  }, [formik.values.convocationId, session.status]);
  console.log(convocationLocations, formik.values);
  return (
    <Layout>
      <TokenModal
        open={open}
        onClose={() => setOpen(false)}
        student={receivedToken?.student}
        token={receivedToken?.token}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <div className="flex justify-center items-center w-screen h-[90vh]">
          <div className="w-full max-w-[500px] rounded-md shadow-lg border-gray-700 p-2 space-y-4">
            <h1 className="font-bold text-xl text-center">Generate Token</h1>
            <form onSubmit={formik.handleSubmit} className="space-y-4">
              <div className="space-y-4">
                <FormControl
                  fullWidth
                  size="small"
                  error={Boolean(formik.errors.convocationId)}
                >
                  <InputLabel htmlFor="convocationId">Convocation</InputLabel>
                  <Select
                    id="convocationId"
                    value={formik.values.convocationId}
                    label="Convocation"
                    onChange={(e: SelectChangeEvent) =>
                      formik.setFieldValue("convocationId", e.target.value)
                    }
                  >
                    {props.convocations.map((convocation) => (
                      <MenuItem value={convocation.id} key={convocation.id}>
                        {convocation.title}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.convocationId &&
                    formik.errors.convocationId && (
                      <small className="text-red-500">
                        {formik.errors.convocationId}
                      </small>
                    )}
                </FormControl>
                <FormControl
                  fullWidth
                  size="small"
                  error={Boolean(formik.errors.locationId)}
                  disabled={convocationLocations.length === 0}
                >
                  <InputLabel htmlFor="locationdId">Location</InputLabel>
                  <Select
                    id="locationId"
                    value={formik.values.locationId}
                    label="Location"
                    onChange={(e: SelectChangeEvent) => {
                      formik.setFieldValue(
                        "locationId",
                        e.target.value as string
                      );
                    }}
                  >
                    {convocationLocations?.convocationLocations?.map(
                      (convocation) => (
                        <MenuItem
                          value={convocation.location.id}
                          key={convocation.id}
                        >
                          {convocation.location.venueName}
                        </MenuItem>
                      )
                    )}
                  </Select>
                  {formik.touched.convocationId &&
                    formik.errors.convocationId && (
                      <small className="text-red-500">
                        {formik.errors.convocationId}
                      </small>
                    )}
                </FormControl>
                <TextField
                  id="studentId"
                  size="small"
                  value={formik.values.studentId}
                  fullWidth
                  placeholder="Student ID"
                  label="Student ID"
                  onChange={formik.handleChange}
                  helperText={
                    formik.touched.studentId && formik.errors.studentId
                  }
                  error={
                    formik.touched.studentId && Boolean(formik.errors.studentId)
                  }
                ></TextField>
              </div>
              <div className="flex justify-end items-center gap-4">
                <Button
                  variant="contained"
                  className="bg-blue-600"
                  type="submit"
                  size="small"
                >
                  Proceed
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Suspense>
    </Layout>
  );
};

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  try {
    const session = await getSession(context);
    if (!session?.access_token) {
      return {
        redirect: {
          destination: "/login",
          permanenet: false,
        },
      };
    }
    const axiosAuth = axiosWithAuth(session.access_token);
    const response = await axiosAuth.get(CONVOCATIONS);
    //   console.log(response.data);
    return {
      props: {
        convocations: response.data,
      },
    };
  } catch (e) {
    return {
      redirect: {
        destination: "/login",
        permanenet: false,
      },
    };
  }
}
