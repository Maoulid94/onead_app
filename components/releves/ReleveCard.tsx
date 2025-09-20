import { useRouter } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../components/shared/ThemeContext";
import { formatDate, safeValue } from "../../utils/format";
import { PhotoCache } from "../releves/PhotoCache";
import { StatusIcon } from "../releves/StatusIcon";

export type ReleveItem = {
  id_contrat: number;
  num_releve: number;
  date_releve: string | null;
  index_a: number | null;
  consommation: number | null;
  periode: string | null;
  periode_actuel: string | null;
  id_statut: number; // 991 OK, 992 waiting, else error
  photo_status?: string; // server flag like "O" (optional)
};

type Props = {
  item: ReleveItem;
};

export default function ReleveCard({ item }: Props) {
  const router = useRouter();
  const { colors } = useTheme();
  const d = item.date_releve ? formatDate(item.date_releve) : "-";

  // 👇 NEW: try to show cached photo straight away
  const cachedB64 = PhotoCache.get(item.num_releve);

  return (
    <TouchableOpacity
      style={[
        s.card,
        { backgroundColor: colors.BG_CARD, borderColor: colors.TEXT + "33" },
      ]}
      activeOpacity={0.8}
      onPress={() =>
        router.push({
          pathname: "/screens/displayPhotoCompteur",
          // 👇 only send the id; details screen will read from cache instantly
          params: { nReleve: String(item.num_releve) },
        })
      }
    >
      <View style={s.left}>
        <Image
          style={s.img}
          source={
            cachedB64
              ? { uri: `data:image/jpeg;base64,${cachedB64}` }
              : require("@/assets/images/onead_compteur.jpg")
          }
        />
      </View>

      <View style={s.right}>
        <View style={s.rowBetween}>
          <Text
            style={[s.itemText, { color: colors.TEXT, fontWeight: "bold" }]}
          >
            <Text style={[s.title, { fontWeight: "bold" }]}>Relevé N°:</Text>{" "}
            {safeValue(item.num_releve)}
          </Text>

          <Text
            style={[s.itemText, { color: colors.TEXT, fontWeight: "bold" }]}
          >
            {safeValue(item.periode)}
          </Text>
        </View>

        <Text style={[s.itemText, { color: colors.TEXT }]}>
          <Text style={s.title}>Date Relévé:</Text> {d}
        </Text>

        <Text style={[s.itemText, { color: colors.TEXT }]}>
          <Text style={s.title}>Index Actuel:</Text> {safeValue(item.index_a)}{" "}
          (m³)
        </Text>

        <Text style={[s.itemText, { color: colors.TEXT }]}>
          <Text style={s.title}>Consommation:</Text>{" "}
          {safeValue(item.consommation)} (m³)
        </Text>
      </View>

      <View style={s.iconBox}>
        <StatusIcon
          photoStatus={item.photo_status ?? ""}
          statutId={item.id_statut}
          colorOk={colors.SUCCESS_MESSAGE}
          colorWait={colors.Icons_Tint}
          colorErr={colors.ERROR_MESSAGE}
        />
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 15,
    marginTop:10
  },
  left: { width: 64, height: 64, borderRadius: 10, overflow: "hidden" },
  img: { width: "100%", height: "100%", resizeMode: "cover" },
  right: { flex: 1 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 20,
  },
  itemText: { fontSize: 14, marginBottom: 3 },
  title: { fontWeight: "400" },
  iconBox: {
    width: 40,
    paddingRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
