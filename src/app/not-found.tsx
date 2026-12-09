import { redirect } from "next/navigation";

// Unknown paths go back to the login screen, like the previous router did
export default function NotFound() {
  redirect("/");
}
