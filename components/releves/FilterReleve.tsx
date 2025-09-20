import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../shared/ThemeContext";
export default function FilterReleve() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CARD }]}>
      <TouchableOpacity
        onPress={() => {
          router.push("/screens/inputIndexCpmpteur");
        }}
        style={styles.content}
      >
        <Text style={[styles.Text, { color: colors.TEXT }]}>
          Upload Photo
        </Text>
        <MaterialIcons name="ads-click" size={24} color={colors.Icons_Tint} />
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, borderRadius: 10, marginBottom: 10 },
  content: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  Text: { fontSize: 14, marginBottom: 3 },
});
