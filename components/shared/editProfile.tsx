import { useClient } from "@/components/shared/ClientContext";
import { photoProfile } from "@/service/POST_Method";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useClientData } from "../../components/hooks/useClientData";
import { useTheme } from "./ThemeContext";

export default function EditProfile() {
  const { colors } = useTheme();
  const { idClient } = useClient();
  const { refetchAll } = useClientData();
  const [loading, setLoading] = React.useState(false);

  const onPickAndUpload = async () => {
    try {
      if (!idClient) {
        Alert.alert("Profil", "Identifiant client introuvable.");
        return;
      }

      // 1) Ask gallery permission (no camera needed)
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Permission requise",
          "L’accès à la galerie est nécessaire pour choisir une photo."
        );
        return;
      }

      // 2) Let user pick an image (force base64)
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
        exif: false,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];
      if (!asset?.base64) {
        Alert.alert("Échec", "Aucune image valide récupérée.");
        return;
      }

      // 3) Upload to API
      setLoading(true);
      await photoProfile({
        IdClient: idClient,
        PhotoClient: asset.base64,
      });

      // 4) Refresh cached data (profile, etc.)
      await refetchAll?.();

      Alert.alert("Succès", "Photo de profil mise à jour.");
    } catch (e: any) {
      Alert.alert("Erreur", e?.message ?? "Échec de l’envoi de la photo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={onPickAndUpload}
      style={[styles.box, { backgroundColor: colors.BG_CARD }]}
    >
      {loading ? (
        <View style={[{ paddingHorizontal: 4, paddingVertical: 2 }]}>
          <ActivityIndicator size="small" color={colors.Icons_Tint} />
        </View>
      ) : (
        <MaterialCommunityIcons
          name="image-edit"
          size={24}
          color={colors.Icons_Tint}
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  box: {
    position: "absolute",
    top: -5,
    right: -5,
    borderRadius: 20,
    padding: 4,
    elevation: 3,
  },
});
