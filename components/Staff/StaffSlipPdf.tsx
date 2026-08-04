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
import { Convocation_Location } from "@/lib/interfaces/commonInterfaces";
import QRCode from "qrcode";
import { CircularProgress } from "@mui/material";

const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);
interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  isBlocked: boolean;
  gender: string;
  emp_id: string;
  convocation: string;
  location: string;
  department: string;
  designation: string;
  staff_role: string;
  start_date: Date;
}
// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#E4E4E4",
    padding: 30,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 20,
    color: "#003366",
  },
  field: {
    flexDirection: "row",
    marginBottom: 10,
  },
  label: {
    width: 120,
    fontWeight: "bold",
    color: "#003366",
  },
  value: {
    flex: 1,
  },
  footer: {
    position: "absolute",
    fontSize: 12,
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: "center",
    color: "grey",
  },
  image: {
    width: 100,
    height: 100,
  },
});

// Create Document Component

const GuestEntryCard = (staff: {
  id: string;
  name: string;
  email: string;
  phone: string;
  isBlocked: boolean;
  gender: string;
  emp_id: string;
  convocation: string;
  location: string;
  department: string;
  designation: string;
  staff_role: string;
  start_date: Date;
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  useEffect(() => {
    QRCode.toDataURL(staff.id).then((data) => {
      setQrCodeUrl(data);
    });
    console.log(staff);
  }, []);
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.title}>Staff Entry Card</Text>
          <Image
            src={() => Promise.resolve(qrCodeUrl)}
            //   renderAs="svg"
            style={styles.image}
          />
          <View style={styles.field}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{staff.name}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Employee ID:</Text>
            <Text style={styles.value}>{staff.emp_id}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Department:</Text>
            <Text style={styles.value}>{staff.department.name}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Designation:</Text>
            <Text style={styles.value}>{staff.designation.name}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Role:</Text>
            <Text style={styles.value}>{staff.staff_role.name}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Event:</Text>
            {/* <Text style={styles.value}>{staff.convocation}</Text> */}
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Venue:</Text>
            {/* <Text style={styles.value}>{staff.location}</Text> */}
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Date:</Text>
            {/* <Text style={styles.value}>
              {staff.convocationLocation.convocation[0].start_date.toLocaleDateString()}
            </Text> */}
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Time:</Text>
            {/* <Text style={styles.value}>
              {staff.start_date.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })}
            </Text> */}
          </View>
        </View>
        <Text style={styles.footer}>
          This card must be presented at the entrance for entry.
        </Text>
      </Page>
    </Document>
  );
};

const StaffPdfLink = (props: {
  staff: {
    id: string;
    name: string;
    email: string;
    phone: string;
    isBlocked: boolean;
    gender: string;
    emp_id: string;
    convocation: string;
    location: string;
    department: string;
    designation: string;
    staff_role: string;
    start_date: Date;
  };
}) => {
  console.log(props);
  return (
    <PDFDownloadLink
      document={
        <GuestEntryCard
          id={props.staff.id}
          name={props.staff.name}
          phone={props.staff.phone}
          convocation={props.staff.convocation}
          location={props.staff.location}
          department={props.staff.department}
          designation={props.staff.designation}
          email={props.staff.email}
          emp_id={props.staff.emp_id}
          isBlocked={props.staff.isBlocked}
          gender={props.staff.gender}
          staff_role={props.staff.staff_role}
          start_date={props.staff.start_date}
        />
      }
      fileName="StaffEntryCard.pdf"
    >
      {({ blob, url, loading, error }) =>
        loading ? (
          <CircularProgress />
        ) : (
          <ReceiptIcon className="text-blue-500" />
        )
      }
    </PDFDownloadLink>
  );
};

export default StaffPdfLink;
