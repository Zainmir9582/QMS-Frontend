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
// } from "@mui/material";
// import EditIcon from "@mui/icons-material/Edit";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import AddIcon from "@mui/icons-material/Add";
// import Link from "next/link";
// import React, { useState } from "react";
// import { GetServerSidePropsContext } from "next";
// import { useRouter } from "next/router";
// import { getSession } from "next-auth/react";
// import { axiosWithAuth } from "@/lib/axiosAuth";
// import { LOCATION } from "@/api";
// import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
// import Layout from "@/components/ui/Layout";

// interface Location {
//   id: string;
//   venueName: string;
//   address: string;
//   city: { id: string; name: string };
//   province: { id: string; name: string };
//   zipCode: string;
// }

// interface Props {
//   locations: Location[];
// }

// const LocationList: React.FC<Props> = ({ locations }) => {
//   const router = useRouter();
//   const [location, setLocations] = useState<Location[]>(locations);
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
//   const [search, setSearch] = useState<string>("");
//   const [deleteId, setDeleteId] = useState<string | null>(null); // For delete confirmation dialog
//   const [loading, setLoading] = useState(false);
//   const open = Boolean(anchorEl);
//   const axiosAuth = useAxiosAuth();

//   const handleChange = (event: SelectChangeEvent) => {
//     setPage(+event.target.value);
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

//   const handleClick = (event: React.MouseEvent<HTMLElement>) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const searchText = event.target.value.toLowerCase();
//     setSearch(searchText);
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
//         // Delete the location
//         await axiosAuth.delete(`${LOCATION}/${deleteId}`);

//         // Fetch the updated list of locations
//         const response = await axiosAuth.get(LOCATION);
//         const updatedLocations: Location[] = await response.data;

//         // Update the state with the new list of locations
//         setLocations(updatedLocations);

//         // Navigate to the list of locations page
//         router.replace("/locations/list");
//       } catch (error) {
//         console.error("Error occurred while deleting location:", error);
//       } finally {
//         setLoading(false);
//         handleCloseDeleteDialog();
//       }
//     }
//   };

//   const filteredLocations = locations
//     ? locations.filter((location: Location) => {
//         const searchWords = search
//           .split(" ")
//           .filter((word) => word.trim() !== "");
//         return searchWords.every((word) =>
//           location.venueName.toLowerCase().includes(word)
//         );
//       })
//     : [];

//   // Calculate the total number of pages based on the number of items and the limit per page
//   const totalPages = Math.ceil(filteredLocations.length / rowsPerPage);

//   // Adjust the current page if it exceeds the total number of pages
//   if (page >= totalPages) {
//     setPage(totalPages - 1);
//   }

//   return (
//     <Layout>
//       <div className="space-y-4">
//         <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
//           Location List
//         </h3>
//         <div className="w-full flex justify-between items-center">
//           <TextField
//             type="text"
//             placeholder="Venue"
//             variant="standard"
//             label="Search"
//             onChange={handleSearch}
//             value={search}
//           ></TextField>
//           <Link href={"/locations"}>
//             <Button
//               variant="contained"
//               className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
//             >
//               <AddIcon />
//               <span>Add Location</span>
//             </Button>
//           </Link>
//         </div>

//         <div className="w-full">
//           <Table>
//             <TableHead className="bg-blue-500 text-white">
//               <TableRow>
//                 <TableCell className="text-white font-extrabold">#</TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Location
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Action
//                 </TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredLocations
//                 .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
//                 .map((location, index) => (
//                   <TableRow key={location.id}>
//                     <TableCell>{page * rowsPerPage + index + 1}</TableCell>
//                     <TableCell>
//                       <div>
//                         <p className="flex items-center justify-start text-blue-500 font-light">
//                           {location.venueName}
//                         </p>
//                         <p className="text-emerald-600 ">
//                           <span>{location.address}</span>
//                         </p>
//                         <p className="text-indigo-700 ">
//                           <span>
//                             {location?.city?.name}, {location?.province?.name},{" "}
//                             {location?.zipCode}
//                           </span>
//                         </p>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <Button>
//                         <Link href={`/locations/update/${location.id}`}>
//                           <EditIcon />
//                         </Link>
//                       </Button>
//                       <Button
//                         onClick={() => handleOpenDeleteDialog(location.id)}
//                       >
//                         <DeleteOutlineIcon />
//                       </Button>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//             </TableBody>
//           </Table>
//           <div>
//             <div className="flex justify-between items-center">
//               <FormControl sx={{ m: 1, minWidth: 80 }}>
//                 <InputLabel>Page</InputLabel>
//                 <Select
//                   autoWidth
//                   label="Page"
//                   onChange={handleChange}
//                   value={page.toString()}
//                 >
//                   {Array.from(Array(totalPages).keys()).map((pageNum) => (
//                     <MenuItem key={pageNum} value={pageNum}>
//                       {pageNum + 1}
//                     </MenuItem>
//                   ))}
//                 </Select>
//               </FormControl>
//               <TablePagination
//                 component="div"
//                 colSpan={3}
//                 count={filteredLocations.length}
//                 page={page}
//                 onPageChange={handleChangePage}
//                 rowsPerPage={rowsPerPage}
//                 onRowsPerPageChange={handleChangeRowsPerPage}
//               />
//             </div>
//           </div>

//           <Dialog open={Boolean(deleteId)} onClose={handleCloseDeleteDialog}>
//             <DialogTitle>Confirm Deletion</DialogTitle>
//             <DialogContent>
//               <DialogContentText>
//                 Are you sure you want to delete this location?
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

// export default LocationList;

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
//     const response = await axiosInstance.get(LOCATION);
//     const locations: Location[] = await response.data;

//     return {
//       props: {
//         locations: locations,
//       },
//     };
//   } catch (error) {
//     console.error("Error occurred while fetching locations:", error);
//     return {
//       redirect: {
//         destination: "/login",
//         permanent: false,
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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { GetServerSidePropsContext } from "next";
import { useRouter } from "next/router";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { LOCATION } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import Layout from "@/components/ui/Layout";

interface Location {
  id: string;
  venueName: string;
  address: string;
  city: { id: string; name: string };
  province: { id: string; name: string };
  zipCode: string;
}

interface Props {
  locations: Location[];
}

const LocationList: React.FC<Props> = ({ locations }) => {
  const router = useRouter();
  const [location, setLocations] = useState<Location[]>(locations);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>(locations);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState<string>("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const open = Boolean(anchorEl);
  const axiosAuth = useAxiosAuth();

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredLocations(location);
    } else {
      const searchText = search.toLowerCase();
      const filtered = location.filter((loc) =>
        loc.venueName.toLowerCase().includes(searchText)
      );
      setFilteredLocations(filtered);
      setPage(0); // Reset to first page when filtering
    }
  }, [search, location]);

  const handleChange = (event: SelectChangeEvent) => {
    setPage(+event.target.value);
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

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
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
        await axiosAuth.delete(`${LOCATION}/${deleteId}`);

        const response = await axiosAuth.get(LOCATION);
        const updatedLocations: Location[] = await response.data;
        setLocations(updatedLocations);
        setFilteredLocations(updatedLocations);
      } catch (error) {
        console.error("Error occurred while deleting location:", error);
      } finally {
        setLoading(false);
        handleCloseDeleteDialog();
      }
    }
  };

  const totalPages = Math.ceil(filteredLocations.length / rowsPerPage);

  if (page >= totalPages && totalPages > 0) {
    setPage(totalPages - 1);
  }

  return (
    <Layout>
      <div className="space-y-4">
        <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
          Location List
        </h3>
        <div className="w-full flex justify-between items-center">
        <TextField  id="outlined-size-normal"  label="Location" onChange={handleSearch}
            value={search}/>
           
          <Link href={"/locations"}>
            <Button
              variant="contained"
              className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
            >
              <AddIcon />
              <span>Add Location</span>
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
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLocations.length > 0 ? (
                filteredLocations
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((location, index) => (
                    <TableRow key={location.id}>
                      <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                      <TableCell>
                        <div>
                          <p className="flex items-center justify-start text-blue-500 font-light">
                            {location.venueName}
                          </p>
                          <p className="text-emerald-600 ">
                            <span>{location.address}</span>
                          </p>
                          <p className="text-indigo-700 ">
                            <span>
                              {location?.city?.name}, {location?.province?.name},{" "}
                              {location?.zipCode}
                            </span>
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button>
                          <Link href={`/locations/update/${location.id}`}>
                            <EditIcon />
                          </Link>
                        </Button>
                        <Button
                          onClick={() => handleOpenDeleteDialog(location.id)}
                        >
                          <DeleteOutlineIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    No locations found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {filteredLocations.length > 0 && (
            <div>
              <div className="flex justify-between items-center">
                <FormControl sx={{ m: 1, minWidth: 80 }}>
                  <InputLabel>Page</InputLabel>
                  <Select
                    autoWidth
                    label="Page"
                    onChange={handleChange}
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
                  colSpan={3}
                  count={filteredLocations.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </div>
            </div>
          )}

          <Dialog open={Boolean(deleteId)} onClose={handleCloseDeleteDialog}>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogContent>
              <DialogContentText>
                Are you sure you want to delete this location?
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

export default LocationList;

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
    const response = await axiosInstance.get(LOCATION);
    const locations: Location[] = await response.data;

    return {
      props: {
        locations,
      },
    };
  } catch (error) {
    console.error("Error fetching locations:", error);
    return {
      props: {
        locations: [],
      },
    };
  }
}
