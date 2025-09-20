import { useTheme } from "@/components/shared/ThemeContext";
import Feather from "@expo/vector-icons/Feather";
import React, { memo } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export type ThemeOption = "light" | "dark" | "system";

interface ThemePickerModalProps {
  visible: boolean;
  selected: ThemeOption;
  onSelect: (t: ThemeOption) => void;
  onClose: () => void;
}

function ThemePickerModal({
  visible,
  selected,
  onSelect,
  onClose,
}: ThemePickerModalProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {/* Backdrop */}
      <Pressable
        style={[
          styles.overlay,
          { backgroundColor: colors.BG_CONTENT, opacity: 0.5 },
        ]}
        onPress={onClose}
      >
        <View />
      </Pressable>

      {/* Card */}
      <View style={styles.centerWrap} pointerEvents="box-none">
        <View style={[styles.card, { backgroundColor: colors.BG_CARD }]}>
          <Text style={[styles.title, { color: colors.TEXT }]}>
            Choose Theme
          </Text>

          {(["light", "dark", "system"] as ThemeOption[]).map((t) => {
            const isActive = t === selected;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.option,
                  {
                    borderColor: isActive
                      ? colors.Icons_Tint
                      : colors.Icons_Tint,
                    backgroundColor: isActive
                      ? colors.BG_CONTENT
                      : "transparent",
                  },
                ]}
                onPress={() => onSelect(t)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: isActive ? colors.Icons_Tint : colors.TEXT },
                  ]}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>

                {isActive ? (
                  <Feather name="check" size={20} color={colors.Icons_Tint} />
                ) : (
                  <View style={{ width: 20 }} />
                )}
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: colors.Icons_Tint }]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={[styles.cancelText, { color: colors.TEXT }]}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default memo(ThemePickerModal);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  centerWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    width: "84%",
    borderRadius: 12,
    padding: 16,
    gap: 8,
    elevation: 4,
  },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 6 },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionText: { fontSize: 16, fontWeight: "500" },
  cancelBtn: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelText: { fontSize: 16 },
});
