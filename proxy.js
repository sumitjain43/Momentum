export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/task/:path*",
    "/goal/:path*",
    "/habit/:path*",
    "/calendar/:path*",
    "/analytics/:path*",
    "/badges/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/billing/:path*",
    "/admin/:path*",
    "/ai/:path*",
    "/referrals/:path*",
    "/support/:path*"
  ]
};
