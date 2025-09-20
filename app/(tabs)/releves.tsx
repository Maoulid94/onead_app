import { useAuth } from "@/components/hooks/authContext";
import ReleveCard from "@/components/releves/ReleveCard";
import { useTheme } from "@/components/shared/ThemeContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useClientData } from "../../components/hooks/useClientData";
import { InfoHeader } from "../../components/releves/InfoHeader";

const getUnpaidSum = (rows?: any[]) =>
  (rows ?? [])
    .filter((f) => f.paye === "N")
    .reduce((s, f) => s + (f.montant || 0), 0);

export default function RelevesScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { infoQ, relevesQ, facturesQ, refetchAll } = useClientData();
  const { updatedReleve } = useLocalSearchParams<{ updatedReleve?: string }>();
  const updatedNum = Number(updatedReleve ?? 0);

  const info = infoQ.data?.donnees?.[0];
  const releves = relevesQ.data?.donnees ?? [];
  const factures = facturesQ.data?.donnees ?? [];

  const loading = relevesQ.isLoading;
  const refreshing =
    relevesQ.isFetching || infoQ.isFetching || facturesQ.isFetching;

  const onRefresh = React.useCallback(refetchAll, [refetchAll]);

  // optimistic patch so the UI flips to hourglass & photoStatus="N"
  const patchedReleves = React.useMemo(() => {
    if (!updatedNum) return releves;
    return releves.map((r: any) =>
      r.num_releve === updatedNum
        ? { ...r, id_statut: 992, periode_actuel: "N" }
        : r
    );
  }, [releves, updatedNum]);

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
          { backgroundColor: colors.Icons_Tint },
        ]}
      >
        <ActivityIndicator size="large" color={colors.Icons_Tint} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <FlatList
        data={patchedReleves}
        keyExtractor={(it, i) => `${it.id_contrat}-${it.num_releve}-${i}`}
        renderItem={({ item }) => <ReleveCard item={item}/>}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.TEXT}
            colors={[colors.TEXT]}
          />
        }
        ListHeaderComponent={
          <View>
            <InfoHeader idClient={user?.id_client ?? 0} colors={colors} />
            {/* <FilterReleve /> */}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  center: { justifyContent: "center", alignItems: "center" },
  info: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  infoBox: { flex: 1, justifyContent: "center", alignItems: "center" },
  releve_info: { flexDirection: "row", gap: 50 },
  releveItem: { padding: 8 },
  itemText: { fontSize: 14, marginBottom: 3 },
  title: { fontWeight: "400" },
  cards: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    borderRadius: 10,
  },
  img: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderColor: "gray",
    resizeMode: "cover",
  },
});
