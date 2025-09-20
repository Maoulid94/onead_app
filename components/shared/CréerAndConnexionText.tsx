import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "./ThemeContext";

interface CréerAndConnexionLinkProp {
  text: string;
  onPress: () => void;
  link: string;
}

export default function CréerAndConnexionLink({
  text,
  onPress,
  link,
}: CréerAndConnexionLinkProp) {
  const { colors, theme } = useTheme();
  return (
    <View style={styles.container}>
      <Text style={[styles.text, { color: colors.TEXT }]}>{text}</Text>
      <TouchableOpacity onPress={onPress}>
        <Text style={[styles.text, { color: colors.link }]}>{link}</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flexDirection: "row", marginTop: 10, gap: 8 },
  text: { fontSize: 16 },
});
