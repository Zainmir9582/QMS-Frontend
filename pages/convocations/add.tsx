import AddConvocation from "@/components/AddConvocation";
import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";
import React from "react";

const ConvocationAdd = ({ session }) => {
  return <AddConvocation session={session} />;
};

export default ConvocationAdd;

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

  return {
    props: { session },
  };
};
