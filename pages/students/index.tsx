import Layout from "@/components/ui/Layout";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import VisibilityIcon from "@mui/icons-material/Visibility";
import MailIcon from "@mui/icons-material/Mail";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import CloseIcon from "@mui/icons-material/Close";
import ReceiptIcon from "@mui/icons-material/Receipt";
import BlockIcon from "@mui/icons-material/Block";
import React, { useState } from "react";
import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  Link,
  MenuItem,
  Modal,
  Pagination,
  Select,
  SelectChangeEvent,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import PublishIcon from "@mui/icons-material/Publish";
import { STUDENTS } from "@/api";
import { useRouter } from "next/router";
import { usePathname, useSearchParams } from "next/navigation";
import { axiosAuth } from "@/lib/hooks/useAxiosAuth";
import { AxiosError } from "axios";
import Swal from "sweetalert2";
import { GetServerSidePropsContext } from "next";
import { getSession, useSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { stringify } from "querystring";
import {
  Convocation,
  DegreeProgram,
  Location,
  MetaData,
  Phase,
  Student,
  studyProgram,
} from "@/lib/interfaces/commonInterfaces";
import StudentFilters from "@/components/Student/StudentFilters";
import { boolean, object, string } from "yup";
import { useFormik } from "formik";
import { Id, toast } from "react-toastify";
import { PDFDownloadLink } from "@react-pdf/renderer";

import ClientOnlyPDFDownloadLink from "@/components/Student/ClientOnlyPdf";
import AllStudentsPdfLink from "@/components/Student/ClientOnlyPdfList";
interface Pageprops {
  degrees: DegreeProgram[];
  convocations: Convocation[];
  phases: Phase[];
  studyProgram: studyProgram[];
  pagedata: {
    data: Student[];
    meta: MetaData;
  };
}
const Page = (props: Pageprops) => {
  // console.log(props.pagedata.data);
  const pathname = usePathname();
  const [isviewopen, setIsViewOpen] = useState(false);
  const [isblockopen, setIsBlockOpen] = useState(false);
  const session = useSession();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedblockStudent, setSelectedBlockStudent] =
    useState<Student | null>(null);
  const [loading, setLoading] = useState(false);
  const toastId = React.useRef<Id | null>(null);
  const handleClose = () => {
    setIsViewOpen(false);
    setIsBlockOpen(false);
  };

  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);

  const handleOpen = (student: Student) => {
    setSelectedStudent(student);
    setIsViewOpen(true);
  };

  const handleOpenblock = (student: Student) => {
    setSelectedBlockStudent(student);
    formik.setValues({
      reason: student.blockReason || "",
      is_block: student.is_blocked || false,
    });
    setIsBlockOpen(true);
  };

  let userSchema = object({
    reason: string(),
    is_block: boolean(),
  });

  const formik = useFormik({
    initialValues: {
      reason: "",
      is_block: false,
    },

    validationSchema: userSchema,
    onSubmit: async (values) => {
      console.log(values);
      setLoading(true);
      toastId.current = toast.loading("Loading...");

      axiosWithAuth(session.data?.access_token)
        .patch(`${STUDENTS}/block/${selectedblockStudent?.id}`, values)
        .then((res) => {
          const successMessage = values.is_block
            ? "Student blocked successfully"
            : "Student unblocked successfully";

          toast.update(toastId.current!, {
            render: successMessage,
            type: "success",
            isLoading: false,
            closeOnClick: true,
          });
          router.push("/students");
          setIsBlockOpen(false);

          setLoading(false);
        })
        .catch((error: any) => {
          // console.log(error);
          let errorMessage = Array.isArray(error.response.data.message)
            ? error.response.data.message.join(", ")
            : error.response.data.message;
          // console.log(errorMessage);
          toast.update(toastId.current!, {
            render: errorMessage || "An error occured", // Render the error message
            type: "error",
            isLoading: false,
            closeOnClick: true,
          });
          setLoading(false);
        });
    },
  });

  // const [sortOrder, setSortOrder] = useState({
  //   column: "",
  //   order: "ASC",
  // });

  // const handleSort = (column: string) => {
  //   const isCurrentColumn = sortOrder.column === column;
  //   const newOrder =
  //     isCurrentColumn && sortOrder.order === "ASC" ? "DESC" : "ASC";

  //   setSortOrder({ column, order: newOrder });
  //   params.set("sort", column);
  //   params.set("order", newOrder);
  //   router.replace(`${pathname}?${params.toString()}`);
  // };

  const handlePageChange = (event: SelectChangeEvent) => {
    params.set("page", String(event.target.value));
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleRowsChange = (event: SelectChangeEvent) => {
    // setRows(+event.target.value);
    // console.log(event);
    params.set("take", event.target.value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-lg font-bold text-center">Students List</h1>
        <StudentFilters
          convocations={props.convocations}
          degrees={props.degrees}
          phases={props.phases}
        />
        <div className="flex justify-between items-center w-full">
          {props.pagedata.data.filter((student) => !student.is_blocked).length >
            0 && (
            <Button variant="contained" className="bg-blue-500">
              Download Slips
              <AllStudentsPdfLink
                students={props.pagedata.data.filter(
                  (student) => !student.is_blocked
                )}
              />
            </Button>
          )}
          <div className="space-x-1">
            {/* Add student */}
            <Link
              href="/students/add"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded no-underline"
            >
              <AddIcon />
              Add Student
            </Link>
            {/* Import Students */}
            <Link
              href={"/students/import"}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded no-underline"
            >
              <PublishIcon className="text-lg mr-1" />
              Import
            </Link>
            {/* Bloack Students */}
            <Link
              href={"/students/block"}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded no-underline"
            >
              <BlockIcon className="text-lg mr-1" />
              block
            </Link>
          </div>
        </div>

        <div className="overflow-x-scroll">
          <Table className="">
            <TableHead className="bg-blue-500 text-white ">
              <TableRow className="">
                <TableCell className=" text-white font-extrabold text-center">
                  <span>Sr#</span>
                </TableCell>
                <TableCell className=" text-white font-extrabold ">
                  Students
                </TableCell>
                <TableCell className=" text-white font-extrabold text-center">
                  <SwapVertIcon
                  // onClick={() => handleSort("program")}
                  />
                  Program
                </TableCell>
                <TableCell className=" text-white font-extrabold text-center">
                  <SwapVertIcon
                  //  onClick={() => handleSort("phase")}
                  />
                  Phase
                </TableCell>
                <TableCell className=" text-white font-extrabold text-center">
                  <SwapVertIcon
                  // onClick={() => handleSort("status")}
                  />
                  Status
                </TableCell>
                <TableCell className=" text-white font-extrabold text-center">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {props.pagedata.data.map((student, index) => (
                <TableRow key={student.id}>
                  <TableCell className="text-center">{index + 1}</TableCell>
                  <TableCell>
                    <PersonIcon className="fill-blue-500 size-5" />
                    {student.name}({student.vuid}) <br></br>
                    <Tooltip title={student.email}>
                      <MailIcon className="fill-blue-500 size-5" />
                    </Tooltip>
                    <Tooltip title={student.phone}>
                      <LocalPhoneIcon className="fill-blue-500 size-5" />
                    </Tooltip>
                    <Tooltip
                      title={
                        student.is_blocked
                          ? student.blockReason || "Blocked"
                          : "Not Blocked"
                      }
                    >
                      <BlockIcon
                        className={`size-5 ${
                          student.is_blocked ? "text-red-500" : "text-green-500"
                        }`}
                      />
                    </Tooltip>
                  </TableCell>
                  <TableCell className="text-center">
                    {student.studyProgram.abbreviation}
                  </TableCell>
                  <TableCell className="text-center">
                    {student.phase.name}
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={student.is_active}
                      onChange={async () => {
                        try {
                          const res = await axiosAuth.patch(
                            `${STUDENTS}/switchStatus/${student.id}`
                          );

                          router.replace(window.location.href);
                        } catch (e: any) {
                          if (e instanceof AxiosError)
                            Swal.fire({
                              text: e.response?.data.message,
                              icon: "error",
                            });
                        }
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Tooltip title="Edit Student">
                      <Button
                        href={`/students/edit/${student.id}`}
                        LinkComponent={Link}
                      >
                        <EditIcon />
                      </Button>
                    </Tooltip>
                    <Tooltip title="View Student">
                      <Button onClick={() => handleOpen(student)}>
                        <VisibilityIcon />
                      </Button>
                    </Tooltip>

                    <Tooltip title="Delete Student">
                      <Button
                        onClick={async () => {
                          const result = await Swal.fire({
                            title:
                              "Are you sure you want to delete this student?",
                            text: `${student.name} ${student.email}`,
                            icon: "warning",
                            showConfirmButton: true,
                            showDenyButton: true,
                            confirmButtonText: "Yes",
                            confirmButtonColor: "red",
                            denyButtonColor: "green",
                            preConfirm: async function () {
                              Swal.showLoading();
                            },
                          });
                          if (result.isConfirmed) {
                            try {
                              const response = await axiosAuth.delete(
                                `${STUDENTS}/${student.id}`
                              );

                              Swal.fire({
                                text: response.data.message,
                                icon: "success",
                              });
                            } catch (e) {
                              if (e instanceof AxiosError)
                                Swal.fire({
                                  text: e.response?.data.message,
                                  icon: "error",
                                });
                            }
                            router.replace(router.pathname);
                          }
                        }}
                      >
                        <DeleteOutlineIcon />
                      </Button>
                    </Tooltip>
                    <Tooltip title="Block Student">
                      <Button onClick={() => handleOpenblock(student)}>
                        <BlockIcon />
                      </Button>
                    </Tooltip>
                    {student.location && !student.is_blocked && (
                      <Tooltip title="Slip">
                        <Button>
                          {
                            <ClientOnlyPDFDownloadLink
                              student={student}
                              key={student.id + student.vuid}
                            />
                          }
                        </Button>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="w-full mt-4">
          <div className="flex justify-between">
            <div className="space-x-4">
              <FormControl>
                <InputLabel>Page</InputLabel>
                <Select
                  value={String(props.pagedata.meta.page)}
                  onChange={handlePageChange}
                  label="Page"
                >
                  {Array.from(
                    { length: props.pagedata.meta.pageCount },
                    (value, index) => index + 1
                  ).map((item) => (
                    <MenuItem value={item} key={Math.random()}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <InputLabel>Rows</InputLabel>
                <Select
                  value={String(props.pagedata.meta.take)}
                  onChange={handleRowsChange}
                  label="Rows Per Page"
                >
                  <MenuItem key={Math.random()} value={5}>
                    5
                  </MenuItem>
                  <MenuItem key={Math.random()} value={25}>
                    25
                  </MenuItem>
                  <MenuItem key={Math.random()} value={50}>
                    50
                  </MenuItem>
                </Select>
              </FormControl>
            </div>
            <Pagination
              count={props.pagedata.meta.pageCount}
              showFirstButton
              showLastButton
              defaultPage={1}
              onChange={(e, page) => {
                params.set("page", String(page));
                router.replace(`${pathname}?${params.toString()}`);
              }}
            />
          </div>
        </div>
        <div className="flex justify-between mt-2"></div>
      </div>
      {/* View Model */}
      <Modal
        open={isviewopen}
        onClose={handleClose}
        aria-labelledby="student-modal-title"
        aria-describedby="student-modal-description"
      >
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded shadow-lg w-3/4 max-w-3xl">
          <div className="text-center mb-4">
            <h2 id="student-modal-title" className="text-lg font-bold">
              Student Details
            </h2>
            <IconButton
              onClick={handleClose}
              className="absolute top-0 right-0"
            >
              <CloseIcon />
            </IconButton>
          </div>
          {selectedStudent && (
            <div id="student-modal-description" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-bold">Name:</p>
                  <p>{selectedStudent.name}</p>
                </div>
                <div>
                  <p className="font-bold">VUID:</p>
                  <p>{selectedStudent.vuid}</p>
                </div>
                <div>
                  <p className="font-bold">Email:</p>
                  <p>{selectedStudent.email}</p>
                </div>
                <div>
                  <p className="font-bold">Phone:</p>
                  <p>{selectedStudent.phone}</p>
                </div>
                <div>
                  <p className="font-bold">Program:</p>
                  <p>{selectedStudent.studyProgram.abbreviation}</p>
                </div>
                <div>
                  <p className="font-bold">Phase:</p>
                  <p>{selectedStudent.phase.name}</p>
                </div>
                <div>
                  <p className="font-bold">Status:</p>
                  <p>
                    <span
                      className={`w-3 h-3 rounded-full inline-block mr-2 ${
                        selectedStudent.is_active
                          ? "bg-blue-500"
                          : "bg-gray-500"
                      }`}
                    ></span>
                    {selectedStudent.is_active}
                  </p>
                </div>
                <div>
                  <p className="font-bold">Gender:</p>
                  <p>{selectedStudent.gender}</p>
                </div>
                <div>
                  <p className="font-bold">Address:</p>
                  <p>{selectedStudent.address}</p>
                </div>
                <div>
                  <p className="font-bold">Convocation:</p>
                  <p>{selectedStudent.convocation.title}</p>
                </div>
                <div>
                  <p className="font-bold">Location:</p>
                  <p>{selectedStudent.location?.venueName || "-"}</p>
                </div>
                <div>
                  <p className="font-bold">CNIC:</p>
                  <p>{selectedStudent?.cnic || "-"}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* block model */}

      <Modal
        open={isblockopen}
        onClose={handleClose}
        aria-labelledby="student-modal-title"
        aria-describedby="student-modal-description"
      >
        <form onSubmit={formik.handleSubmit}>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded shadow-lg w-3/4 max-w-3xl">
            <div className="text-center mb-4">
              <h2 id="student-modal-title" className="text-lg font-bold">
                Student Block
              </h2>
              <IconButton
                onClick={handleClose}
                className="absolute top-0 right-0"
              >
                <CloseIcon />
              </IconButton>
            </div>
            {selectedblockStudent && (
              <div id="student-modal-description" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-bold">Name:</p>
                    <p>{selectedblockStudent.name}</p>
                  </div>
                  <div>
                    <p className="font-bold">VUID:</p>
                    <p>{selectedblockStudent.vuid}</p>
                  </div>
                  <div>
                    <p className="font-bold">Email:</p>
                    <p>{selectedblockStudent.email}</p>
                  </div>
                  <div>
                    <p className="font-bold">Phase:</p>
                    <p>{selectedblockStudent.phase.name}</p>
                  </div>
                  <div>
                    <p className="font-bold">Status:</p>
                    <p>
                      <span
                        className={`w-3 h-3 rounded-full inline-block mr-2 ${
                          selectedblockStudent.is_active
                            ? "bg-blue-500"
                            : "bg-gray-500"
                        }`}
                      ></span>
                      {selectedblockStudent.is_active}
                    </p>
                  </div>
                  <div>
                    <p className="font-bold">Convocation:</p>
                    <p>{selectedblockStudent.convocation.title}</p>
                  </div>
                  <div>
                    <p className="font-bold">Location:</p>
                    <p>{selectedblockStudent.location?.venueName || "-"}</p>
                  </div>
                  <div>
                    <p className="font-bold">CNIC:</p>
                    <p>{selectedblockStudent?.cnic || "-"}</p>
                  </div>
                </div>
                <div id="block-modal-description" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <FormControl component="fieldset">
                        <FormControlLabel
                          id={"is_block"}
                          control={
                            <Checkbox
                              checked={formik.values.is_block}
                              onChange={(e) =>
                                formik.setFieldValue(
                                  "is_block",
                                  e.target.checked
                                )
                              }
                            />
                          }
                          label="Block Student"
                        />
                      </FormControl>
                      <TextField
                        label="Block Reason"
                        id="reason"
                        fullWidth
                        multiline
                        rows={4}
                        disabled={!formik.values.is_block}
                        value={formik.values.reason}
                        onChange={formik.handleChange}
                      />
                    </div>
                    <div className="col-span-2 flex justify-end">
                      <Button
                        className="btn-primary"
                        type="submit"
                        disabled={loading}
                        variant="contained"
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </Modal>
    </Layout>
  );
};

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getSession(context);
  const query = stringify(context.query);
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
    const response = await axiosInstance.get(`${STUDENTS}/pagedata?${query}`);
    // console.log("This is student data", response.data);
    // Extracting student data and metadata
    return {
      props: response.data,
    };

    // Formatting student
  } catch (error) {
    console.error("Error fetching provinces:", error);
    return {
      props: {
        meta: {
          page: 1,
          take: 5,
          itemCount: 0,
          pageCount: 0,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      },
    };
  }
}
