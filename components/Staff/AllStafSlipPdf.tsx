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
export interface Staff {
  id: string;
  name: string;
  isBlocked: boolean;
  email: string;
  designation: { id: string; name: string };
  department: { id: string; name: string };
  emp_id: string;
  staff_role: { id: string; name: string };
}

interface Props {
  staff: Staff[];
  convocation: string;
  location: string;
  start_date: string;
}

const GuestEntryCards: React.FC<Props> = (props) => (
  <Document>
    {props.staff.map((staff) => (
      <Page key={staff.id} size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.title}>Staff Entry Card</Text>
          {/* <Image
            src={() => Promise.resolve(qrCodeUrl)}
            //   renderAs="svg"
            style={styles.image}
          /> */}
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
            <Text style={styles.value}>{props.convocation}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Venue:</Text>
            <Text style={styles.value}>{props.location}</Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>
              {new Date(props.start_date).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Time:</Text>
            <Text style={styles.value}>
              {new Date(props.start_date).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })}
            </Text>
          </View>
        </View>
        <Text style={styles.footer}>
          This card must be presented at the entrance for entry.
        </Text>
      </Page>
    ))}
  </Document>
);

interface AllStaffPdfLinkProps {
  staff: Staff[];
  convocation: string;
  location: string;
  start_date: string;
}

const AllStaffPdfLink: React.FC<AllStaffPdfLinkProps> = (props) => {
  return (
    <>
      <PDFDownloadLink
        document={
          <GuestEntryCards
            staff={props.staff}
            convocation={props.convocation}
            location={props.location}
            start_date={props.start_date}
          />
        }
        fileName="StaffEntryCards.pdf"
      >
        {({ blob, url, loading, error }) => (
          <>
            {loading ? (
              <CircularProgress color="secondary" />
            ) : (
              <ReceiptIcon className="text-blue-500" />
            )}
            {error && <div>Error</div>}
          </>
        )}
      </PDFDownloadLink>
    </>
  );
};

export default AllStaffPdfLink;
