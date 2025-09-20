import Button from "@/components/shared/Button";
import CréerAndConnexionLink from "@/components/shared/CréerAndConnexionText";
import TextInputField from "@/components/shared/TextInputField";
import { useTheme } from "@/components/shared/ThemeContext";
import TitleText from "@/components/shared/TitleText";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import logoImage from "../../assets/images/logo.png";

import { creerCompte } from "../../service/POST_Method";

export default function Sign_Up() {
  const router = useRouter();
  const { colors } = useTheme();

  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [clientNumber, setClientNumber] = useState("");
  const [compteurNumber, setCompteurNumber] = useState("");
  const [loading, setLoading] = useState(false);

  // ---- Validations ----
  const isEmail = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    [email]
  );
  const isNumeric = (v: string) => /^\d+$/.test(v.trim());
  const formValid = useMemo(
    () =>
      isEmail &&
      isNumeric(telephone) &&
      isNumeric(clientNumber) &&
      compteurNumber.trim().length > 0,
    [isEmail, telephone, clientNumber, compteurNumber]
  );

  // ---- Submit ----
  const handleSignUp = async () => {
    if (!formValid) {
      Alert.alert("Formulaire incomplet", "Merci de vérifier les champs.");
      return;
    }

    setLoading(true);
    try {
      const res = await creerCompte({
        IdClient: Number(clientNumber),
        NumPortable: Number(telephone),
        Email: email.trim(),
        CodeCompteur: compteurNumber.trim(),
      });

      let success = false;
      let msg = "Votre compte est bien créé";
      let password = "";

      // Cas normalisé (recommandé)
      if (
        typeof res === "object" &&
        "success" in res &&
        "message" in res &&
        "password" in res
      ) {
        success = (res as any).success;
        msg = (res as any).message;
        password = (res as any).password;
      } else {
        // Cas enveloppe brute -> on parse ici
        const raw = (res as any)?.donnees?.[0]?.sp_cree_compte ?? "";
        let inner: { Data?: string; "Message:"?: string; Resultat?: number } =
          {};
        try {
          inner = raw ? JSON.parse(raw) : {};
        } catch {}
        success = inner?.Resultat === 1 || (res as any)?.ok === true;
        msg = inner?.["Message:"] || (res as any)?.message || msg;
        password = inner?.Data || "";
      }

      if (!success) {
        Alert.alert("Inscription", msg || "Échec de création du compte.");
        return;
      }

      // Succès → afficher mot de passe + options Copier
      Alert.alert("Succès", `${msg}\n\nMot de passe: ${password}`, [
        {
          text: "Copier",
          onPress: async () => {
            await Clipboard.setStringAsync(password);
            Alert.alert("Copié", "Mot de passe copié dans le presse-papiers.");
            router.replace("/");
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert("Erreur", err?.message ?? "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaProvider style={styles.container}>
      <ImageBackground
        style={styles.imageBackground}
        source={require("../../assets/images/background.jpg")}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "android" ? "height" : "padding"}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            <View style={[styles.card, { backgroundColor: colors.BG_CARD }]}>
              <TitleText
                logo={logoImage}
                welcomeText="Bienvenue sur l'application"
                appName="ONEAD Mobile"
              />

              <TextInputField
                label="Email"
                onChangeText={setEmail}
                value={email}
                iconName="envelope"
                keyboardType="email-address"
                style={
                  !isEmail && email
                    ? { borderColor: "red", borderWidth: 1 }
                    : undefined
                }
              />

              <TextInputField
                label="N° Téléphone"
                onChangeText={setTelephone}
                value={telephone}
                iconName="phone"
                keyboardType="numeric"
                style={
                  telephone && !isNumeric(telephone)
                    ? { borderColor: "red", borderWidth: 1 }
                    : undefined
                }
              />

              <TextInputField
                label="N° Client"
                onChangeText={setClientNumber}
                value={clientNumber}
                iconName="user"
                keyboardType="numeric"
                style={
                  clientNumber && !isNumeric(clientNumber)
                    ? { borderColor: "red", borderWidth: 1 }
                    : undefined
                }
              />

              <TextInputField
                label="N° Compteur"
                onChangeText={setCompteurNumber}
                value={compteurNumber}
                iconName="gauge"
                keyboardType="numeric"
              />

              <Button
                text={loading ? "Création..." : "Connexion"}
                onPress={handleSignUp}
                loading={loading}
              />

              <CréerAndConnexionLink
                text="Vous avez déjà un compte ?"
                onPress={() => router.replace("/")}
                link="Connexion"
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageBackground: { flex: 1, resizeMode: "cover" },
  keyboardAvoidingView: { flex: 1 },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "85%",
    opacity: 0.9,
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
});
