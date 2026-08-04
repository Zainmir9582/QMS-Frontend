// import {
//   Button,
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   SelectChangeEvent,
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TablePagination,
//   TableRow,
//   TextField,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogContentText,
//   DialogTitle,
//   Switch,
//   Tooltip,
// } from "@mui/material";
// import EditIcon from "@mui/icons-material/Edit";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import AddIcon from "@mui/icons-material/Add";
// import Link from "next/link";
// import React, { useState, useEffect } from "react";
// import { GetServerSidePropsContext } from "next";
// import { useRouter } from "next/router";
// import { getSession } from "next-auth/react";
// import { axiosWithAuth } from "@/lib/axiosAuth";
// import { STAFF } from "@/api";
// import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
// import Layout from "@/components/ui/Layout";
// import {
//   Convocation_Location,
//   Location,
// } from "@/lib/interfaces/commonInterfaces";
// import StaffPdfLink from "@/components/Staff/StaffSlipPdf";

// interface Staff {
//   id: string;
//   name: string;
//   email: string;
//   phone: string;
//   department: { id: string; name: string };
//   designation: { id: string; name: string };
//   staff_role: { id: string; name: string };
//   convocationLocation: Convocation_Location[];
//   gender: string;
//   emp_id: string;
//   isBlocked: boolean;
// }

// interface Props {
//   staffs: Staff[];
// }

// const StaffList: React.FC<Props> = ({ staffs, session }: Props) => {
//   const router = useRouter();
//   const [staff, setStaff] = useState<Staff[]>([]); // Initialize as empty array initially
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [search, setSearch] = useState<string>("");
//   const [deleteId, setDeleteId] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const axiosAuth = useAxiosAuth();

//   // Set staff state on initial load and whenever staffs prop changes
//   useEffect(() => {
//     setStaff([...staffs]); // Copy staffs prop to state
//   }, [staffs]);

//   useEffect(() => {
//     setPage(0);
//   }, [search]);

//   const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setSearch(event.target.value.toLowerCase());
//   };

//   const handleChangePage = (
//     event: React.MouseEvent<HTMLButtonElement> | null,
//     newPage: number
//   ) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (
//     event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const handleOpenDeleteDialog = (id: string) => {
//     setDeleteId(id);
//   };

//   const handleCloseDeleteDialog = () => {
//     setDeleteId(null);
//   };

//   const handleDelete = async () => {
//     if (deleteId) {
//       try {
//         setLoading(true);
//         await axiosAuth.delete(`${STAFF}/${deleteId}`);

//         const response = await axiosAuth.get(STAFF);
//         const updatedStaff: Staff[] = await response.data;

//         setStaff(updatedStaff);
//         router.replace("/staff/list");
//       } catch (error) {
//         console.error("Error occurred while deleting staff:", error);
//       } finally {
//         setLoading(false);
//         handleCloseDeleteDialog();
//       }
//     }
//   };

//   const filteredStaff = staff.filter(
//     (s) =>
//       s.name.toLowerCase().includes(search) ||
//       s.email.toLowerCase().includes(search) ||
//       s.phone.toLowerCase().includes(search) ||
//       s.department.name.toLowerCase().includes(search) ||
//       s.designation.name.toLowerCase().includes(search) ||
//       s.staff_role.name.toLowerCase().includes(search) ||
//       s.gender.toLowerCase().includes(search) ||
//       s.emp_id.toLowerCase().includes(search)
//   );

//   // Sort staff by name
//   filteredStaff.sort((a, b) => a.name.localeCompare(b.name));

//   const emptyRows =
//     rowsPerPage -
//     Math.min(rowsPerPage, filteredStaff.length - page * rowsPerPage);

//   const totalPages = Math.ceil(filteredStaff.length / rowsPerPage);

//   if (page >= totalPages) {
//     setPage(totalPages - 1);
//   }

//   const handleSwitchChange = async (staffId: string, is_blocked: boolean) => {
//     try {
//       const axiosInstance = axiosWithAuth(session.access_token);
//       const response = await axiosInstance.put(`${STAFF}/${staffId}`, {
//         isBlocked: !is_blocked,
//       });
//       router.replace("/staff/list");
//     } catch (error) {
//       console.error("Error updating convocation:", error);
//     }
//   };

//   return (
//     <Layout>
//       <div className="space-y-4">
//         <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
//           Staff List
//         </h3>
//         <div className="w-full flex justify-between items-center">
//           <TextField
//             type="text"
//             placeholder="Search"
//             variant="standard"
//             label="Search"
//             onChange={handleSearch}
//             value={search}
//           />
//           <Link href={"/staff/add"}>
//             <Button
//               variant="contained"
//               className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
//             >
//               <AddIcon />
//               <span>Add Staff</span>
//             </Button>
//           </Link>
//         </div>

//         <div className="w-full">
//           <Table>
//             <TableHead className="bg-blue-500 text-white">
//               <TableRow>
//                 <TableCell className="text-white font-extrabold">#</TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Name
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Email
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Phone
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Department
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Designation
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Role
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Gender
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Employee ID
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   {" "}
//                   Block
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Action
//                 </TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredStaff
//                 .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
//                 .map((staff, index) => (
//                   <TableRow key={staff.id}>
//                     <TableCell>{page * rowsPerPage + index + 1}</TableCell>
//                     <TableCell>{staff.name}</TableCell>
//                     <TableCell>{staff.email}</TableCell>
//                     <TableCell>{staff.phone}</TableCell>
//                     <TableCell>{staff.department.name}</TableCell>
//                     <TableCell>{staff.designation.name}</TableCell>
//                     <TableCell>{staff.staff_role.name}</TableCell>
//                     <TableCell>{staff.gender}</TableCell>
//                     <TableCell>{staff.emp_id}</TableCell>
//                     <TableCell>
//                       <button className="btn-sort">
//                         <Switch
//                           checked={staff.isBlocked}
//                           onClick={() =>
//                             handleSwitchChange(staff.id, staff.isBlocked)
//                           }
//                         />
//                       </button>
//                     </TableCell>
//                     <TableCell>
//                       <Button>
//                         <Link href={`/staff/update/${staff.id}`}>
//                           <EditIcon />
//                         </Link>
//                       </Button>
//                       <Button onClick={() => handleOpenDeleteDialog(staff.id)}>
//                         <DeleteOutlineIcon />
//                       </Button>
//                       {staff.convocationLocation.filter(
//                         (cl) => cl.convocation.is_active
//                       ).length > 0 && (
//                         <Tooltip title="Slip">
//                           <Button>{<StaffPdfLink staff={staff} />}</Button>
//                         </Tooltip>
//                       )}
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               {emptyRows > 0 && (
//                 <TableRow style={{ height: 53 * emptyRows }}>
//                   <TableCell colSpan={10} />
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>
//           <div className="flex justify-between items-center">
//             <FormControl sx={{ m: 1, minWidth: 80 }}>
//               <InputLabel>Page</InputLabel>
//               <Select
//                 autoWidth
//                 label="Page"
//                 onChange={(e: SelectChangeEvent) => setPage(+e.target.value)}
//                 value={page.toString()}
//               >
//                 {Array.from(Array(totalPages).keys()).map((pageNum) => (
//                   <MenuItem key={pageNum} value={pageNum}>
//                     {pageNum + 1}
//                   </MenuItem>
//                 ))}
//               </Select>
//             </FormControl>
//             <TablePagination
//               component="div"
//               count={filteredStaff.length}
//               page={page}
//               onPageChange={handleChangePage}
//               rowsPerPage={rowsPerPage}
//               onRowsPerPageChange={handleChangeRowsPerPage}
//             />
//           </div>

//           <Dialog open={Boolean(deleteId)} onClose={handleCloseDeleteDialog}>
//             <DialogTitle>Confirm Deletion</DialogTitle>
//             <DialogContent>
//               <DialogContentText>
//                 Are you sure you want to delete this staff member?
//               </DialogContentText>
//             </DialogContent>
//             <DialogActions>
//               <Button disabled={loading} onClick={handleCloseDeleteDialog}>
//                 Cancel
//               </Button>
//               <Button
//                 disabled={loading}
//                 onClick={handleDelete}
//                 color="primary"
//                 autoFocus
//               >
//                 {loading ? "Deleting..." : "Confirm"}
//               </Button>
//             </DialogActions>
//           </Dialog>
//         </div>
//       </div>
//     </Layout>
//   );
// };

// export default StaffList;

// export async function getServerSideProps(context: GetServerSidePropsContext) {
//   const session = await getSession(context);
//   if (!session?.access_token) {
//     return {
//       redirect: {
//         destination: "/login",
//         permanent: false,
//       },
//     };
//   }
//   try {
//     const axiosInstance = axiosWithAuth(session.access_token);
//     const response = await axiosInstance.get(STAFF);
//     const staffs: Staff[] = await response.data;

//     return {
//       props: {
//         staffs,
//         session: session,
//       },
//     };
//   } catch (error) {
//     console.error("Error fetching staff data:", error);
//     return {
//       props: {
//         staffs: [],
//       },
//     };
//   }
// }
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Switch,
  Tooltip,
} from "@mui/material";
import PublishIcon from "@mui/icons-material/Publish";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { STAFF } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import Layout from "@/components/ui/Layout";
import {
  Convocation_Location,
  Location,
} from "@/lib/interfaces/commonInterfaces";
import StaffPdfLink from "@/components/Staff/StaffSlipPdf";

interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: { id: string; name: string };
  designation: { id: string; name: string };
  staff_role: { id: string; name: string };
  convocationLocation: Convocation_Location[];
  gender: string;
  emp_id: string;
  isBlocked: boolean;
}

interface Props {
  staffs: Staff[];
}

const StaffList: React.FC<Props> = ({ staffs, session }: Props) => {
  console.log(staffs);
  const router = useRouter();
  const [staff, setStaff] = useState<Staff[]>([]); // Initialize as empty array initially
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState<string>("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const axiosAuth = useAxiosAuth();

  useEffect(() => {
    setStaff([...staffs]); // Copy staffs prop to state
  }, [staffs]);

  useEffect(() => {
    setPage(0);
  }, [search]);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchText = event.target.value.toLowerCase();
    setSearch(searchText);

    // If the search field is cleared, reset the staff list
    if (!searchText) {
      setStaff([...staffs]);
    }
  };

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenDeleteDialog = (id: string) => {
    setDeleteId(id);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteId(null);
  };

  const handleDelete = async () => {
    if (deleteId) {
      try {
        setLoading(true);
        await axiosAuth.delete(`${STAFF}/${deleteId}`);

        const response = await axiosAuth.get(STAFF);
        const updatedStaff: Staff[] = await response.data;

        setStaff(updatedStaff);
        router.replace("/staff/list");
      } catch (error) {
        console.error("Error occurred while deleting staff:", error);
      } finally {
        setLoading(false);
        handleCloseDeleteDialog();
      }
    }
  };

  const filteredStaff = search
    ? staff.filter(
        (s) =>
          s.name.toLowerCase().includes(search) ||
          s.email.toLowerCase().includes(search) ||
          s.department.name.toLowerCase().includes(search) ||
          s.designation.name.toLowerCase().includes(search) ||
          s.staff_role.name.toLowerCase().includes(search) ||
          s.gender.toLowerCase().includes(search) ||
          s.emp_id.toLowerCase().includes(search)
      )
    : staff;

  // Sort staff by name
  filteredStaff.sort((a, b) => a.name.localeCompare(b.name));

  const emptyRows =
    rowsPerPage -
    Math.min(rowsPerPage, filteredStaff.length - page * rowsPerPage);

  const totalPages = Math.ceil(filteredStaff.length / rowsPerPage);

  if (page >= totalPages) {
    setPage(totalPages - 1);
  }

  const handleSwitchChange = async (staffId: string, is_blocked: boolean) => {
    try {
      const axiosInstance = axiosWithAuth(session.access_token);
      await axiosInstance.put(`${STAFF}/${staffId}`, {
        isBlocked: !is_blocked,
      });
      router.replace("/staff/list");
    } catch (error) {
      console.error("Error updating staff status:", error);
    }
  };

  return (
    <Layout>
      <div className="space-y-4">
        <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
          Staff List
        </h3>
        <div className="w-full flex justify-between items-center">
        <TextField  id="outlined-size-normal"  label="Staff" onChange={handleSearch}
            value={search}/>
           
           <div className="space-x-4">

          <Link href={"/staff/add"}>
            <Button
              variant="contained"
              className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
              >
              <AddIcon />
              <span>Add Staff</span>
            </Button>
          </Link>
          <Link href={"/staff/import"}>
            <Button
              variant="contained"
              className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
              >
              <AddIcon />
              <span>Import Staff</span>
            </Button>
          </Link>
              </div>
        </div>

        <div className="w-full">
          <Table>
            <TableHead className="bg-blue-500 text-white">
              <TableRow>
                <TableCell className="text-white font-extrabold">#</TableCell>
                <TableCell className="text-white font-extrabold">
                  Name
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Email
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Phone
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Department
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Designation
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Role
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Gender
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Employee ID
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  {" "}
                  Block
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStaff.length > 0 ? (
                filteredStaff
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((staff, index) => (
                    <TableRow key={staff.id}>
                      <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                      <TableCell>{staff.name}</TableCell>
                      <TableCell>{staff.email}</TableCell>
                      <TableCell>{staff.phone}</TableCell>
                      <TableCell>{staff.department.name}</TableCell>
                      <TableCell>{staff.designation.name}</TableCell>
                      <TableCell>{staff.staff_role.name}</TableCell>
                      <TableCell>{staff.gender}</TableCell>
                      <TableCell>{staff.emp_id}</TableCell>
                      <TableCell>
                        <Switch
                          checked={staff.isBlocked}
                          onClick={() =>
                            handleSwitchChange(staff.id, staff.isBlocked)
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Button>
                          <Link href={`/staff/update/${staff.id}`}>
                            <EditIcon />
                          </Link>
                        </Button>
                        <Button
                          onClick={() => handleOpenDeleteDialog(staff.id)}
                        >
                          <DeleteOutlineIcon />
                        </Button>
                        
                      </TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={11} align="center">
                    No staff found
                  </TableCell>
                </TableRow>
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: 53 * emptyRows }}>
                  <TableCell colSpan={11} />
                </TableRow>
              )}
            </TableBody>
          </Table>
          {filteredStaff.length > 0 && (
            <div className="flex justify-between items-center">
              <FormControl sx={{ m: 1, minWidth: 80 }}>
                <InputLabel>Page</InputLabel>
                <Select
                  autoWidth
                  label="Page"
                  onChange={(e: SelectChangeEvent) =>
                    setPage(parseInt(e.target.value, 10))
                  }
                  value={page.toString()}
                >
                  {Array.from(Array(totalPages).keys()).map((pageNum) => (
                    <MenuItem key={pageNum} value={pageNum}>
                      {pageNum + 1}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TablePagination
                component="div"
                count={filteredStaff.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </div>
          )}

          <Dialog open={Boolean(deleteId)} onClose={handleCloseDeleteDialog}>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this staff member?
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button disabled={loading} onClick={handleCloseDeleteDialog}>
                Cancel
              </Button>
              <Button
                disabled={loading}
                onClick={handleDelete}
                color="primary"
                autoFocus
              >
                {loading ? "Deleting..." : "Confirm"}
              </Button>
            </DialogActions>
          </Dialog>
        </div>
      </div>
    </Layout>
  );
};

export default StaffList;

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
    const response = await axiosInstance.get(STAFF);
    const staffs: Staff[] = await response.data;

    return {
      props: {
        staffs,
        session: session,
      },
    };
  } catch (error) {
    console.error("Error fetching staff data:", error);
    return {
      props: {
        staffs: [],
      },
    };
  }
}
