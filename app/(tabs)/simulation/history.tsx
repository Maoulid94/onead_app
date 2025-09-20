import { useTheme } from "@/components/shared/ThemeContext";
import AntDesign from "@expo/vector-icons/AntDesign";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type SimHistoryItem = {
  id: string;
  indexCompteur: number;
  conso: number;
  montant: string;
  date: string; // dd/mm/yyyy
};

const SIM_HISTORY_KEY = "sim_history_v1";

export default function History() {
  const { colors } = useTheme();
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState<SimHistoryItem[]>([]);

  const loadHistory = React.useCallback(async () => {
    try {
      setLoading(true);
      const raw = await AsyncStorage.getItem(SIM_HISTORY_KEY);
      const list: SimHistoryItem[] = raw ? JSON.parse(raw) : [];
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const deleteOne = async (id: string) => {
    try {
      const next = items.filter((it) => it.id !== id);
      setItems(next);
      await AsyncStorage.setItem(SIM_HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const confirmDeleteOne = (id: string) => {
    Alert.alert("Supprimer", "Supprimer cet élément ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: () => deleteOne(id) },
    ]);
  };

  const clearAll = async () => {
    try {
      setItems([]);
      await AsyncStorage.removeItem(SIM_HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const confirmClearAll = () => {
    if (items.length === 0) return;
    Alert.alert("Tout supprimer", "Effacer tout l'historique ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive", onPress: clearAll },
    ]);
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: SimHistoryItem;
    index: number;
  }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.BG_CARD, borderColor: colors.TEXT + "33" },
      ]}
    >
      <View style={styles.rowMain}>
        {/* Cercle index */}
        <View style={[styles.circle, { backgroundColor: colors.Icons_Tint }]}>
          <Text style={styles.circleText}>{index + 1}</Text>
        </View>

        {/* Bloc infos */}
        <View style={{ flex: 1 }}>
          <Text style={styles.line}>
            <Text style={[styles.label, { color: colors.TEXT }]}>Date : </Text>
            <Text style={[styles.value, { color: colors.TEXT }]}>
              {item.date}
            </Text>
            {"   "}
            <Text style={[styles.label, { color: colors.TEXT }]}>Index : </Text>
            <Text style={[styles.value, { color: colors.TEXT }]}>
              {item.indexCompteur}
            </Text>
          </Text>

          <Text style={styles.line}>
            <Text style={[styles.label, { color: colors.TEXT }]}>Conso : </Text>
            {/* Remplace "kWh" par "m³" si besoin */}
            <Text style={[styles.value, { color: colors.TEXT }]}>
              {item.conso} kWh
            </Text>
            {"   "}
            <Text style={[styles.label, { color: colors.TEXT }]}>
              Montant :{" "}
            </Text>
            <Text style={[styles.value, { color: colors.Icons_Tint }]}>
              {item.montant}
            </Text>
          </Text>
        </View>

        {/* Bouton supprimer */}
        <TouchableOpacity
          onPress={() => confirmDeleteOne(item.id)}
          style={[
            styles.deleteBtn,
            {
              backgroundColor: colors.BG_CONTENT,
              borderColor: colors.ERROR_MESSAGE,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Supprimer cet élément"
        >
          <AntDesign name="delete" size={22} color={colors.ERROR_MESSAGE} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.TEXT }]}>
          Historique des simulations
        </Text>
        <TouchableOpacity
          onPress={confirmClearAll}
          style={[styles.clearAllBtn, { borderColor: colors.TEXT }]}
        >
          <Text style={{ color: colors.TEXT }}>Tout effacer</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.Icons_Tint} />
      ) : items.length === 0 ? (
        <Text style={[styles.empty, { color: colors.TEXT }]}>
          Aucun historique
        </Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  title: { fontWeight: "bold", fontSize: 16 },
  clearAllBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  empty: { textAlign: "center", marginTop: 20, opacity: 0.8 },

  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  rowMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  circle: {
    width: 35,
    height: 35,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  circleText: {
    color: "white",
    fontWeight: "bold",
  },
  line: { marginBottom: 4 },
  label: { fontWeight: "bold" },
  value: { fontWeight: "600" },

  deleteBtn: {
    marginLeft: 8,
    paddingVertical: 3,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: "center",
  },
});
