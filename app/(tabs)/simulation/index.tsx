import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";

import { useTheme } from "@/components/shared/ThemeContext";
import History from "./history";
import Simuler from "./simuler";

const Tab = createMaterialTopTabNavigator();

export default function SimulationTabView() {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions({ title: "Simulation" });
  }, [navigation]);
  const { colors, theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.Icons_Tint,
        tabBarIndicatorStyle: { backgroundColor: colors.Icons_Tint },
        tabBarStyle: {
          backgroundColor: colors.BG_CONTENT,
          borderColor: colors.BG_CONTENT,
        },
        tabBarLabelStyle: { fontWeight: "bold" },
      }}
    >
      <Tab.Screen name="Simuler" component={Simuler} />
      <Tab.Screen name="Historique" component={History} />
    </Tab.Navigator>
  );
}
