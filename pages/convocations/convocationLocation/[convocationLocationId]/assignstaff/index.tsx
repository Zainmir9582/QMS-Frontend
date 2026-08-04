import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { STAFF, INVITE_STAFF, BASE_URL } from "@/api";
import Layout from "@/components/ui/Layout";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import StaffPdfLink from "@/components/Staff/StaffSlipPdf";
import AllStaffPdfLink, { Staff } from "@/components/Staff/AllStafSlipPdf";

interface ConvocationProps {
  convocation: {
    id: string;
    start_date: Date;
    application_deadline: Date;
    convocation: {
      title: string;
    };
    location: {
      venueName: string;
    };
    participants: {
      id: string;
      staff: {
        id: string;
        name: string;
        department: {
          name: string;
        };
      };
    }[];
  };
  session: any;
}

const validationSchema = Yup.object().shape({
  invitedStaff: Yup.array().min(1, "At least one staff member must be invited"),
});

const ConvocationLocation: React.FC<ConvocationProps> = ({
  convocation,
  session,
}) => {
  const [allStaff, setAllStaff] = useState<any[]>([]);
  const [invitedStaff, setInvitedStaff] = useState<any[]>(
    convocation.participants.map((p) => p.staff) || []
  );
  const [manuallyInvitedStaff, setManuallyInvitedStaff] = useState<any[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchAllStaff();
  }, []);
  console.log("convocation", convocation);

  const fetchAllStaff = async () => {
    try {
      const response = await axiosWithAuth(session.access_token).get(STAFF);
      const allStaffData = response.data;
      const invitedStaffIds = invitedStaff.map((staff) => staff.id);

      const filteredStaff = allStaffData.filter(
        (staff: any) => !invitedStaffIds.includes(staff.id)
      );

      setAllStaff(filteredStaff);
    } catch (error) {
      console.error("Error fetching staff:", error);
    }
  };

  const handleInviteStaff = (staffId: string) => {
    const selectedStaff = allStaff.find((staff) => staff.id === staffId);
    if (selectedStaff) {
      setInvitedStaff([...invitedStaff, selectedStaff]);
      setManuallyInvitedStaff([...manuallyInvitedStaff, selectedStaff]);
      setAllStaff(allStaff.filter((staff) => staff.id !== staffId));
    }
  };

  const handleRemoveInvitedStaff = async (staffId: string) => {
    const removedStaff = manuallyInvitedStaff.find(
      (staff) => staff.id === staffId
    );

    if (removedStaff) {
      setAllStaff([...allStaff, removedStaff]);
      setInvitedStaff(invitedStaff.filter((staff) => staff.id !== staffId));
      setManuallyInvitedStaff(
        manuallyInvitedStaff.filter((staff) => staff.id !== staffId)
      );

      toast.success("Staff removed locally.");
    } else {
      try {
        await axiosWithAuth(session.access_token).delete(`${INVITE_STAFF}`, {
          data: { convocationLocationId: convocation.id, staffId },
        });

        setAllStaff([
          ...allStaff,
          invitedStaff.find((staff) => staff.id === staffId),
        ]);
        setInvitedStaff(invitedStaff.filter((staff) => staff.id !== staffId));

        toast.success("Staff removed from participation successfully!");
      } catch (error) {
        console.error("Error removing staff:", error);
        toast.error("Error removing staff");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const manuallyInvitedStaffIds = manuallyInvitedStaff.map(
        (staff) => staff.id
      );

      const response = await axiosWithAuth(session.access_token).post(
        `${INVITE_STAFF}/${convocation.id}`,
        {
          staffIds: manuallyInvitedStaffIds,
        }
      );

      setSuccessMessage("Invited staff submitted successfully!");
      toast.success("Invited staff submitted successfully!");
      setTimeout(() => {
        setSuccessMessage(null);
        window.location.reload();
      }, 3000);
    } catch (error) {
      console.error("Error submitting invited staff:", error);
      toast.error("Error submitting invited staff");
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupByDepartment = (staffList: any[]) => {
    const grouped = staffList.reduce((acc: any, staff) => {
      const departmentName = staff.department?.name || "No Department";
      if (!acc[departmentName]) {
        acc[departmentName] = [];
      }
      acc[departmentName].push(staff);
      return acc;
    }, {});
    return Object.entries(grouped).map(([department, staff]) => ({
      department,
      staff,
    }));
  };

  return (
    <Layout>
      <ToastContainer />
      <div className="flex justify-center items-center min-h-screen">
        <form
          className="px-4 pt-6 pb-8 mt-4 mb-4 border border-gray-200 min-w-80 max-w-screen-lg mx-auto"
          onSubmit={handleSubmit}
        >
          <h2 className="font-bold mb-4 text-center text-black text-3xl mt-4">
            Invite Staff
          </h2>

          {successMessage && (
            <div
              className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4"
              role="alert"
            >
              <span className="block sm:inline">{successMessage}</span>
            </div>
          )}

          <div className="flex flex-wrap -mx-3 mb-4 mt-8">
            <div className="w-full px-3 mb-6">
              <p>
                <span className="font-bold">Title :</span>{" "}
                {convocation.convocation.title}
              </p>
            </div>
            <div className="w-full px-3 mb-6">
              <p>
                <span className="font-bold">Location : </span>
                {convocation.location.venueName}
              </p>
            </div>
            <div className="w-full px-3 mb-6">
              <p suppressHydrationWarning>
                <span className="font-bold">Start On:</span>{" "}
                {new Date(convocation.start_date).toLocaleString()}
              </p>
            </div>
            <div className="w-full px-3 mb-6">
              <p suppressHydrationWarning>
                <span className="font-bold">End On:</span>{" "}
                {new Date(convocation.application_deadline).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="w-full">
              <h3 className="font-bold mb-4">All Staff</h3>

              {groupByDepartment(allStaff).map((group) => (
                <div key={group.department}>
                  <div className="flex justify-between">
                    <h4 className="font-bold mt-2">{group.department}</h4>
                  </div>
                  <Table>
                    <TableBody>
                      {group.staff.map((staff) => (
                        <TableRow key={staff.id}>
                          <TableCell>
                            {staff.name.charAt(0).toUpperCase() +
                              staff.name.slice(1)}
                          </TableCell>
                          <TableCell>
                            <Button
                              onClick={() => handleInviteStaff(staff.id)}
                              variant="contained"
                              size="small"
                              className="bg-blue-500"
                              startIcon={<AddIcon />}
                            >
                              Invite
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </div>

            <div className="w-full ">
              <div className="flex  justify-between">
                <h3 className="font-bold mb-4">Invited Staff</h3>
                {/* <Tooltip title="Download Slip">
                  <div>
                    <AllStaffPdfLink
                      key={groupByDepartment.department}
                      staff={
                        (convocation.participants.map(
                          (p) => p.staff
                        ) as unknown[] as Staff[]) || []
                      }
                      convocation={convocation.convocation.title}
                      location={convocation.location.venueName}
                      start_date={convocation.start_date as unknown as string}
                    />
                  </div>
                </Tooltip> */}
              </div>
              {groupByDepartment(invitedStaff).map((group) => (
                <div key={group.department}>
                  <h4 className="font-bold mt-2">{group.department}</h4>
                  <Table>
                    <TableBody>
                      {group.staff.map((staff) => (
                        <TableRow key={staff.id}>
                          <TableCell>
                            {staff.name.charAt(0).toUpperCase() +
                              staff.name.slice(1)}
                          </TableCell>
                          <TableCell className="space-x-4">
                            <Button
                              onClick={() => handleRemoveInvitedStaff(staff.id)}
                              variant="contained"
                              size="small"
                              className="bg-blue-500"
                            >
                              Remove
                            </Button>
                            {/* {!staff.isBlocked && (
                              <Tooltip title="Download Staff Slip" arrow>
                                <StaffPdfLink
                                  convocation={convocation.convocation.title}
                                  location={convocation.location.venueName}
                                  id={staff.id}
                                  name={staff.name}
                                  department={staff.department.name}
                                  designation={staff.designation?.name}
                                  staff_role={staff.staff_role?.name}
                                  start_date={new Date(convocation.start_date)}
                                  isBlocked={staff.isBlocked}
                                  email={staff.email}
                                  phone={staff.phone}
                                  emp_id={staff.emp_id}
                                  gender={staff.gender}
                                />
                              </Tooltip>
                            )} */}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link href="/convocations">
              <Button
                className="btn-primary"
                variant="contained"
                style={{ backgroundColor: "#CCCCCC" }}
              >
                Cancel
              </Button>
            </Link>
            <Button
              className="btn-primary"
              variant="contained"
              type="submit"
              disabled={isSubmitting}
            >
              Submit
            </Button>
          </div>
        </form>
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
    const convocationLocationId = params?.convocationLocationId;

    const response = await axiosInstance.get(
      `${INVITE_STAFF}/${convocationLocationId}`
    );

    const convocationData = await response.data;

    return {
      props: {
        convocation: {
          ...convocationData,
          participants: convocationData.participants || [],
        },
        session: session,
      },
    };
  } catch (error) {
    console.error("Error occurred while fetching location:", error);
    return {
      props: {
        session: null,
      },
    };
  }
};
