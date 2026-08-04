import { PROFILE_INFO } from "@/api";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { imageSchema } from "@/lib/imageSchema";
import { Edit } from "@mui/icons-material";
import { Avatar, Button, TextField } from "@mui/material";
import { useFormik } from "formik";
import { GetServerSidePropsContext } from "next";
import { getSession, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { Id, toast } from "react-toastify";
import { object, string } from "yup";
interface PageProps {
  user: {
    name: string;
    phone: string;
    profile_photo: string;
  };
}
const EditProfile = ({ user }: PageProps) => {
  const toastId = React.useRef<Id | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const session = useSession();
  const [uploadedImage, setUploadedImage] = useState<
    string | null | ArrayBuffer
  >(null);

  let formSchema = object({
    name: string()
      .required("Name is required")
      .matches(
        /^[A-Za-z]+(?: [A-Za-z]+)*$/,
        "Name can only contain alphabets and space"
      ),
    phone: string()
      .required("Mobile is required")
      .length(11, "Mobile should be 11 caharcters long")
      .matches(/^03\d{9}$/, "Enter a valid phone"),
    image: imageSchema,
  });
  const formik = useFormik({
    initialValues: {
      name: user.name,
      phone: user.phone,
      image: "",
    },
    validationSchema: formSchema,
    onSubmit: async (values) => {
      toastId.current = toast.loading("Loading...");
      setLoading(true);
      const formData = new FormData();
      formData.append("name", values.name);
      formData.append("phone", values.phone);
      formData.append("image", values.image! as string);
      console.log("clicked");
      console.log(formData.values());

      const axiosAuth = axiosWithAuth(session.data?.access_token, true);

      axiosAuth
        .patch(PROFILE_INFO, formData)
        .then((res) => {
          toast.update(toastId.current!, {
            render: res.data?.message,
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          router.replace("/profile/edit");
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
      setLoading(false);
    },
  });
  return (
    <Layout>
      <div className="gird place-items-center mx-auto space-y-4 rounded shadow-stone-900 shadow-sm p-6 text-stone-900 max-w-96">
        <h2 className="text-center text-2xl">Edit Profile</h2>
        <div className="flex-grow bg-gray-500 h-[1px]"></div>
        <form onSubmit={formik.handleSubmit} className="w-full">
          <div className="flex flex-col space-y-4 items-center flex-grow w-full">
            <div className="relative w-fit">
              <Avatar
                sx={{ height: 100, width: 100 }}
                src={(uploadedImage as string) || user.profile_photo}
                alt={user.name}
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

                    const reader = new FileReader();
                    reader.readAsDataURL(file);
                    reader.onloadend = () => {
                      const base64String = reader.result; // Extract image data only
                      setUploadedImage(base64String);
                    };
                    reader.onerror = (error) => {
                      console.error("Error reading file:", error);
                      setUploadedImage(null);
                    };
                  }
                }}
              />
            </div>
            {/* <p className="form-error">Image can be more than 200kb</p> */}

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
            <div className="form-control">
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
          </div>
          <div className="flex space-x-3 justify-end mt-4">
            <Button
              className="btn-secondary"
              variant="outlined"
              disabled={!!loading}
             
            >
              <Link href={"/users"}>Cancel</Link>
            </Button>
            <Button
              className="btn-primary"
              variant="contained"
              type="submit"
              disabled={!!loading}
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditProfile;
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
  try {
    const axiosInstance = axiosWithAuth(session.access_token);
    const res = await axiosInstance.get(PROFILE_INFO);
    console.log(res.data);
    return {
      props: {
        user: res.data,
      },
    };
  } catch (error) {
    console.log(error);
  }

  return {
    redirect: {
      destination: "/login",
      permanent: false,
    },
  };
}
