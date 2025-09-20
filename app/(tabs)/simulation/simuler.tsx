import { useTheme } from "@/components/shared/ThemeContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { TextInput } from "react-native-paper";
import { getEstimation } from "../../../service/GET_Method";

type Estimation = { conso: number; montant: string };
type EstimationApiResponse = {
  donnees?: Estimation[];
  succes?: boolean;
  message?: string;
};

type SimHistoryItem = {
  id: string; // unique id (timestamp-based)
  indexCompteur: number; // user input
  conso: number; // from API
  montant: string; // from API
  date: string; // dd/mm/yyyy
};

const STORAGE_KEY = "last_estimation";
const SIM_HISTORY_KEY = "sim_history_v1";
const HIDE_MS = 12_000; // 12 seconds

// helper: format dd/mm/yyyy
const formatDDMMYYYY = (d = new Date()) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

// add one record to history (keeps most-recent first)
async function addToHistory(item: SimHistoryItem) {
  try {
    const raw = await AsyncStorage.getItem(SIM_HISTORY_KEY);
    const list: SimHistoryItem[] = raw ? JSON.parse(raw) : [];
    const next = [item, ...list].slice(0, 100); // keep last 100
    await AsyncStorage.setItem(SIM_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export default function Simuler() {
  const { colors } = useTheme();

  const [indexCompteur, setIndexCompteur] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimation, setEstimation] = useState<Estimation | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setEstimation(parsed?.data ?? null);
          setSavedAt(parsed?.savedAt ?? null);
        }
      } catch {
        /* ignore */
      }
    })();

    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  const scheduleHide = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(async () => {
      setEstimation(null);
      setSavedAt(null);
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }, HIDE_MS);
  };

  const handleSimuler = async () => {
    setError(null);
    setLoading(true);
    try {
      const idx = Number(indexCompteur);
      if (!indexCompteur || Number.isNaN(idx) || idx < 0) {
        throw new Error(
          "Veuillez saisir un index compteur valide (nombre positif)."
        );
      }

      const res = (await getEstimation(idx)) as EstimationApiResponse;

      if (res?.succes === false) {
        throw new Error(res?.message || "La simulation a échoué.");
      }

      const item = res?.donnees?.[0];
      if (!item) throw new Error("Aucune estimation retournée.");

      const e: Estimation = { conso: item.conso, montant: item.montant };
      setEstimation(e);

      const nowISO = new Date().toISOString();
      setSavedAt(nowISO);
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ data: e, savedAt: nowISO })
      );

      const historyRecord: SimHistoryItem = {
        id: String(Date.now()),
        indexCompteur: idx,
        conso: item.conso,
        montant: item.montant,
        date: formatDDMMYYYY(new Date()),
      };
      await addToHistory(historyRecord);

      // Clear input + close keyboard
      setIndexCompteur("");
      Keyboard.dismiss();

      // Start auto-hide
      scheduleHide();
    } catch (e: any) {
      setError(e?.message || "Erreur inattendue");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setEstimation(null);
    setSavedAt(null);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const disabled = loading || !indexCompteur.trim();

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <Text style={[styles.title, { color: colors.TEXT }]}>
        Estimez votre facture d'eau.
      </Text>
      <Text style={[styles.text, { color: colors.TEXT }]}>
        Renseignez l'index puis appuyez sur SIMULER.
      </Text>

      <TextInput
        style={{ marginBottom: 12 }}
        label="Index Compteur"
        value={indexCompteur}
        onChangeText={setIndexCompteur}
        keyboardType="numeric"
        mode="outlined"
        underlineColor="transparent"
        theme={{
          roundness: 15,
          colors: {
            primary: colors.Icons_Tint,
            text: colors.TEXT,
            placeholder: colors.TEXT,
            background: colors.BG_CARD,
            outline: colors.TEXT,
          },
        }}
      />

      {error ? (
        <Text style={{ color: "#ff6b6b", marginBottom: 12 }}>{error}</Text>
      ) : null}

      <TouchableOpacity
        style={[
          styles.btn,
          {
            backgroundColor: disabled ? "#8f8f8f55" : colors.Btn_Bg,
            opacity: disabled ? 0.7 : 1,
          },
        ]}
        onPress={handleSimuler}
        disabled={disabled}
      >
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={[styles.btnText, { color: colors.TEXT }]}>SIMULER</Text>
        )}
      </TouchableOpacity>

      {estimation && (
        <View
          style={[
            styles.resultBox,
            {
              backgroundColor: colors.BG_CARD,
              borderColor: colors.TEXT + "55",
            },
          ]}
        >
          <Text style={[styles.resultTitle, { color: colors.TEXT }]}>
            Resultat de la simulation
          </Text>

          <View
            style={[styles.box, { backgroundColor: colors.SUCCESS_MESSAGE }]}
          >
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.TEXT }]}>
                Consommation :{" "}
              </Text>
              <Text style={[styles.value, { color: colors.ERROR_MESSAGE }]}>
                {estimation.conso} (m³)
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.TEXT }]}>
                Montant estimé:{" "}
              </Text>
              <Text style={[styles.value, { color: colors.ERROR_MESSAGE }]}>
                {estimation.montant}
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.resultTitle,
              { color: colors.ERROR_MESSAGE, marginTop: 10 },
            ]}
          >
            Attention !!!
          </Text>
          <Text
            style={[styles.resultTitle, { color: colors.TEXT, fontSize: 16 }]}
          >
            Ceci n'est qu'une estimation, votre vraie facture peut avoir un
            montant différent du montant affiché ci-dessus !
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontWeight: "bold", marginBottom: 6 },
  text: { marginBottom: 10 },
  btn: {
    padding: 12,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { fontWeight: "bold" },
  resultBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  resultTitle: {
    fontWeight: "bold",
    marginBottom: 10,
    fontSize: 16,
    textAlign: "center",
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  label: { opacity: 0.9, fontWeight: "bold" },
  value: { fontWeight: "bold" },
  savedAt: { marginTop: 8, opacity: 0.8 },
  box: { padding: 12, borderRadius: 15 },
  clearBtn: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
});
