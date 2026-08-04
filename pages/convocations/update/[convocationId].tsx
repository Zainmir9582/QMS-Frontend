import React from "react";
import { GetServerSideProps } from "next";
import UpdateConvocation from "@/components/UpdateConvocation";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { CONVOCATIONS } from "@/api";

const ConvocationUpdate = ({ convocation }: { convocation: any }) => {
  return <UpdateConvocation convocationData={convocation} />;
};

export default ConvocationUpdate;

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
  try {
    const axiosInstance = axiosWithAuth(session.access_token);

    const { params } = context;
    const { convocationId } = params as { convocationId: any }; // Extract the ID parameter from the params object

    const response = await axiosInstance.get(
      `${CONVOCATIONS}/${convocationId}`
    ); // Fetch CONVOCATION  data for the specific ID
    const convocationData = await response.data;

    return {
      props: {
        convocation: convocationData,
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching location:", error);
    throw error;
    
  }
};
