import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { STORE_CONFIG, formatMnt } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "Хүргэлт ба Захиалгын журам | LONON LIGHT",
  description:
    "Lonon Light хүргэлтийн бүс, 100,000₮-с дээш үнэгүй хүргэлтийн нөхцөл, захиалгын төлөвүүд болон 24 цагийн буцаалтын журам.",
};

export default function DeliveryPage() {
  return (
    <section className="lo-section" style={{ paddingTop: 42 }}>
      <div className="lo-container">
        <div className="lo-section-head">
          <div>
            <div className="lo-eyebrow">DELIVERY ZONES &amp; POLICIES</div>
            <h1 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
              Хүргэлт, төлбөр ба буцаалтын нөхцөл
            </h1>
            <p className="lo-section-sub" style={{ color: "var(--ink-muted)" }}>
              Улаанбаатар хотын А бүс, Шинэ зуун айл 174-р хаалга дахь Lonon Light шоурүүм болон 21 аймгийн унаанд
              хүлээлгэн өгөх нөхцөлүүд.
            </p>
          </div>
          <Link href="/products" className="lo-btn lo-btn-dark lo-btn-sm">
            Бүтээгдэхүүн үзэх <ArrowRight size={14} />
          </Link>
        </div>

        {/* Delivery Zones */}
        <div className="lo-grid-3" style={{ marginBottom: 42 }}>
          {STORE_CONFIG.deliveryZones.map((zone) => (
            <div key={zone.id} className="lo-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <Truck size={20} color="var(--champagne)" />
                <span
                  className="lo-pill"
                  style={{
                    background: zone.fee === 0 ? "rgba(22,163,74,0.12)" : "rgba(201,166,107,0.18)",
                    color: zone.fee === 0 ? "#166534" : "#7a5820",
                  }}
                >
                  {zone.fee === 0 ? "Үнэгүй" : formatMnt(zone.fee)}
                </span>
              </div>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{zone.title}</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)", lineHeight: 1.65 }}>
                {zone.coverage}
              </p>
              <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: "auto", paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
                <div>
                  <strong>Хугацаа:</strong> {zone.eta}
                </div>
                <div style={{ marginTop: 4 }}>{zone.note}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Status Workflow */}
        <div className="lo-card" style={{ marginBottom: 32 }}>
          <div className="lo-eyebrow">ORDER LIFECYCLE</div>
          <h2 className="lo-serif" style={{ margin: "6px 0 18px", fontSize: 32 }}>
            Захиалгын төлөвийн үе шатууд
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
            {STORE_CONFIG.orderStatuses
              .filter((s) => s.step > 0)
              .map((st) => (
                <div
                  key={st.key}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    background: "var(--ivory-light)",
                    border: "1px solid var(--border-light)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#8b662b", fontSize: 11, fontWeight: 800 }}>
                    <CheckCircle2 size={15} /> ШАТ 0{st.step}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, marginTop: 6 }}>{st.label}</div>
                  <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-muted)", lineHeight: 1.55 }}>
                    {st.description}
                  </p>
                </div>
              ))}
          </div>
        </div>

        {/* Payment & Return Policy */}
        <div id="return-policy" className="lo-grid-3">
          <div className="lo-card">
            <ShieldCheck size={22} color="var(--champagne)" />
            <h3 style={{ margin: "12px 0 8px", fontSize: 17, fontWeight: 800 }}>Төлбөрийн нөхцөл</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)", lineHeight: 1.65 }}>
              {STORE_CONFIG.paymentPolicyNote} Онлайн захиалга бүртгэгдсэний дараа баталгаажуулалт хийгдэж хүргэлтэд
              шилжинэ.
            </p>
          </div>

          <div className="lo-card">
            <RotateCcw size={22} color="var(--champagne)" />
            <h3 style={{ margin: "12px 0 8px", fontSize: 17, fontWeight: 800 }}>Буцаалтын журам</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)", lineHeight: 1.65 }}>
              {STORE_CONFIG.returnPolicyNote} Бүтээгдэхүүн анхны савалгаа, бүрэн бүтэн байдлаа хадгалсан байх
              шаардлагатай.
            </p>
          </div>

          <div className="lo-card">
            <MapPin size={22} color="var(--champagne)" />
            <h3 style={{ margin: "12px 0 8px", fontSize: 17, fontWeight: 800 }}>Шоурүүм ба Лавлах</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)", lineHeight: 1.65 }}>
              {STORE_CONFIG.storeLocation.address}
              <br />
              <a
                href={`tel:${STORE_CONFIG.phone}`}
                style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 8, fontWeight: 800 }}
              >
                <Phone size={14} /> {STORE_CONFIG.phone}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
