import React from "react";

import AssignLocation from "@/components/AssignLocation";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { CONVOCATIONS } from "@/api";
import { GetServerSideProps, GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";

const AssignConvocation = ({ convocation, session }: { convocation: any, session: any }) => {
  return <AssignLocation convocationData={convocation} session={session} />;
};

export default AssignConvocation;
// const Page = function () {
//   return <></>;
// };
// export default Page;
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
    const convocationLocationId = params?.convocationLocationId;

    const response = await axiosInstance.get(
      `${CONVOCATIONS}/${convocationLocationId}`
    );

    const convocationData = await response.data;

    return {
      props: {
        convocation: convocationData,
        session: session, // Pass the session as a prop
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching location:", error);
    return {
      props: {
        session: null, // You may want to pass null or handle error cases accordingly
      },
    };
  }
};
