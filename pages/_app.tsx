import "@/styles/globals.css";
import "react-toastify/dist/ReactToastify.css";
import type { AppProps } from "next/app";
import { ToastContainer } from "react-toastify";
import Providers from "@/components/AuthProvider";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Providers>
      <ToastContainer
        position="top-right"
        autoClose={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        theme="dark"
        closeButton
        className="z-[1001]"
      />
      <Component {...pageProps} />
    </Providers>
  );
}
