import React from "react";
import { GetServerSideProps } from "next";
import UpdateConvocation from "@/components/UpdateConvocation";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { CONVOCATIONS } from "@/api";
import ViewConvocation from "@/components/ViewConvocation";

const ConvocationView = ({ convocation }: { convocation: any }) => {
  return <ViewConvocation convocationData={convocation} />;
};

export default ConvocationView;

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
    const { viewId } = params as { viewId: any }; // Extract the ID parameter from the params object

    const response = await axiosInstance.get(
      `${CONVOCATIONS}/${viewId}`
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
