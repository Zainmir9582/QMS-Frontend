import {
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
} from "@mui/material";
import React from "react";
import { useRouter } from "next/router";
import { GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { ROLES } from "@/api";
import Layout from "@/components/ui/Layout";

interface Role {
  id: string;
  name: string;
}

interface PageProps {
  roles: Role[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

function Roles({ roles, meta }: PageProps) {
  const [data, setData] = React.useState<Role[]>(roles);
  const [page, setPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [search, setSearch] = React.useState("");
  const [filteredData, setFilteredData] = React.useState<Role[]>(roles);

  React.useEffect(() => {
    if (search === "") {
      setFilteredData(roles);
      setPage(1); // Reset to the first page
    } else {
      const lowercasedSearch = search.toLowerCase();
      const filtered = roles.filter((role) =>
        role.name.toLowerCase().includes(lowercasedSearch)
      );
      setFilteredData(filtered);
      setPage(1); // Reset to the first page
    }
  }, [search, roles]);

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage + 1); // Increment by 1 to match server-side pagination
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1); // Reset page number when rows per page changes
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value.trim().toLowerCase());
  };

  return (
    <Layout>
      <div className="space-y-4">
      <h3 className="font-bold text-3xl mt-6 text-blue-500 text-center">
          Role List
        </h3>
        <div className="w-full">
          <div className="flex space-x-3">
            <TextField
              id="outlined-size-normal"
              label="Role"
              onChange={handleSearch}
              value={search}
              sx={{ height: "3.5rem" }} // Reduced height
            />
          </div>
        </div>
        <div className="w-full">
          <Table className="">
            <TableHead className="bg-blue-500 text-white">
              <TableRow className="">
                <TableCell className="text-white font-extrabold"></TableCell>
                <TableCell className="text-white font-extrabold">#</TableCell>
                <TableCell className="text-white font-extrabold space-x-6">
                  <span>Role</span>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData
                  .slice(
                    (page - 1) * rowsPerPage,
                    (page - 1) * rowsPerPage + rowsPerPage
                  )
                  .map((role, index) => (
                    <TableRow className="" key={role.id}>
                      <TableCell className=""></TableCell>
                      <TableCell className="">{index + 1}</TableCell>
                      <TableCell className="">{role.name}</TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    No roles found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {filteredData.length > 0 && (
            <div className="flex justify-between mt-2">
              <Select
                defaultValue={rowsPerPage}
                label="Rows Per Page"
                onChange={(e) => {
                  setRowsPerPage(+e.target.value);
                  setPage(1); // Reset page number when rows per page changes
                }}
              >
                <MenuItem value={1}>1</MenuItem>
                <MenuItem value={5}>5</MenuItem>
                <MenuItem value={10}>10</MenuItem>
              </Select>
              <TablePagination
                component="div"
                count={filteredData.length}
                page={page - 1} // Decrement by 1 to match material-ui's zero-based indexing
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Roles;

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
    const response = await axiosInstance.get(`${ROLES}/pagedata`);
    return {
      props: {
        roles: response.data.pagedata.data,
        meta: response.data.pagedata.meta,
      },
    };
  } catch (error) {
    console.error("Error fetching roles:");
    return {
      props: {
        roles: [],
        meta: {
          page: 1,
          take: 10,
          itemCount: 0,
          pageCount: 0,
          hasPreviousPage: false,
          hasNextPage: false,
        },
      },
    };
  }
}
