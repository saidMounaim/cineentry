import { headers } from "next/headers";
import { auth } from "./auth";

export const getSession = async () =>
  auth.api.getSession({ headers: await headers() });

export const isAdmin = async () =>
  (await getSession())?.user.role === "admin";
