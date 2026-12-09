import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatDate, formatKES } from "@/lib/utils";

const INDIGO = "#14213D";
const SAFFRON = "#E9A23B";
const MUTED = "#5C5A55";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#1B1B1B" },
  header: { backgroundColor: INDIGO, color: "#FAF5EC", padding: 16, borderRadius: 6, marginBottom: 18 },
  brand: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  sub: { fontSize: 9, marginTop: 3, color: SAFFRON },
  h2: { fontSize: 11, fontFamily: "Helvetica-Bold", color: INDIGO, marginTop: 16, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: SAFFRON, paddingBottom: 3 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  muted: { color: MUTED },
  bold: { fontFamily: "Helvetica-Bold" },
  note: { marginTop: 16, padding: 10, backgroundColor: "#F1E8D6", borderRadius: 4, fontSize: 9 },
});

export type PdfData = {
  header: string;
  ref: string;
  customerName: string;
  eventDate: string;
  eventTime: string;
  area: string;
  guests: number;
  shoppingMode: "we_shop" | "client_shops" | "discuss";
  dishes: { name: string; servings: number }[];
  shopping: { name: string; qty: number; unit: string; estCost?: number }[];
  labour: { description: string; qty: number; unitPrice: number }[];
};

/** Branded menu + shopping list. Labour and ingredients are always separate. */
export function BookingPdf({ d }: { d: PdfData }) {
  const labourTotal = d.labour.reduce((t, l) => t + l.qty * l.unitPrice, 0);
  const est = d.shopping.reduce((t, i) => t + (i.estCost ?? 0), 0);
  return (
    <Document title={`Call a Chef ${d.ref}`}>
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <Text style={s.brand}>Call a Chef</Text>
          <Text style={s.sub}>{d.header}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.bold}>Booking {d.ref}</Text>
          <Text>{d.customerName}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.muted}>When</Text>
          <Text>
            {formatDate(d.eventDate)}, {d.eventTime}
          </Text>
        </View>
        <View style={s.row}>
          <Text style={s.muted}>Where</Text>
          <Text>{d.area}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.muted}>Guests</Text>
          <Text>{d.guests}</Text>
        </View>

        <Text style={s.h2}>Menu</Text>
        {d.dishes.length === 0 && <Text style={s.muted}>To be confirmed</Text>}
        {d.dishes.map((x, i) => (
          <View key={i} style={s.row}>
            <Text>
              {i + 1}. {x.name}
            </Text>
            <Text style={s.muted}>serves {x.servings}</Text>
          </View>
        ))}

        <Text style={s.h2}>Shopping list ({d.shoppingMode === "we_shop" ? "we shop, you reimburse" : d.shoppingMode === "discuss" ? "to be agreed" : "you shop"})</Text>
        {d.shopping.length === 0 && <Text style={s.muted}>Coming shortly</Text>}
        {d.shopping.map((x, i) => (
          <View key={i} style={s.row}>
            <Text>{x.name}</Text>
            <Text>
              {x.qty} {x.unit}
              {x.estCost ? `   ~${formatKES(x.estCost)}` : ""}
            </Text>
          </View>
        ))}
        {est > 0 && (
          <View style={s.row}>
            <Text style={s.bold}>Estimated ingredients (paid separately)</Text>
            <Text style={s.bold}>{formatKES(est)}</Text>
          </View>
        )}

        <Text style={s.h2}>Chef labour</Text>
        {d.labour.length === 0 && <Text style={s.muted}>To be confirmed</Text>}
        {d.labour.map((l, i) => (
          <View key={i} style={s.row}>
            <Text>
              {l.description} ({l.qty} x {formatKES(l.unitPrice)})
            </Text>
            <Text>{formatKES(l.qty * l.unitPrice)}</Text>
          </View>
        ))}
        {labourTotal > 0 && (
          <View style={s.row}>
            <Text style={s.bold}>Labour total</Text>
            <Text style={s.bold}>{formatKES(labourTotal)}</Text>
          </View>
        )}

        <Text style={s.note}>We charge for labour only. Ingredients are separate, with no mark-up and no compulsory purchase through us.</Text>
      </Page>
    </Document>
  );
}
