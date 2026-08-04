import PersonIcon from "@mui/icons-material/Person";
import MailIcon from "@mui/icons-material/Mail";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import { toast } from "react-toastify";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import FileUploadIcon from "@mui/icons-material/FileUpload";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";
import { IMPORTS } from "@/api";
import useAxiosAuth from "@/lib/hooks/useAxiosAuth";
import { useRouter } from "next/router";
import trimStrings from "@/lib/trimString";

type FileData = {
  name: string;
  cnic: string;
  vuid: string;
  degreeprogram: string;
  studyprogram: string;
  convocation: string;
  address: string;
  phone: string;
  gender: string;
  email: string;
  location: string;
};

const FileUpload = () => {
  const [data, setData] = useState<FileData[]>([]);
  const [fileSelected, setFileSelected] = useState(false);
  const [duplicateData, setDuplicateData] = useState<FileData[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const axiosInstance = useAxiosAuth();
  const router = useRouter();
  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    const reader = new FileReader();

    reader.onload = (e: ProgressEvent<FileReader>) => {
      const binaryStr = e.target?.result || "";
      const workbook = XLSX.read(binaryStr, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData: FileData[] = XLSX.utils.sheet_to_json(
        sheet
      ) as FileData[];
      // console.log(
      //   jsonData,
      //   jsonData.map((d) => trimStrings(d))
      // );
      // setData(jsonData);
      setData(jsonData.map((d) => trimStrings(d)) as FileData[]);
      setFileSelected(true); // Set fileSelected to true when file is loaded
    };

    reader.readAsBinaryString(file);
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
  });

  const validateData = () => {
    const emptyFields = data.filter(
      (row) =>
        !row.name ||
        !row.cnic ||
        !row.vuid ||
        !row.degreeprogram ||
        !row.studyprogram ||
        !row.convocation ||
        !row.address ||
        !row.phone ||
        !row.gender ||
        !row.email ||
        !row.location
    );

    if (emptyFields.length > 0) {
      toast.error(
        "Some fields are empty. Please fill in all required fields.",
        {
          autoClose: 5000,
        }
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateData()) return;

    try {
      const response = await axiosInstance.post(IMPORTS, data);

      console.log(response.data);

      // Check for duplicate students in the response
      if (
        response.data.duplicateStudents &&
        response.data.duplicateStudents.length > 0
      ) {
        setDuplicateData(response.data.duplicateStudents);
        setOpenDialog(true);
        toast.info("Duplicates found. Please review the data.", {
          autoClose: 3000,
        });
      } else if (!response.data.errors || response.data.errors.length === 0) {
        toast.success("Student data submitted successfully!", {
          autoClose: 3000,
        });
        router.push("/students");
      }
      // Check for errors in the response
      if (response.data.errors && response.data.errors.length > 0) {
        // Join the error messages into a single string
        const errorMessage = response.data.errors.join(", ");
        toast.error(`Errors found: ${errorMessage}`, {
          autoClose: 5000,
        });
      }
    } catch (error) {
      // console.error("Error submitting data:", error);
      toast.error("Error submitting data. Please try again later.", {
        autoClose: 5000,
      });
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleDownload = () => {
    const worksheet = XLSX.utils.json_to_sheet(duplicateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Duplicates");
    XLSX.writeFile(workbook, "duplicate_entries.xlsx");
  };

  return (
    <>
      <form
      //    onSubmit={handleSubmit}
      >
        <div>
          <Box {...getRootProps()} textAlign="center" mb={4}>
            <input {...getInputProps()} />
            <Button variant="contained" component="span">
              Select Excel File
              <FileUploadIcon />
            </Button>
          </Box>
        </div>

        <div className="p-3">
          <div className="mb-2 flex justify-between items-center">
            {/* Back student */}
            <Link
              href="/students"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded no-underline"
            >
              Back
            </Link>
            {/* Submit Students */}
            {fileSelected && (
              <Button
                className="btn-primary"
                // type="submit"
                // disabled={loading}
                onClick={handleSubmit}
                variant="contained"
              >
                Submit
                <KeyboardDoubleArrowRightIcon />
              </Button>
            )}
          </div>
          {data.length > 0 && (
            <div className="overflow-x-scroll">
              <Table className="">
                <TableHead className="bg-blue-500 text-white ">
                  <TableRow className="">
                    <TableCell className=" text-white font-extrabold text-center">
                      <span>Sr#</span>
                    </TableCell>
                    <TableCell className=" text-white font-extrabold ">
                      Student
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      CNIC
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Degree
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Study Program
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Gender
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Convocation
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Location
                    </TableCell>
                    <TableCell className=" text-white font-extrabold text-center">
                      Address
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-center">{index + 1}</TableCell>
                      <TableCell>
                        <PersonIcon className="fill-blue-500 size-5" />
                        {row.name}({row.vuid}) <br></br>
                        <Tooltip title={row.email}>
                          <MailIcon className="fill-blue-500 size-5" />
                        </Tooltip>
                        <Tooltip title={row.phone}>
                          <LocalPhoneIcon className="fill-blue-500 size-5" />
                        </Tooltip>
                      </TableCell>
                      <TableCell className="text-center">{row.cnic}</TableCell>
                      <TableCell className="text-center">
                        {row.degreeprogram}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.studyprogram}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.gender}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.convocation}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.location}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.address}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
        {/* Dialog for displaying duplicates */}
        <Dialog open={openDialog} onClose={handleCloseDialog}>
          <DialogTitle className="font-bold content-center">
            Duplicate Entries
          </DialogTitle>
          <DialogContent>
            <Table>
              <TableHead className="bg-blue-500 text-white ">
                <TableRow className="">
                  <TableCell className=" text-white font-extrabold text-center">
                    <span>Sr#</span>
                  </TableCell>
                  <TableCell className=" text-white font-extrabold ">
                    Name
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    Vuid
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    CNIC
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    Email
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    Convocation
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    Location
                  </TableCell>
                  <TableCell className=" text-white font-extrabold text-center">
                    Address
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {duplicateData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.vuid}</TableCell>
                    <TableCell>{row.cnic}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.convocation}</TableCell>
                    <TableCell>{row.location}</TableCell>
                    <TableCell>{row.address}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleDownload} color="primary">
              Download
              <FileDownloadIcon />
            </Button>
            <Button onClick={handleCloseDialog} color="secondary">
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </form>
    </>
  );
};

export default FileUpload;
