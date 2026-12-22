import { CatalogManagerPage, type CatalogItem } from "../../components/CatalogManagerPage";

const INITIAL_PRODUCTS: CatalogItem[] = [
  {
    id: "prd-1",
    name: "Silicone RFID Wristband (Pack of 100)",
    slug: "silicone-rfid-wristband-pack-of-100",
    imageUrl: "",
    description: "Waterproof reusable RFID bands for water parks and resorts.",
    price: 12000,
    discountPercent: 5,
    finalPrice: 11400,
  },
  {
    id: "prd-2",
    name: "USB Barcode / QR Scanner",
    slug: "usb-barcode-qr-scanner",
    imageUrl: "",
    description: "Plug-and-play reception scanner for booking QR verification.",
    price: 4500,
    discountPercent: 10,
    finalPrice: 4050,
  },
];

export function ProductsPage() {
  return <CatalogManagerPage entityLabel="Product" initialItems={INITIAL_PRODUCTS} showImage />;
}
