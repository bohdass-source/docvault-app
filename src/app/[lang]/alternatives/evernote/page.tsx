import { comparisonRoute } from "@/components/guide-page";

const route = comparisonRoute();

export const generateMetadata = route.generateMetadata;
export default route.Page;
