import { guideRoute } from "@/components/guide-page";

const route = guideRoute("personal-document-management");

export const generateMetadata = route.generateMetadata;
export default route.Page;
