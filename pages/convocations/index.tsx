import React from "react";
import ConvocationList from "@/components/ConvocationList";
import { GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";
import { CONVOCATIONS } from "@/api";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { date } from "yup";
interface Convocation {
  is_active: boolean | undefined;
  id: string;
  title: string;
  start_date: Date;
  application_deadline: Date;
}

interface Props {
  convocations: Convocation[];
}

function Convocation({ convocations, session }: Props) {
  return (
    <div>
      <ConvocationList convocations={convocations} session={session} />
    </div>
  );
}

export default Convocation;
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
    const response = await axiosInstance.get(CONVOCATIONS);
    const convocations: Convocation[] = await response.data;

    // Pass session as props
    return {
      props: {
        convocations: convocations,
        session: session, // Include session data in props
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching locations:", error);
    throw error;
  }
}
