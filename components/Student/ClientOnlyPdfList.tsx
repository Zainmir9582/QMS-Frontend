// components/ClientOnlyPDFDownloadLink.tsx
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import ReceiptIcon from "@mui/icons-material/Receipt";
import { Student } from "@/lib/interfaces/commonInterfaces";
import QRCode from "qrcode";
import { CircularProgress } from "@mui/material";

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    padding: 30,
  },
  header: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: {
    fontWeight: "bold",
  },
  value: {
    marginLeft: 10,
  },
  image: {
    width: 100,
    height: 100,
  },
});
// Create Document Component
interface Props {
  students: Student[];
}
const GuestEntryCards = ({ students }: Props) => {
  return (
    <Document>
      {students
        .filter((student) => student.location !== null)
        .map((student) => {
          const qrCodeUrl = QRCode.toDataURL(student.id);
          let hours = new Date(student.convocation.start_date).getHours();
          const minutes = new Date(student.convocation.start_date)
            .getMinutes()
            .toString()
            .padStart(2, "0");
          const ampm = hours >= 12 ? "PM" : "AM";

          return (
            <Page size="A4" style={styles.page} key={Math.random()}>
              <Text style={styles.header}>Guest Entry Card</Text>
              <Image
                src={() => Promise.resolve(qrCodeUrl)}
                //   renderAs="svg"
                style={styles.image}
              />
              <View style={styles.section}>
                <View style={styles.row}>
                  <Text style={styles.label}>Name:</Text>
                  <Text style={styles.value}>{student.name}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>CNIC:</Text>
                  <Text style={styles.value}>{student.cnic}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Reg ID:</Text>
                  <Text style={styles.value}>{student.vuid}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Venue:</Text>
                  <Text style={styles.value}>
                    {student?.location?.venueName}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Event:</Text>
                  <Text style={styles.value}>{student.convocation.title}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Date:</Text>
                  <Text style={styles.value}>
                    {new Date(student.convocation.start_date).toDateString()}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Time:</Text>
                  <Text style={styles.value}>
                    {`${hours}:${minutes} ${ampm}`}
                  </Text>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.header}>Accompanied By</Text>
                <View style={styles.row}>
                  <Text style={styles.label}>Name:</Text>
                  <Text style={styles.value}>{"Not implemented"}</Text>
                </View>
                {/* <View style={styles.row}>
          <Text style={styles.label}>ID:</Text>
          <Text style={styles.value}>34101-9915982-0</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Program:</Text>
          <Text style={styles.value}>BS Computer Science</Text>
        </View> */}
              </View>
            </Page>
          );
        })}
    </Document>
  );
};

const AllStudentsPdfLink = (props: { students: Student[] }) => (
  <PDFDownloadLink
    document={<GuestEntryCards students={props.students} />}
    fileName="Slips.pdf"
  >
    {({ blob, url, loading, error }) => (
      <>
        {loading ? <CircularProgress color="secondary" /> : <ReceiptIcon />}
        {error && <div>Error</div>}
      </>
    )}
  </PDFDownloadLink>
);

export default AllStudentsPdfLink;
