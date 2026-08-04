"use client";
import ImportStaff from "@/components/Staff/ImportStaff";
import Layout from "@/components/ui/Layout";
import React from "react";

const importStudent = () => {
  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-lg font-bold text-center ">Import Staffs</h1>

        <ImportStaff />
      </div>
    </Layout>
  );
};

export default importStudent;
