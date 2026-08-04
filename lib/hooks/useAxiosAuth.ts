"use client";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import axios from "axios";
const BASE_URL = "http://localhost:4000";
export const axiosAuth = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const useAxiosAuth = () => {
  const { data: session } = useSession();
  // console.log(session);
  useEffect(() => {
    const requestIntercept = axiosAuth.interceptors.request.use(
      (config: any) => {
        if (!config.headers["Authorization"]) {
          config.headers["Authorization"] = `Bearer ${session?.access_token}`;
        }
        return config;
      }
    );
    return () => {
      axiosAuth.interceptors.request.eject(requestIntercept);
    };
  }, [session]);
  return axiosAuth;
};

export default useAxiosAuth;
