import { guideRoute } from "@/components/guide-page";

const route = guideRoute("personal-document-management-software");

export const generateMetadata = route.generateMetadata;
export default route.Page;
