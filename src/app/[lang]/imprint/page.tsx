import { legalRoute } from "@/components/legal-page";

const route = legalRoute("imprint");

export const generateMetadata = route.generateMetadata;
export default route.Page;
