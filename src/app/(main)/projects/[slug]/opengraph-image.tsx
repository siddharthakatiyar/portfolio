import RootImage from "../../opengraph-image";

export const alt = "Siddhartha Katiyar | Backend & Infrastructure Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return RootImage();
}

export { generateStaticParams } from "./page";
