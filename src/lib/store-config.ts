import type { OrderStatusKey } from "./types";

export interface DeliveryZoneConfig {
  id: string;
  title: string;
  fee: number;
  freeThreshold: number | null;
  eta: string;
  coverage: string;
  note: string;
  isPickup?: boolean;
}

export interface OrderStatusDefinition {
  key: OrderStatusKey;
  label: string;
  description: string;
  step: number;
}

export const STORE_CONFIG = {
  brandName: "LONON",
  brandSubtitle: "LIGHT GALLERY",
  heroHeadline: "ENTER THE WORLD OF LIGHT.",
  heroSublineMn: "Гэрэл орон зайг өөрчилнө. Харин зөв гэрэл мэдрэмжийг бүтээнэ.",
  phone: "89110989",
  email: "narniigereltord@gmail.com",
  storeLocation: {
    name: "Lonon Light Showroom",
    address: "Баянзүрх дүүрэг, 26-р хороо, Шинэ зуун айл, 174-р хаалга, Lonon light гэрлийн дэлгүүр",
    shortAddress: "Шинэ зуун айл, 174-р хаалга (БЗД, 26-р хороо)",
  },
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61557072827280",
    instagram: "https://www.instagram.com/lononbrand/",
    youtube: "https://www.youtube.com/@NarniiGereltOrd",
    website: "https://lononlight.mn/",
  },
  freeDeliveryThreshold: 100000,
  returnPolicyNote: "Онлайнаар захиалга өгсөн бараа бүтээгдэхүүнийг 24 цагийн дотор буцаах боломжтой.",
  paymentPolicyNote: "Төлбөрийг 100% төлсөн тохиолдолд захиалга баталгаажина.",
  deliveryZones: [
    {
      id: "ub-zone-a",
      title: "Хүргэлтийн А бүс (Улаанбаатар хот)",
      fee: 8000,
      freeThreshold: 100000,
      eta: "Төлбөр баталгаажсанаас хойш 24–48 цагт хүргэнэ",
      coverage:
        "Хойд зүгт 7 буудал хүртэл · Урд зүгт Нисэх хүртэл · Зүүн зүгт Шархад хүртэл · Баруун зүгт Орбитын тойрог хүртэл",
      note: "100,000₮ болон түүнээс дээш үнийн дүнтэй захиалгад хотын А бүсэд хүргэлт ҮНЭГҮЙ.",
    },
    {
      id: "store-pickup",
      title: "Шинэ зуун айл, 174-р хаалга дэлгүүрээс авах",
      fee: 0,
      freeThreshold: null,
      eta: "Захиалга баталгаажсаны дараа шоурүүм дээр бэлэн болно",
      coverage: "Баянзүрх дүүрэг, 26-р хороо, Шинэ зуун айл, 174-р хаалга, Lonon light гэрлийн дэлгүүр",
      note: "Хүргэлтийн төлбөргүй · Гэрлийн өнгө, туяаг биетээр шалгаж хүлээн авах боломжтой.",
      isPickup: true,
    },
    {
      id: "rural-transport",
      title: "Орон нутгийн унаанд хүлээлгэн өгөх",
      fee: 8000,
      freeThreshold: 100000,
      eta: "Баталгаажсаны дараа орон нутгийн унаанд хүргэж өгнө",
      coverage: "21 аймгийн тээврийн унаанд хүлээлгэн өгнө (100,000₮-с дээш үнэгүй)",
      note: "Орон нутгийн тээврийн хөлсийг хүлээн авагч тусдаа хариуцна.",
    },
  ] as DeliveryZoneConfig[],
  orderStatuses: [
    {
      key: "pending_payment",
      label: "Төлбөр хүлээгдэж байна",
      description: "Захиалга бүртгэгдсэн · 100% төлбөр баталгаажуулалт хүлээгдэж байна",
      step: 1,
    },
    {
      key: "payment_verified",
      label: "Төлбөр баталгаажсан",
      description: "Төлбөр хүлээн авсан · Lonon Light агуулах руу дамжуулагдлаа",
      step: 2,
    },
    {
      key: "packing",
      label: "Шалгаж савлаж байна",
      description: "Гэрэлтүүлгийн ажиллагаа, бүрдэл болон хамгаалалтын савалгааг шалгаж байна",
      step: 3,
    },
    {
      key: "out_for_delivery",
      label: "Хүргэлтэд гарсан",
      description: "Хүргэлтийн ажилтан таны хаяг руу замдаа гарлаа",
      step: 4,
    },
    {
      key: "delivered",
      label: "Хүргэгдсэн",
      description: "Захиалга амжилттай хүлээлгэн өглөө",
      step: 5,
    },
    {
      key: "cancelled",
      label: "Цуцлагдсан",
      description: "Захиалга цуцлагдсан",
      step: 0,
    },
  ] as OrderStatusDefinition[],
};

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")}₮`;
}

export function calculateDeliveryFee(zoneId: string, subtotal: number): number {
  const zone = STORE_CONFIG.deliveryZones.find((z) => z.id === zoneId);
  if (!zone) return subtotal >= STORE_CONFIG.freeDeliveryThreshold ? 0 : 8000;
  if (zone.isPickup) return 0;
  if (zone.freeThreshold !== null && subtotal >= zone.freeThreshold) return 0;
  return zone.fee;
}
