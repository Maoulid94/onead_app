import { Image, StyleSheet, Text, View } from "react-native";
import { useTheme } from "./ThemeContext";
interface TitleTextProp {
  logo: any;
  welcomeText: string;
  appName: string;
}

export default function TitleText({
  logo,
  welcomeText,
  appName,
}: TitleTextProp) {
  const { colors, theme } = useTheme();
  return (
    <View style={styles.container}>
      <Image style={styles.logo} source={logo} />
      <Text style={[styles.welcomeText, { color: colors.TEXT }]}>
        {welcomeText}
      </Text>
      <Text style={[styles.appName, { color: colors.TEXT }]}>{appName}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    height: 100,
    resizeMode: "contain",
  },
  welcomeText: {
    fontSize: 16,
    // color: "#666",
    marginBottom: 5,
  },
  appName: {
    fontSize: 22,
    fontWeight: "bold",
    // color: "#333",
  },
});
