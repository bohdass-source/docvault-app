import { notFound } from "next/navigation";

// Any address under a language prefix that no other route matches lands
// here, so the visitor gets the branded 404 in their language instead of
// the framework's default page.
export default function CatchAll() {
  notFound();
}
