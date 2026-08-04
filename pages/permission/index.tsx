import { styled } from "@mui/material/styles";
import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
import MuiAccordion, { AccordionProps } from "@mui/material/Accordion";
import MuiAccordionSummary, {
  AccordionSummaryProps,
} from "@mui/material/AccordionSummary";
import MuiAccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  SelectChangeEvent,
  TableRow,
  TextField,
} from "@mui/material";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import SwapVertTwoToneIcon from "@mui/icons-material/SwapVertTwoTone";

import React, { useState } from "react";
import { GetServerSidePropsContext } from "next";
import { getSession } from "next-auth/react";
import { stringify } from "querystring";
import { axiosWithAuth } from "@/lib/axiosAuth";
import { PERMISSIONS } from "@/api";
import Layout from "@/components/ui/Layout";
import { Permission } from "@/lib/interfaces/users-pagedata";
import { MetaData } from "@/lib/interfaces/commonInterfaces";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface PermissionPage {
  data: Permission[];
  meta: MetaData;
}
function Permissions(props: PermissionPage) {
  const [permission, setPermission] = useState("");
  const [searchResult, setSearchResult] = useState(""); // State to store search term
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams);
  const pathname = usePathname();
  const Accordion = styled((props: AccordionProps) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
  ))(({ theme }) => ({
    border: `1px solid ${theme.palette.divider}`,
    "&:not(:last-child)": {
      borderBottom: 0,
    },
    "&::before": {
      display: "none",
    },
  }));

  const AccordionSummary = styled((props: AccordionSummaryProps) => (
    <MuiAccordionSummary
      expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
      {...props}
    />
  ))(({ theme }) => ({
    backgroundColor:
      theme.palette.mode === "dark"
        ? "rgba(255, 255, 255, .05)"
        : "rgba(0, 0, 0, .03)",
    flexDirection: "row-reverse",
    "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
      transform: "rotate(90deg)",
    },
    "& .MuiAccordionSummary-content": {
      marginLeft: theme.spacing(1),
    },
  }));

  const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding: theme.spacing(2),
    borderTop: "1px solid rgba(0, 0, 0, .125)",
  }));
  const [expanded, setExpanded] = React.useState<string | false>("panel1");
  const handleChange =
    (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
      setExpanded(newExpanded ? panel : false);
    };

  // handle page change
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
    setPermission("");
    if (!searchTerm) {
      // const params = new URLSearchParams(router.query);
      params.delete("search");
      router.replace(`${pathname}?${params.toString()}`);
      setSearchResult("");
      return;
    }
    try {
      const params = new URLSearchParams();
      // Set the 'search' parameter in the query with the new search term
      params.set("search", event.target.value);
      router.replace(`/permission?${params.toString()}`);
      // const searchData = searchResponce.data;
    } catch (error) {
      console.error("Error while searching", error);
      setSearchResult("");
    }
  };
  return (
    <Layout>
      <div className="container mx-auto max-w-2xl">
        <div className="space-y-4">
          <h1 className="text-lg font-bold text-center my-3">
            Permission List
          </h1>
          <div className="w-full">
            <div className="flex space-x-3">
              <TextField
                type="text"
                placeholder="Permission"
                variant="standard"
                label="Permission"
                onChange={handleSearch}
              ></TextField>
            </div>
          </div>
          <div>
            <Accordion className="bg-blue-500">
              <Typography className="my-2.5 ml-2.5 font-bold">
                Permissions{" "}
                <span className="cursor-pointer">
                  <SwapVertTwoToneIcon />
                </span>
              </Typography>
            </Accordion>

            {props.data.map((permission) => (
              <Accordion onChange={handleChange("panel1")} key={permission.id}>
                <AccordionSummary
                  aria-controls="panel1d-content"
                  id="panel1d-header"
                  className="bg-blue-300"
                >
                  <Typography className="font-bold">
                    {permission.name}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ padding: 0 }}>
                  <ol className=" ">
                    {permission.children.map((i) => (
                      <li className="bg-blue-100 w-full p-2 pl-16" key={i.id}>
                        <ArrowRightIcon /> {i.name}
                      </li>
                    ))}
                  </ol>
                </AccordionDetails>
              </Accordion>
            ))}
          </div>
        </div>
        <div className="w-full mt-4">
          <div className="flex justify-between">
            <div className="space-x-4">
              <FormControl>
                <InputLabel>Page</InputLabel>
                <Select
                  value={String(props.meta.page)}
                  onChange={handlePageChange}
                  label="Page"
                >
                  {Array.from(
                    { length: props.meta.pageCount },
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
                  value={String(props.meta.take)}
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
              count={props.meta.pageCount}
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
      </div>
    </Layout>
  );
}

export default Permissions;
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
    const response = await axiosInstance.get(
      `${PERMISSIONS}/pagedata?${query}`
    );
    console.log(response.data);
    // Extracting provinces data and metadata
    return {
      props: response.data,
    };

    // Formatting provinces
  } catch (error) {
    console.error("Error fetching permissions:", error);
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
