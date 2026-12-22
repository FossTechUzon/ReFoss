import { CatalogManagerPage, type CatalogItem } from "../../components/CatalogManagerPage";

const INITIAL_SERVICES: CatalogItem[] = [
  {
    id: "srv-1",
    name: "RFID System Setup",
    slug: "rfid-system-setup",
    imageUrl: "",
    description: "On-site configuration for guest RFID wristbands and readers.",
    price: 15000,
    discountPercent: 10,
    finalPrice: 13500,
  },
  {
    id: "srv-2",
    name: "Custom Onboarding & Training",
    slug: "custom-onboarding-and-training",
    imageUrl: "",
    description: "Staff training for reception, wallet recharge, and POS billing.",
    price: 8000,
    discountPercent: 0,
    finalPrice: 8000,
  },
];

export function ServicesPage() {
  return <CatalogManagerPage entityLabel="Service" initialItems={INITIAL_SERVICES} />;
}
