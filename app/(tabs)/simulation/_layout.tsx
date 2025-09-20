import MenuComponent from "@/components/shared/Menu";
import { useTheme } from "@/components/shared/ThemeContext";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { TouchableOpacity } from "react-native";

export default function SimulationStackLayout() {
  const { colors, theme } = useTheme();
  const router = useRouter();
  const [IsMenuVisible, setIsMenuVisible] = useState(false);
  const handleOpenMenu = () => {
    setIsMenuVisible(true);
  };
  const handleCloseMenu = () => {
    setIsMenuVisible(false);
  };
  const handleSettingsPress = () => {
    setIsMenuVisible(true);
    router.push("/screens/Settings");
    setIsMenuVisible(false);
  };

  return (
    <>
      <Stack
        screenOptions={{
          headerTitleAlign: "center",
          headerTintColor: colors.TEXT,
          headerRight: () => (
            <TouchableOpacity onPress={handleOpenMenu}>
              <MaterialCommunityIcons
                name="dots-vertical"
                size={24}
                color={colors.Icons_Tint}
              />
            </TouchableOpacity>
          ),
          headerStyle: { backgroundColor: colors.BG_CONTENT },
          headerTitleStyle: { color: colors.TEXT },
        }}
      />
      <MenuComponent
        IsVisible={IsMenuVisible}
        onClose={handleCloseMenu}
        onSettingPress={handleSettingsPress}
      />
    </>
  );
}
