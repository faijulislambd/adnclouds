import { notFound } from "next/navigation";

/** Cache Components needs one sample path to prerender. */
export const generateStaticParams = () => [{ missing: ["not-found"] }];

/** Any unknown address in this version shows its own not-found page. */
export default function Missing() {
  notFound();
}
