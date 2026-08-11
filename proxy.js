export { auth as proxy } from "@/auth";

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/settings/:path*", "/billing/:path*", "/admin/:path*", "/ai/:path*", "/referrals/:path*", "/support/:path*"]
};
