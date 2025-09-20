import { useAuth } from "@/components/hooks/authContext";
import Button from "@/components/shared/Button";
import CréerAndConnexionLink from "@/components/shared/CréerAndConnexionText";
import TextInputField from "@/components/shared/TextInputField";
import { useTheme } from "@/components/shared/ThemeContext";
import TitleText from "@/components/shared/TitleText";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useLoginFlow } from "../components/hooks/useLoginFlow";
import logoImage from "./../assets/images/logo.png";

export default function Login() {
  const { colors } = useTheme();
  const router = useRouter();
  const [Login, setLogin] = useState("");
  const [MotPasse, setMotPasse] = useState("");
  const { isLoading, run } = useLoginFlow();
  const { setUser } = useAuth();

  const onSubmit = async () => {
    const loginNum = Login.trim();
    const pwd = MotPasse.trim();

    if (!loginNum || !pwd) {
      Alert.alert(
        "Champs requis",
        "Numéro de compte et mot de passe sont obligatoires."
      );
      return;
    }
    if (!/^\d+$/.test(loginNum)) {
      Alert.alert(
        "Format invalide",
        "Le numéro de compte doit être numérique."
      );
      return;
    }

    try {
      // safety: bail if already loading (your hook should set it, but double-guard)
      if (isLoading) return;

      // add a 15s timeout so a stuck network doesn’t “freeze”
      const withTimeout = <T,>(p: Promise<T>, ms = 15000): Promise<T> =>
        new Promise((resolve, reject) => {
          const t = setTimeout(
            () => reject(new Error("Délai dépassé (15s)")),
            ms
          );
          p.then(
            (v) => {
              clearTimeout(t);
              resolve(v);
            },
            (e) => {
              clearTimeout(t);
              reject(e);
            }
          );
        });

      const ok = await withTimeout(run(loginNum, pwd));

      if (ok) {
        setUser({ id_client: Number(loginNum) });
        router.replace("/dashboard");
      } else {
        Alert.alert("Échec de connexion", "Identifiants invalides.");
      }
    } catch (e: any) {
      Alert.alert("Erreur réseau", e?.message ?? "Impossible de se connecter.");
    }
  };

  return (
    <SafeAreaProvider style={styles.container}>
      <ImageBackground
        style={styles.imageBackground}
        source={require("./../assets/images/background.jpg")}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "android" ? "height" : "padding"}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView contentContainerStyle={styles.scrollViewContent}>
            <View style={[styles.card, { backgroundColor: colors.BG_CARD }]}>
              <TitleText
                logo={logoImage}
                welcomeText="Bienvenu sur l'application"
                appName="ONEAD Mobile"
              />

              <TextInputField
                label="Numéro de compte"
                onChangeText={setLogin}
                value={Login}
                iconName="user"
                keyboardType="numeric"
              />
              <TextInputField
                label="Mot de passe"
                onChangeText={setMotPasse}
                value={MotPasse}
                password
                iconName="lock"
              />

              <TouchableOpacity
                style={styles.forgotPasswordTouchable}
                disabled={isLoading}
              >
                <Text
                  style={[styles.forgotPasswordText, { color: colors.link }]}
                >
                  Mot de passe oublié
                </Text>
              </TouchableOpacity>

              <Button
                text={isLoading ? "Connexion..." : "Connexion"}
                onPress={onSubmit}
                disabled={isLoading}
              />

              <CréerAndConnexionLink
                text="vous n'avez pas de compte?"
                onPress={() => router.replace("/auth/sign_Up")}
                link="créer"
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
  forgotPasswordTouchable: {
    alignSelf: "flex-end",
    marginTop: 5,
    marginBottom: 20,
    paddingRight: 10,
  },
  forgotPasswordText: { fontSize: 14 },
});
