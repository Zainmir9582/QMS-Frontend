"use Client";
import BlockStudents from "@/components/CustomSelect/BlockStudents";
import Layout from "@/components/ui/Layout";
import React from "react";

const blockStudent = () => {
  return (
    <Layout>
      <div className="space-y-4">
        <h1 className="text-lg font-bold text-center ">Block Students</h1>

        <BlockStudents />
      </div>
    </Layout>
  );
};

export default blockStudent;
