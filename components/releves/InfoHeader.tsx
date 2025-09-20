import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { ApiEnvelope, getClientInfo } from "../../service/GET_Method";
import { safeValue } from "../../utils/format";

type Props = {
  colors: any;
  idClient: number;
};

type InfoClientRow = {
  id_contrat: number;
  compteur: string;
  solde: number;
};

export const InfoHeader = ({ colors, idClient }: Props) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<InfoClientRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = (await getClientInfo(idClient)) as ApiEnvelope<
          InfoClientRow[]
        >;
        const row = res?.donnees?.[0];
        if (mounted && row) {
          setData({
            id_contrat: row.id_contrat,
            compteur: row.compteur,
            solde: row.solde,
          });
        }
      } catch (e: any) {
        if (mounted) setError(e?.message || "Erreur de chargement");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [idClient]);

  if (loading) {
    return (
      <View
        style={[
          s.wrap,
          { backgroundColor: colors.BG_CARD, justifyContent: "center" },
        ]}
      >
        <ActivityIndicator color={colors.Icons_Tint} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          s.wrap,
          { backgroundColor: colors.BG_CARD, justifyContent: "center" },
        ]}
      >
        <Text style={{ color: colors.ERROR_MESSAGE, fontWeight: "bold" }}>
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={[s.wrap, { backgroundColor: colors.BG_CARD }]}>
      <View style={s.box}>
        <Text style={[s.itemText, { color: colors.TEXT, fontWeight: "bold" }]}>
          Contract
        </Text>
        <Text
          style={[
            s.itemText,
            { color: colors.Icons_Tint, textDecorationLine: "underline" },
          ]}
        >
          {safeValue(data?.id_contrat)}
        </Text>
      </View>

      <View style={s.box}>
        <Text style={[s.itemText, { color: colors.TEXT, fontWeight: "bold" }]}>
          Compteur
        </Text>
        <Text style={[s.itemText, { color: colors.TEXT }]}>
          {safeValue(data?.compteur)}
        </Text>
      </View>

      <View style={s.box}>
        <Text style={[s.itemText, { color: colors.TEXT, fontWeight: "bold" }]}>
          Solde
        </Text>
        <Text style={[s.itemText, { color: colors.ERROR_MESSAGE }]}>
          {data?.solde ?? 0} <Text style={{ fontWeight: "bold" }}>DJF</Text>
        </Text>
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  box: { flex: 1, justifyContent: "center", alignItems: "center" },
  itemText: { fontSize: 14, marginBottom: 3 },
});
