import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useTheme } from "./ThemeContext";

interface ButtonProp {
  text: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export default function Button({
  text,
  onPress,
  loading,
  disabled,
}: ButtonProp) {
  const { colors, theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.btn, { backgroundColor: colors.Btn_Bg }]}
    >
      <Text style={[styles.text, { color: colors.TEXT }]}>{text}</Text>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  btn: {
    width: 280,
    padding: 10,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  text: {
    fontSize: 18,
    fontWeight: "bold",
  },
});
export { Button };
