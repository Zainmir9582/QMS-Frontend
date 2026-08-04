import { GENERATE_TOKEN } from "@/api";
import Layout from "@/components/ui/Layout";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { Button, TextField } from "@mui/material";
import { AxiosError } from "axios";
import { useFormik } from "formik";
import { useRef } from "react";
import { Id, toast } from "react-toastify";
import * as Yup from "yup";
export default function Page() {
  const toastId = useRef<Id | null>(null);
  const useAuth = useAxiosAuth();
  const formik = useFormik({
    initialValues: {
      token_number: "",
    },
    validationSchema: Yup.object({
      token_number: Yup.number().required("Token is required"),
    }),
    onSubmit: async (values) => {
      try {
        toastId.current = toast.info("Issuing Gown");
        const response = await useAuth.post(`${GENERATE_TOKEN}/return-gown`, {
          token_number: +values.token_number,
        });
        toastId.current = toast.success("Gown returnd");
        console.log(response);
      } catch (e) {
        console.log(e);
        if (e instanceof AxiosError) {
          if (e.response?.data.message) {
            toastId.current = toast.error(e.response?.data.message);
          } else {
            toastId.current = toast.error("An error occured");
          }
        }
      }
    },
  });
  return (
    <Layout>
      <div className="gird place-items-center max-w-[600px] mx-auto space-y-2 rounded shadow-stone-900 shadow-sm p-6 text-stone-900">
        <h1 className="text-2xl font-bold text-center">Return Gown</h1>
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col space-y-4"
        >
          <TextField
            id="token_number"
            size="small"
            fullWidth
            placeholder="Token"
            label="Token"
            value={formik.values.token_number}
            onChange={formik.handleChange}
          ></TextField>
          <Button
            type="submit"
            variant="contained"
            className="bg-blue-500 text-white"
          >
            return Gown
          </Button>
        </form>
      </div>
    </Layout>
  );
}
