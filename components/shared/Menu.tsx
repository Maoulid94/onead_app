import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "./ThemeContext";

interface MenuProps {
  IsVisible: boolean;
  onClose: () => void;
  onSettingPress: () => void;
}
export default function MenuComponent({
  IsVisible,
  onClose,
  onSettingPress,
}: MenuProps) {
  const { colors, theme } = useTheme();

  return (
    <Modal
      transparent={true}
      visible={IsVisible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={[styles.menuContainer, { backgroundColor: colors.BG_CONTENT }]}
        >
          <TouchableOpacity style={[styles.menuItem,{backgroundColor:colors.BG_CONTENT}]} onPress={onSettingPress}>
            <Text style={[styles.menuItemText, { color: colors.TEXT }]}>
              Settings
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    // width:40,
    flex: 1,
    // backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-start", // Align to top right
    alignItems: "flex-end",
    paddingTop: 66, // Adjust as needed to position below header
    paddingRight: 3,
  },
  menuContainer: {
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 150,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    // borderBottomWidth: 1,
    borderBottomColor: "#eee", // Adjust for theme
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
