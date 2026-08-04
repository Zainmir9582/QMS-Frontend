// import {
//   Button,
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   SelectChangeEvent,
//   Switch,
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TablePagination,
//   TableRow,
//   TextField,
// } from "@mui/material";
// import EditIcon from "@mui/icons-material/Edit";
// import AddIcon from "@mui/icons-material/Add";
// import Link from "next/link";

// import React, { useState } from "react";
// import { Router, useRouter } from "next/router";
// import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
// import Layout from "@/components/ui/Layout";
// import VisibilityIcon from "@mui/icons-material/Visibility";
// import Convocation from "@/pages/convocations";
// import axios from "axios";
// import { axiosWithAuth } from "@/lib/axiosAuth";

// import { format } from "date-fns";
// import { CONVOCATIONS } from "@/api";

// interface Props {
//   convocations: Convocation[];
// }

// const ConvocationList = ({ convocations, session }: Props) => {
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [search, setSearch] = useState<string>("");
//   const [open, setOpen] = useState(false);
//   const router = useRouter();
//   const [searchTerm, setSearchTerm] = useState("");
//   const handleSwitchChange = async (
//     convocationId: string,
//     is_convo_active: boolean
//   ) => {
//     try {
//       const axiosInstance = axiosWithAuth(session.access_token);
//       const response = await axiosInstance.put(
//         `${CONVOCATIONS}/${convocationId}`,
//         {
//           is_active: !is_convo_active,
//         }
//       );
//       router.replace("/convocations");
//     } catch (error) {
//       console.error("Error updating convocation:", error);
//     }
//   };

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

//   const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const searchText = event.target.value.toLowerCase();
//     setSearch(searchText);
//     if (searchText === "") {
//       window.location.reload();
//     }
//   };

//   const filteredLocations = convocations
//     ? convocations
//         .filter((convocation: Convocation) => {
//           if (!search) return true; // If search is empty, show all items
//           const searchWords = search
//             .split(" ")
//             .filter((word) => word.trim() !== "");
//           return searchWords.some((word) =>
//             convocation.title.toLowerCase().includes(word)
//           );
//         })
//         .sort((a, b) => a.title.localeCompare(b.title)) // Sort alphabetically by title
//     : [];

//   const totalPages = Math.ceil(filteredLocations.length / rowsPerPage);

//   if (page >= totalPages) {
//     setPage(totalPages - 1);
//   }

//   return (
//     <Layout>
//       <div className="space-y-4">
//         <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
//           Convocation List
//         </h3>
//         <div className="w-full flex justify-between items-center">
//           <TextField
//             type="text"
//             placeholder="Title"
//             variant="standard"
//             label="Search"
//             onChange={handleSearch}
//             value={search}
//           ></TextField>
//           <Link href={"/convocations/add"}>
//             <Button
//               variant="contained"
//               className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
//             >
//               <AddIcon />
//               <span>Add Convocation</span>
//             </Button>
//           </Link>
//         </div>

//         <div className="w-full overflow-x-scroll">
//           <Table>
//             <TableHead className="bg-blue-500 text-white">
//               <TableRow>
//                 <TableCell className="text-white font-extrabold">#</TableCell>
//                 <TableCell className="text-white font-extrabold md:min-w-[100px] md:max-w-[200px] title-cell whitespace-nowrap md:whitespace-normal truncate">
//                   Title
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Start Date
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Status
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Action
//                 </TableCell>
//                 <TableCell className="text-white font-extrabold">
//                   Location
//                 </TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredLocations
//                 .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
//                 .map((convocation, index) => (
//                   <TableRow key={index}>
//                     <TableCell>{page * rowsPerPage + index + 1}</TableCell>
//                     <TableCell className="truncate">
//                       <p className="truncate">
//                         {convocation.title.length > 30
//                           ? convocation.title.slice(0, 30) + "..."
//                           : convocation.title}
//                       </p>
//                     </TableCell>
//                     <TableCell>
//                       <div>
//                         <p>
//                           {convocation.start_date
//                             ? format(
//                                 new Date(convocation.start_date),
//                                 "MM/dd/yyyy"
//                               )
//                             : "N/A"}
//                         </p>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <button className="btn-sort">
//                         <Switch
//                           checked={convocation.is_active}
//                           onClick={() =>
//                             handleSwitchChange(
//                               convocation.id,
//                               convocation.is_active
//                             )
//                           }
//                         />
//                       </button>
//                     </TableCell>
//                     <TableCell>
//                       <Button>
//                         <Link href={`/convocations/update/${convocation.id}`}>
//                           <EditIcon />
//                         </Link>
//                       </Button>
//                       <Link href={`/convocations/view/${convocation.id}`}>
//                         <Button>
//                           <VisibilityIcon />
//                         </Button>
//                       </Link>
//                     </TableCell>
//                     <TableCell>
//                       {" "}
//                       <Link
//                         href={`/convocations/convocationLocation/${convocation.id}`}
//                       >
//                         <Button>
//                           <AddIcon />
//                         </Button>
//                       </Link>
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
//         </div>
//       </div>
//     </Layout>
//   );
// };

// export default ConvocationList;

import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import Link from "next/link";

import React, { useState } from "react";
import { useRouter } from "next/router";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import Layout from "@/components/ui/Layout";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Convocation from "@/pages/convocations";
import { axiosWithAuth } from "@/lib/axiosAuth";

import { format } from "date-fns";
import { CONVOCATIONS } from "@/api";

interface Props {
  convocations: Convocation[];
}

const ConvocationList = ({ convocations, session }: Props) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState<string>("");
  const router = useRouter();

  const handleSwitchChange = async (
    convocationId: string,
    is_convo_active: boolean
  ) => {
    try {
      const axiosInstance = axiosWithAuth(session.access_token);
      await axiosInstance.put(`${CONVOCATIONS}/${convocationId}`, {
        is_active: !is_convo_active,
      });
      router.replace("/convocations");
    } catch (error) {
      console.error("Error updating convocation:", error);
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

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const searchText = event.target.value.toLowerCase();
    setSearch(searchText);
    setPage(0); // Reset to first page on new search
  };

  const filteredConvocations = convocations
    ? convocations.filter((convocation: Convocation) => {
        if (!search) return true;
        return convocation.title.toLowerCase().includes(search);
      })
    : [];

  const totalPages = Math.ceil(filteredConvocations.length / rowsPerPage);

  return (
    <Layout>
      <div className="space-y-4">
        <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
          Convocation List
        </h3>
        <div className="w-full flex justify-between items-center">
          {/* <TextField
            type="text"
            placeholder="Title"
            variant="standard"
            label="Search"
            onChange={handleSearch}
            value={search}
          ></TextField> */}
          {/* <TextField
            id="outlined-basic"
            label="Search"
            variant="outlined"
            onChange={handleSearch}
            value={search}
          /> */}
           <TextField  id="outlined-size-normal"  label="Convocation" onChange={handleSearch}
            value={search}/>
           
          <Link href={"/convocations/add"}>
            <Button
              variant="contained"
              className="btn-primary transition ease-in-out delay-150 bg-blue-500 hover:-translate-y-1 hover:scale-110 hover:bg-blue-700 duration-400 ..."
            >
              <AddIcon />
              <span>Add Convocation</span>
            </Button>
          </Link>
        </div>

        <div className="w-full overflow-x-scroll">
          <Table>
            <TableHead className="bg-blue-500 text-white">
              <TableRow>
                <TableCell className="text-white font-extrabold">#</TableCell>
                <TableCell className="text-white font-extrabold md:min-w-[100px] md:max-w-[200px] title-cell whitespace-nowrap md:whitespace-normal truncate">
                  Title
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Start Date
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Status
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Action
                </TableCell>
                <TableCell className="text-white font-extrabold">
                  Location
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredConvocations.length > 0 ? (
                filteredConvocations
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((convocation, index) => (
                    <TableRow key={index}>
                      <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                      <TableCell className="truncate">
                        <p className="truncate">
                          {convocation.title.length > 30
                            ? convocation.title.slice(0, 30) + "..."
                            : convocation.title}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>
                            {convocation.start_date
                              ? format(
                                  new Date(convocation.start_date),
                                  "MM/dd/yyyy"
                                )
                              : "N/A"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <button className="btn-sort">
                          <Switch
                            checked={convocation.is_active}
                            onClick={() =>
                              handleSwitchChange(
                                convocation.id,
                                convocation.is_active
                              )
                            }
                          />
                        </button>
                      </TableCell>
                      <TableCell>
                        <Button>
                          <Link href={`/convocations/update/${convocation.id}`}>
                            <EditIcon />
                          </Link>
                        </Button>
                        <Link href={`/convocations/view/${convocation.id}`}>
                          <Button>
                            <VisibilityIcon />
                          </Button>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/convocations/convocationLocation/${convocation.id}`}
                        >
                          <Button>
                            <AddIcon />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No convocations found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {filteredConvocations.length > 0 && (
            <div>
              <div className="flex justify-between items-center">
                <FormControl sx={{ m: 1, minWidth: 80 }}>
                  <InputLabel>Page</InputLabel>
                  <Select
                    autoWidth
                    label="Page"
                    onChange={(event: SelectChangeEvent) =>
                      setPage(+event.target.value)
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
                  colSpan={3}
                  count={filteredConvocations.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ConvocationList;
