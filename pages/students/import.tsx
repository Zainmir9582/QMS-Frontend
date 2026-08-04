"use client";
import FileUpload from "@/components/CustomSelect/filupload";
import Layout from "@/components/ui/Layout";
import React from "react";

const importStudent = () => {
  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-lg font-bold text-center ">Import Students</h1>

        <FileUpload />
      </div>
    </Layout>
  );
};

export default importStudent;
