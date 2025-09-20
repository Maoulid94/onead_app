import { useTheme } from "@/components/shared/ThemeContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-paper";

type AnyParams = Record<string, string | string[] | undefined>;

export default function SaisieIndexCompteur() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
 const raw = params.numReleve as string | string[] | undefined;
 const numReleve = Array.isArray(raw) ? raw[0] : raw;
  const [indexValue, setIndexValue] = React.useState<string>("");

  const onNext = () => {
    const n = Number(indexValue);
    if (!indexValue || Number.isNaN(n) || n < 0) {
      Alert.alert("Erreur", "Veuillez saisir un index compteur valide.");
      return;
    }
    if (!numReleve || Number.isNaN(Number(numReleve))) {
      Alert.alert("Erreur", "Numéro de relevé introuvable.");
      return;
    }
    router.push({
      pathname: "/screens/uploadPhoto",
      params: { indexCompteur: String(n), numReleve },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <TextInput
        value={indexValue}
        onChangeText={setIndexValue}
        style={{ marginBottom: 20 }}
        label={"Index Compteur"}
        placeholderTextColor={colors.TEXT}
        keyboardType="numeric"
        mode="outlined"
        underlineColor="transparent"
        theme={{
          roundness: 15,
          colors: {
            primary: colors.Icons_Tint,
            text: colors.TEXT,
            placeholder: colors.TEXT,
            background: colors.BG_CONTENT,
            outline: colors.TEXT,
            onSurface: colors.TEXT,
            onSurfaceVariant: colors.TEXT,
          },
        }}
      />
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: colors.Btn_Bg }]}
        onPress={onNext}
      >
        <Text style={styles.title}>Suivant</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontWeight: "bold" },
  btn: {
    padding: 10,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
});
