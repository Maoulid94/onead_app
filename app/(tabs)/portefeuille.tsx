import { useAuth } from "@/components/hooks/authContext";
import { useClientData } from "@/components/hooks/useClientData";
import { InfoHeader } from "@/components/releves/InfoHeader";
import { useTheme } from "@/components/shared/ThemeContext";
import React, { useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Facture = {
  num_facture: number | string;
  date_facture: string;
  montant: number | string;
  type_facture: string;
  // (paye, annulation, etc. si besoin)
};

export default function PortefeuilleScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { facturesQ } = useClientData(); // suppose { data, isLoading, isError, isFetching, refetch }

  // ---------- helpers ----------
  const norm = (s?: string) =>
    (s ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // enlève accents
      .toLowerCase()
      .replace(/[\s._-]+/g, " ") // espaces unifiés
      .trim();

  const fmtMoney = (n: any) => {
    let v: number;
    if (typeof n === "number" && Number.isFinite(n)) v = n;
    else if (typeof n === "string") v = Number(n.replace(/[^\d.-]/g, "")) || 0;
    else v = Number(n) || 0;
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
      v
    );
  };

  const fmtDate = (d?: string) => {
    if (!d) return "-";
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d;
    return dt.toISOString().split("T")[0]; // yyyy-mm-dd
  };

  // ---------- data + sort ----------
  const data: Facture[] = useMemo(() => {
    const arr = (facturesQ.data?.donnees ?? []) as Facture[];
    return [...arr].sort(
      (a, b) =>
        new Date(b.date_facture).getTime() - new Date(a.date_facture).getTime()
    );
  }, [facturesQ.data?.donnees]);

  const getCardStyle = (type?: string) => {
    const t = norm(type);

    if (t.includes("encaisse")) {
      return {
        bg: colors.Grenn_light,
        pillShadow: colors.Grenn_light,
        icon: require("../../assets/images/encaisement.png"),
      };
    }
    if (t.includes("penalite")) {
      return {
        bg: colors.light_red,
        pillShadow: colors.light_red,
        icon: require("../../assets/images/icon.png"),
      };
    }
    if (t.includes("engagement")) {
      return {
        bg: colors.Bleu_light,
        pillShadow: colors.Bleu_light,
        icon: require("../../assets/images/Profile.png"),
      };
    }
    if (t.includes("avoir")) {
      return {
        bg: colors.light_red,
        pillShadow: colors.light_red,
        icon: require("../../assets/images/logo.png"),
      };
    }
    // default: facture périodique / facture PI
    return {
      bg: colors.light_red,
      pillShadow: colors.light_red,
      icon: require("../../assets/images/facturaction.png"),
    };
  };

  // ---------- pull-to-refresh ----------
  const onRefresh = useCallback(() => {
    // react-query: refetch() renvoie une Promise, mais ici on s'appuie sur isFetching pour l’UI
    facturesQ.refetch?.();
  }, [facturesQ]);

  // ---------- row ----------
  const Row = ({ item }: { item: Facture }) => {
    const sty = getCardStyle(item.type_facture);

    return (
      <Pressable style={[styles.card, { backgroundColor: sty.bg }]}>
        {/* avatar */}
        <View style={[styles.avatarWrap, { shadowColor: sty.pillShadow }]}>
          <View style={[styles.avatar, { backgroundColor: "#fff" }]}>
            <Image
              source={sty.icon}
              style={{ width: 24, height: 24, resizeMode: "contain" }}
            />
          </View>
        </View>

        {/* center info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.TEXT }]}>
            {item.type_facture?.toUpperCase()}
          </Text>

          <Text style={[styles.meta, { color: colors.TEXT }]}>
            N° :{" "}
            <Text style={[styles.metaBold, { color: colors.TEXT }]}>
              {item.num_facture}
            </Text>
          </Text>

          <Text style={[styles.meta, { color: colors.TEXT }]}>
            Date :{" "}
            <Text style={[styles.metaBold, { color: colors.TEXT }]}>
              {fmtDate(item.date_facture)}
            </Text>
          </Text>

          <Text style={[styles.meta, { color: colors.TEXT }]}>
            Montant :{" "}
            <Text style={[styles.amount, { color: colors.TEXT }]}>
              {fmtMoney(item.montant)} DJF
            </Text>
          </Text>
        </View>

        {/* chevron */}
        <View style={styles.chevWrap}>
          <Text style={[styles.chev, { color: colors.TEXT }]}>›</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <InfoHeader idClient={user?.id_client ?? 0} colors={colors} />

      {/* top-level loading (first load) */}
      {facturesQ.isLoading && (
        <ActivityIndicator
          style={{ marginTop: 12 }}
          size="large"
          color={colors.Icons_Tint}
        />
      )}

      {facturesQ.isError && (
        <Text style={{ color: "red", marginTop: 12, textAlign: "center" }}>
          Erreur lors du chargement des factures
        </Text>
      )}

      {!facturesQ.isLoading && !facturesQ.isError && (
        <FlatList
          data={data}
          keyExtractor={(it, i) => String((it as any).num_facture ?? i)}
          renderItem={Row}
          contentContainerStyle={{ paddingVertical: 6 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          ListEmptyComponent={
            <Text
              style={{
                color: colors.Icons_Tint,
                marginTop: 12,
                textAlign: "center",
              }}
            >
              Aucune facture
            </Text>
          }
          // 🔄 Pull-to-refresh
          refreshControl={
            <RefreshControl
              refreshing={!!facturesQ.isFetching}
              onRefresh={onRefresh}
              tintColor={colors.Icons_Tint}
              colors={[colors.Icons_Tint]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  header: { fontSize: 22, fontWeight: "800", marginTop: 6, marginBottom: 4 },

  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    padding: 14,
    gap: 12,
    // soft shadow (iOS)
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    // elevation (Android)
    elevation: 1,
  },

  avatarWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },

  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: "900", marginBottom: 6 },
  meta: { fontSize: 13, marginTop: 2 },
  metaBold: { fontSize: 13, fontWeight: "700" },
  amount: { fontSize: 14, fontWeight: "800" },

  chevWrap: { width: 20, alignItems: "flex-end" },
  chev: { fontSize: 22, fontWeight: "900" },
});
