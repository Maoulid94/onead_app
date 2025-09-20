import { PhotoCache } from "@/components/releves/PhotoCache";
import { useClient } from "@/components/shared/ClientContext";
import { useTheme } from "@/components/shared/ThemeContext";
import { indexCompteur } from "@/service/POST_Method";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type AnyParams = Record<string, string | string[] | undefined>;

export default function UploadIndexPhotoScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { idClient } = useClient();

  // --- Normalize params (expo-router can give string | string[]) ---
  const params = useLocalSearchParams() as AnyParams;

  const rawIndex = params.indexCompteur;
  const rawReleve = params.numReleve; // 👈 lowercase only, unified everywhere

  const indexFromParams = Array.isArray(rawIndex) ? rawIndex[0] : rawIndex;
  const numReleve = Array.isArray(rawReleve) ? rawReleve[0] : rawReleve;

  // Small helper to convert safely to number
  const toNum = (v?: string | null) => Number((v ?? "").trim());

  const [imageUri, setImageUri] = React.useState<string | null>(null);
  const [base64Img, setBase64Img] = React.useState<string | null>(null);
  const [coords, setCoords] = React.useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const ensurePermissionsSmart = async () => {
    let cam = await ImagePicker.getCameraPermissionsAsync();
    if (!cam.granted) {
      if (cam.canAskAgain)
        cam = await ImagePicker.requestCameraPermissionsAsync();
      if (!cam.granted) {
        await Linking.openSettings(); // Opens app settings (Expo Go)
        return false;
      }
    }

    let loc = await Location.getForegroundPermissionsAsync();
    if (!loc.granted) {
      if (loc.canAskAgain)
        loc = await Location.requestForegroundPermissionsAsync();
      if (!loc.granted) {
        await Linking.openSettings();
        return false;
      }
    }
    return true;
  };

  const takePhotoWithLocation = async () => {
    const ok = await ensurePermissionsSmart();
    if (!ok) return;

    // Capture location first
    try {
      const pos = await Location.getCurrentPositionAsync({});
      setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
    } catch (e) {
      console.warn("Erreur localisation", e);
      Alert.alert("Erreur", "Impossible de capturer la localisation.");
      return;
    }

    // Open camera
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      base64: true,
      quality: 0.85,
    });

    if (res.canceled || !res.assets?.length) return;

    const asset = res.assets[0];
    setImageUri(asset.uri ?? null);
    setBase64Img(asset.base64 ?? null);
  };

  const onSubmit = async () => {
    if (!idClient || Number.isNaN(Number(idClient))) {
      Alert.alert("Erreur", "IdClient introuvable. Veuillez vous reconnecter.");
      return;
    }

    const iCompteur = toNum(indexFromParams);
    const nReleve = toNum(numReleve);

    if (!numReleve || Number.isNaN(nReleve)) {
      Alert.alert("Erreur", "Numéro de relevé manquant.");
      return;
    }
    if (!indexFromParams || Number.isNaN(iCompteur)) {
      Alert.alert("Erreur", "Index Compteur manquant.");
      return;
    }
    if (!base64Img) {
      Alert.alert("Erreur", "Veuillez prendre une photo.");
      return;
    }
    if (!coords) {
      Alert.alert("Erreur", "Localisation manquante.");
      return;
    }

    try {
      setSubmitting(true);
      await indexCompteur({
        NumReleve: nReleve,
        IndexCompteur: iCompteur,
        Latitude: coords.lat,
        Longitude: coords.lon,
        PhotoCompteur: base64Img,
      });
      Alert.alert("Succès", "Votre relevé a été soumis.");
      PhotoCache.set(nReleve, base64Img);
      router.replace({
        pathname: "/(tabs)/releves",
        params: { updatedReleve: String(nReleve) },
      });
    } catch (e: any) {
      console.log(e?.message);
      Alert.alert("Échec", e?.message || "Erreur lors de l’envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={takePhotoWithLocation}
        style={[styles.card, { backgroundColor: colors.BG_CARD }]}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imgPreview} />
        ) : (
          <>
            <Text style={{ color: colors.TEXT }}>
              Touchez pour ouvrir la caméra
            </Text>
            <MaterialCommunityIcons
              name="camera"
              size={24}
              color={colors.TEXT}
            />
          </>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        disabled={submitting}
        onPress={onSubmit}
        style={[
          styles.btn,
          { backgroundColor: colors.Btn_Bg, opacity: submitting ? 0.6 : 1 },
        ]}
      >
        <Text style={styles.title}>
          {submitting ? "Envoi..." : "Soumettre"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontWeight: "bold" },
  card: {
    gap: 15,
    height: 300,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    marginBottom: 10,
  },
  imgPreview: {
    width: "100%",
    height: "100%",
    borderRadius: 15,
    resizeMode: "cover",
  },
  btn: {
    padding: 10,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
});
