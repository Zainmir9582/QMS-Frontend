// Ref: https://next-auth.js.org/configuration/nextjs#advanced-usage

import { Session } from "next-auth";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  // `withAuth` augments your `Request` with the user's token.
  function middleware(request: NextRequestWithAuth) {
    // console.log(request.nextUrl.pathname)
    const session = request.nextauth.token as unknown as Session;

    //         if (
    //           request.nextUrl.pathname.startsWith("/extra") &&
    //           request.nextauth.token
    //         ) {
    //           return NextResponse.rewrite(new URL("/denied", request.url));
    //         }

    //         if (
    //           request.nextUrl.pathname.startsWith("/client") &&
    //           request.nextauth.token?.role !== "admin" &&
    //           request.nextauth.token?.role !== "manager"
    //         ) {
    //           return NextResponse.rewrite(new URL("/denied", request.url));
    //         }
    //       },
    //       {
    //         callbacks: {
    //           authorized: ({ token }) => !!token,
    //         },
  }
);

// Applies next-auth only to matching routes - can be regex
// Ref: https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
export const config = { matcher: ["/extra", "/client", "/profile/edit"] };
