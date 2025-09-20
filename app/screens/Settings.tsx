import { useClientData } from "@/components/hooks/useClientData";
import { useTheme } from "@/components/shared/ThemeContext";
import { getProfileSource } from "@/utils/getProfileSource";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useState } from "react";

import ChangePasswordModal from "@/components/shared/ChangePasswordModal";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ThemePickerModal, {
  ThemeOption,
} from "../../components/shared/ThemeChoose";

export default function SettingsScreen() {
  const { colors, theme, changeTheme } = useTheme();
  const router = useRouter();
  const { infoQ } = useClientData();
  const [themeModal, setThemeModal] = useState(false);
  const [pwModal, setPwModal] = useState(false);

  const client = infoQ.data?.donnees?.[0];
  const profileSource = getProfileSource(client?.photo_client);

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      {/* Profile row */}
      <TouchableOpacity
        onPress={() => router.push("/screens/infoProfile")}
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
        activeOpacity={0.8}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CARD }]}>
          {infoQ.isLoading ? (
            <View
              style={[
                styles.profileLoading,
                { backgroundColor: colors.BG_CONTENT },
              ]}
            >
              <ActivityIndicator size="small" color={colors.Icons_Tint} />
            </View>
          ) : (
            <Image
              style={[styles.img, { borderColor: colors.Icons_Tint }]}
              source={profileSource}
            />
          )}

          <Text style={{ color: colors.TEXT, fontSize: 16, fontWeight: "600" }}>
            {infoQ.isError ? "—" : client?.nom ?? "Guest User"}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Theme */}
      <TouchableOpacity
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
        onPress={() => setThemeModal(true)}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <Ionicons
            name="invert-mode-outline"
            size={24}
            color={colors.Icons_Tint}
          />
          <Text style={[styles.text, { color: colors.TEXT }]}>Theme</Text>
        </View>
      </TouchableOpacity>

      {/* Mot de passe modifie */}
      <TouchableOpacity
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
        onPress={() => setPwModal(true)}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <MaterialIcons name="password" size={24} color={colors.Icons_Tint} />
          <Text style={[styles.text, { color: colors.TEXT }]}>
            Modifier le mot de passe
          </Text>
        </View>
      </TouchableOpacity>

      {/* Language */}
      <TouchableOpacity
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <MaterialIcons name="language" size={24} color={colors.Icons_Tint} />
          <Text style={[styles.text, { color: colors.TEXT }]}>Language</Text>
        </View>
      </TouchableOpacity>

      {/* Help */}
      <TouchableOpacity
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <Feather name="help-circle" size={24} color={colors.Icons_Tint} />
          <Text style={[styles.text, { color: colors.TEXT }]}>Help</Text>
        </View>
      </TouchableOpacity>

      {/* About */}
      <TouchableOpacity
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <Feather name="info" size={24} color={colors.Icons_Tint} />
          <Text style={[styles.text, { color: colors.TEXT }]}>About</Text>
        </View>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity
        onPress={() => router.replace("/")}
        style={[styles.content, { backgroundColor: colors.BG_CARD }]}
      >
        <View style={[styles.box, { backgroundColor: colors.BG_CONTENT }]}>
          <Feather name="log-out" size={24} color={colors.Icons_Tint} />
          <Text style={[styles.text, { color: colors.TEXT }]}>Logout</Text>
        </View>
      </TouchableOpacity>
      {/* Modal séparé */}
      <ThemePickerModal
        visible={themeModal}
        selected={theme as ThemeOption}
        onSelect={(t) => {
          changeTheme(t);
          setThemeModal(false);
        }}
        onClose={() => setThemeModal(false)}
      />
      <ChangePasswordModal
        visible={pwModal}
        idClient={client?.id_client ?? client?.IdClient}
        onClose={() => setPwModal(false)}
        onSuccess={() => {
          // optional: refresh client info or show a toast
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingVertical: 5, paddingHorizontal: 10, gap: 10 },
  content: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    padding: 6,
  },
  box: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 10,
  },
  img: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 0.5,
    resizeMode: "cover",
  },
  profileLoading: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 16 },
});
