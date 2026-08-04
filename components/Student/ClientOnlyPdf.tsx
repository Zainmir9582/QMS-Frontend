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
  student: Student;
}
const GuestEntryCard = ({ student }: Props) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  useEffect(() => {
    QRCode.toDataURL(student.id).then((data) => {
      setQrCodeUrl(data);
    });
  }, []);
  return (
    <Document>
      <Page size="A4" style={styles.page}>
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
            <Text style={styles.value}>{student?.location?.venueName}</Text>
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
              {new Date(student.convocation.start_date).toLocaleTimeString(
                "en-US",
                { hour: "numeric", minute: "numeric", hour12: true }
              )}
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
    </Document>
  );
};

const ClientOnlyPDFDownloadLink = (props: { student: Student }) => (
  <PDFDownloadLink
    document={<GuestEntryCard student={props.student} />}
    fileName="example.pdf"
  >
    {({ blob, url, loading, error }) =>
      loading ? <CircularProgress /> : <ReceiptIcon />
    }
  </PDFDownloadLink>
);

export default ClientOnlyPDFDownloadLink;
