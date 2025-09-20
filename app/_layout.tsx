import { AuthProvider } from "@/components/hooks/authContext";
import { ClientProvider } from "@/components/shared/ClientContext";
import ThemeProvider, { useTheme } from "@/components/shared/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";

const queryClient = new QueryClient();
export default function RootLayout() {
  function RootLayoutInner() {
    const { colors } = useTheme();

    return (
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/sign_Up" options={{ headerShown: false }} />
        <Stack.Screen
          name="screens/Settings"
          options={{
            title: "Settings",
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },
            headerTintColor: colors.Icons_Tint,
          }}
        />
        <Stack.Screen
          name="screens/inputIndexCpmpteur"
          options={{
            title: "Index compteur",
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },
            headerTintColor: colors.Icons_Tint,
          }}
        />
        <Stack.Screen
          name="screens/uploadPhoto"
          options={{
            title: "Prendre une photo",
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },
            headerTintColor: colors.Icons_Tint,
          }}
        />
        <Stack.Screen
          name="screens/displayPhotoCompteur"
          options={{
            title: "Photo du Compteur",
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },
            headerTintColor: colors.Icons_Tint,
          }}
        />
        <Stack.Screen
          name="screens/infoProfile"
          options={{
            title: "Profil",
            headerStyle: { backgroundColor: colors.BG_CONTENT },
            headerTitleStyle: { color: colors.TEXT },
            headerTintColor: colors.Icons_Tint,
          }}
        />
      </Stack>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ClientProvider>
          <ThemeProvider>
            <RootLayoutInner />
          </ThemeProvider>
        </ClientProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
