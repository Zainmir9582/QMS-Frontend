import { CITIES, PROVINCES } from "@/api";
import Layout from "@/components/ui/Layout";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { City, MetaData, Province } from "@/lib/interfaces/commonInterfaces";
import AddIcon from "@mui/icons-material/Add";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import EditIcon from "@mui/icons-material/Edit";
import {
  Button,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Pagination,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  useTheme,
} from "@mui/material";
import { GetServerSidePropsContext } from "next";
import { getSession, useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { useRouter } from "next/router";
import { usePathname, useSearchParams } from "next/navigation";
import { stringify } from "querystring";

interface PageProps {
  provinces: Province[];
  pagedata: {
    data: City[];
    meta: MetaData;
  };
}

// Main Body
const Cities = (props: PageProps) => {
  const [province, setProvince] = useState("ALL");
  const [searchResult, setSearchResult] = useState(""); // State to store search term
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();

  // To Capitilize first letter
  function capitalizeFirstLetter(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  const axiosWithAuth = useAxiosAuth();
  // Pagination
  const handlePageChange = (event: SelectChangeEvent) => {
    params.set("page", String(event.target.value));
    router.replace(`${pathname}?${params.toString()}`);
  };
  const handleRowsChange = (event: SelectChangeEvent) => {
    // setRows(+event.target.value);
    console.log(event);
    params.set("take", event.target.value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  // handle Searching
  const handleSearch = async (event: { target: { value: any } }) => {
    const searchTerm = event.target.value;
    setProvince("ALL");
    if (!searchTerm) {
      // const params = new URLSearchParams(router.query);
      params.delete("search");
      router.replace(`${pathname}?${params.toString()}`);
      setSearchResult("");
      return;
    }
    try {
      // const searchResponce = await axiosWithAuth.get(
      //   `http://localhost:3000/provinces/pagedata?search=${searchTerm}`
      // );
      const params = new URLSearchParams();
      // Set the 'search' parameter in the query with the new search term
      params.set("search", event.target.value);
      router.replace(`/cities?${params.toString()}`);
      // const searchData = searchResponce.data;
    } catch (error) {
      console.error("Error while searching", error);
      setSearchResult("");
    }
  };

  // handle provinces select
  const handleProvince = async (event: { target: { value: any } }) => {
    const selectedProvince = event.target.value;
    setSearchResult("");
    if (selectedProvince === "ALL") {
      // If "ALL" is selected, reset the province state and display all data
      params.delete("selectprovince");
      router.push(`${pathname}?${params.toString()}`);
      setProvince("ALL");
      return;
    }

    try {
      // Set the selected province in the state
      setProvince(selectedProvince);
      params.set("selectprovince", selectedProvince);
      console.log(params);
      // Set the 'select' parameter in the query with the selected province value
      router.replace(`/cities?${params.toString()}`);
    } catch (error) {
      console.error("Error while selecting", error);
      setProvince("");
    }
  };
  return (
    <Layout>
      <div>
        <div>
          <h1 className="text-lg font-bold text-center">Province list</h1>
          <div className="grid  md:grid-cols-3 gap-x-64  gap-y-2 ">
            {/* Search */}
            <div>
              <TextField
                label="City"
                id="outlined-size-small"
                size="small"
                className="w-full"
                onChange={handleSearch}
              />
            </div>
            {/* Dropdown */}
            <div>
              <FormControl size="small" className="w-full">
                <InputLabel id="demo-select-small-label">Provinces</InputLabel>
                <Select
                  labelId="demo-select-small-label"
                  id="demo-select-small"
                  label="Provinces"
                  value={province}
                  defaultValue="default"
                  onChange={handleProvince}
                  // disabled={loading}
                >
                  <MenuItem value="ALL">ALL</MenuItem>
                  {props.provinces.map((prove) => (
                    <MenuItem key={prove.id} value={prove.id}>
                      {prove.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
            {/* Button */}
            <div className="md:mr-2 mt-2 mb-2">
              <Link
                href={"/cities/add"}
                className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded no-underline"
              >
                <AddIcon />
                Add City
              </Link>
            </div>
          </div>
        </div>
        {/* ProvinceList */}
        <TableContainer sx={{ maxHeight: 1023 }}>
          <Table aria-label="customized table">
            <TableHead className="bg-blue-500">
              <TableRow>
                <TableCell className="text-white" align="center">
                  Sr#
                </TableCell>
                <TableCell className="text-white" align="center">
                  Province
                </TableCell>
                <TableCell className="text-white " align="center">
                  City
                </TableCell>
                <TableCell align="center" className="text-white">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {props.pagedata.data.map((city, index) => (
                <TableRow key={city.id}>
                  <TableCell align="center">{index + 1}</TableCell>
                  <TableCell align="center">{city.province.name}</TableCell>
                  <TableCell align="center">
                    {capitalizeFirstLetter(city.name)}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit User">
                      <Button
                        href={`/cities/edit/${city.id}`}
                        LinkComponent={Link}
                      >
                        <EditIcon />
                      </Button>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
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
                <MenuItem key={Math.random()} value={10}>
                  10
                </MenuItem>
                <MenuItem key={Math.random()} value={25}>
                  25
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
    </Layout>
  );
};

export default Cities;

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
    const response = await axiosInstance.get(`${CITIES}/pagedata?${query}`);
    // Extracting provinces data and metadata
    return {
      props: response.data,
    };

    // Formatting provinces
  } catch (error) {
    console.error("Error fetching provinces:", error);
    return {
      props: {
        provinces: [],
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
