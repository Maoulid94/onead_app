import { DebugBoundary } from "@/components/shared/DebugBoundary";
import MenuComponent from "@/components/shared/Menu";
import { useTheme } from "@/components/shared/ThemeContext";
import Colors from "@/constants/colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Tabs, useRouter } from "expo-router";
// import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useState } from "react";
import { StatusBar, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
  const router = useRouter();
  const { colors, theme } = useTheme();
  const isDark = theme === "dark";
  const [IsMenuVisible, setIsMenuVisible] = useState(false);
  const insets = useSafeAreaInsets();

  // Prevent white flash and make system bars draw over your bg color
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.BG_CONTENT);
  }, [colors.BG_CONTENT]);

  const handleOpenMenu = () => setIsMenuVisible(true);
  const handleCloseMenu = () => setIsMenuVisible(false);
  const handleSettingsPress = () => {
    setIsMenuVisible(true);
    router.push("/screens/Settings");
    setIsMenuVisible(false);
  };

  return (
    <>
      <StatusBar
        barStyle={colors === Colors.darkMode ? "light-content" : "dark-content"}
        backgroundColor={colors.BG_CONTENT}
      />
      <View />
      <DebugBoundary>
        <Tabs
          initialRouteName="dashboard"
          screenOptions={({ route }) => ({
            headerTitleAlign: "center",
            headerTintColor: colors.TEXT,
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },

            // Make sure the scene (content area) also matches your background
            sceneContainerStyle: { backgroundColor: colors.BG_CONTENT },
            statusBarStyle: isDark ? "light" : "dark",
            statusBarBackgroundColor: colors.BG_CONTENT, // Android
            statusBarTranslucent: false,

            tabBarStyle: {
              backgroundColor: colors.BG_CONTENT,
              borderTopWidth: 0,
            },
            tabBarActiveTintColor: colors.Icons_Tint,
            tabBarInactiveTintColor: colors.TEXT,

            // Optional: per-screen status bar style (works with expo-router)
            // statusBarStyle: isDark ? "light" : "dark",

            headerRight: () => (
              <TouchableOpacity onPress={handleOpenMenu}>
                <MaterialCommunityIcons
                  name="dots-vertical"
                  size={24}
                  color={colors.Icons_Tint}
                />
              </TouchableOpacity>
            ),

            tabBarIcon: ({ focused }) => {
              let iconComponent;
              if (route.name === "dashboard") {
                iconComponent = focused ? (
                  <Ionicons
                    name="bar-chart"
                    size={22}
                    color={colors.Icons_Tint}
                  />
                ) : (
                  <Ionicons
                    name="bar-chart-outline"
                    size={22}
                    color={colors.TEXT}
                  />
                );
              } else if (route.name === "releves") {
                iconComponent = focused ? (
                  <Ionicons
                    name="document-text"
                    size={22}
                    color={colors.Icons_Tint}
                  />
                ) : (
                  <Ionicons
                    name="document-text-outline"
                    size={22}
                    color={colors.TEXT}
                  />
                );
              } else if (route.name === "simulation") {
                iconComponent = focused ? (
                  <MaterialCommunityIcons
                    name="calculator-variant"
                    size={22}
                    color={colors.Icons_Tint}
                  />
                ) : (
                  <MaterialCommunityIcons
                    name="calculator-variant-outline"
                    size={22}
                    color={colors.TEXT}
                  />
                );
              } else if (route.name === "portefeuille") {
                iconComponent = focused ? (
                  <Ionicons name="wallet" size={24} color={colors.Icons_Tint} />
                ) : (
                  <Ionicons
                    name="wallet-outline"
                    size={22}
                    color={colors.TEXT}
                  />
                );
              }
              return (
                <View
                  style={{
                    backgroundColor: focused ? colors.BG_CARD : "transparent",
                    paddingVertical: 2,
                    paddingHorizontal: 4,
                    borderRadius: 8,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {iconComponent}
                </View>
              );
            },
          })}
        >
          <Tabs.Screen name="dashboard" options={{ title: "Dashboard" }} />
          <Tabs.Screen
            name="releves"
            options={{ title: "Relévés", headerTitle: "Liste des Relévés" }}
          />
          <Tabs.Screen
            name="simulation"
            options={{ headerShown: false, title: "Simulation" }}
          />
          <Tabs.Screen
            name="portefeuille"
            options={{ title: "Portefeuille", headerTitle: "Mon Portefeuille" }}
          />
        </Tabs>
      </DebugBoundary>

      <MenuComponent
        IsVisible={IsMenuVisible}
        onClose={handleCloseMenu}
        onSettingPress={handleSettingsPress}
      />
    </>
  );
}
