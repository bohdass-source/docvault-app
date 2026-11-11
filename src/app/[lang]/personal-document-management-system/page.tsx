import { guideRoute } from "@/components/guide-page";

const route = guideRoute("personal-document-management-system");

export const generateMetadata = route.generateMetadata;
export default route.Page;
