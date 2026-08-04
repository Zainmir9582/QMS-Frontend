import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import Link from "next/link";
import React, { useState } from "react";
import { GetServerSideProps, GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import { GetSessionParams, getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { CONVOCATIONS, LOCATION } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import Layout from "@/components/ui/Layout";
import { useParams } from "next/navigation";
import { format } from "date-fns";

interface ConvocationProps {
  convocationData: {
    id: any;
    title: string;
    start_date: Date;
    application_deadline: Date;
    is_active: boolean;
    // Add other properties as needed
  };
}
const ConvocationLocation: React.FC<ConvocationProps> = (props) => {
  const params = useParams();
  console.log(props);
  // console.log(convocationData);
  return (
    <Layout>
      <div className="space-y-4 ">
        <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
          Convocation Location
        </h3>
        <h2 className="font-bold text-2xl mt-4 text-black text-center">
          Title : {props.convocationData.title}
        </h2>

        <div className="w-full flex justify-end mb-4">
          <Link
            href={`/convocations/convocationLocation/${params.convocationLocationId}/assignLocation`}
          >
            <Button
              variant="contained"
              className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
            >
              <AddIcon />
              <span>Assign Location</span>
            </Button>
          </Link>
        </div>

        <div className="w-full">
          <Table>
            <TableHead className="bg-blue-500 text-white">
              <TableRow>
                <TableCell className="text-white font-extrabold">#</TableCell>
                <TableCell className="text-white font-extrabold">
                  Location
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Start Date
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  End Date
                </TableCell>

                <TableCell className="text-white font-extrabold">
                  Guest
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Invite Staff
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Edit
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {props.convocationLocations.map((data, index) => (
                <TableRow key={data.id}>
                  <TableCell>
                    {index + 1} {/* Updated index calculation */}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="flex items-center justify-start text-blue-500 font-light">
                        {data.location.venueName}
                      </p>
                      <p className="text-emerald-600">
                        <span>{data.location.address}</span>
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p>
                        {data.start_date
                          ? format(new Date(data.start_date), "MM/dd/yyyy")
                          : "N/A"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p>
                        {data.application_deadline
                          ? format(
                              new Date(data.application_deadline),
                              "MM/dd/yyyy"
                            )
                          : "N/A"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{data.staff.name}</TableCell>
                  <TableCell>
                    <Link
                      href={`/convocations/convocationLocation/${data.id}/assignstaff`}
                    >
                      <button>
                        <AddIcon />
                      </button>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/convocations/convocationLocation/${data.id}/updateAssignStaff`}
                    >
                      <button>
                        <EditIcon />
                      </button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
};

export default ConvocationLocation;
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
    // console.log(params);
    const { convocationLocationId } = params as { convocationLocationId: any }; // Extract the ID parameter from the params object

    const response = await axiosInstance.get(
      `${CONVOCATIONS}/location/${convocationLocationId}`
    ); // Fetch CONVOCATION  data for the specific ID
    const convocationData = await response.data;
    console.log(convocationData[0]?.title);
    console.log(response.data);
    return {
      props: response.data,
    };
  } catch (error) {
    console.error("Error occurred while fetching location:", error);
    throw error;
  }
};
