import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useState } from "react";
import {
  NativeSyntheticEvent,
  ReturnKeyTypeOptions,
  StyleSheet,
  TextInputSubmitEditingEventData,
  TouchableOpacity,
  View,
} from "react-native";
import { TextInput } from "react-native-paper";
import { useTheme } from "./ThemeContext";

interface TextInputProp {
  label: string;
  welcomeText?: string;
  appName?: string;
  onChangeText: (Text: string) => void;
  value: string;
  password?: boolean;
  iconName?: keyof typeof FontAwesome6.glyphMap;
  keyboardType?: "default" | "numeric" | "email-address";
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: (
    e?: NativeSyntheticEvent<TextInputSubmitEditingEventData>
  ) => void;
  style?: object;
}

export default function TextInputField({
  label,
  welcomeText,
  appName,
  onChangeText,
  value,
  password,
  iconName,
  keyboardType = "default",
  style,
  returnKeyType,
  onSubmitEditing,
}: TextInputProp) {
  const [isPasswordVisisble, setIsPasswordVisible] = useState(false);
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <TextInput
        label={label}
        style={styles.textInput}
        onChangeText={onChangeText}
        value={value}
        secureTextEntry={password && !isPasswordVisisble}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        mode="outlined"
        underlineColor="transparent"
        theme={{
          roundness: 15,
          colors: {
            primary: colors.Icons_Tint,
            background: colors.BG_CARD,
            outline: colors.TEXT,
            onSurface: colors.TEXT,
            onSurfaceVariant: colors.TEXT,
          },
        }}
        left={
          iconName ? (
            <TextInput.Icon
              icon={() => (
                <FontAwesome6
                  name={iconName}
                  size={20}
                  color={colors.Icons_Tint}
                />
              )}
            />
          ) : undefined
        }
        right={
          password && value.length > 0 ? (
            <TextInput.Icon
              icon={() => (
                <FontAwesome6
                  name={isPasswordVisisble ? "eye-slash" : "eye"}
                  size={20}
                  color="#A0A0A0"
                />
              )}
              onPress={() => setIsPasswordVisible(!isPasswordVisisble)}
            />
          ) : undefined
        }
      />
      {/* Eye Icon for Password Toggle */}
      {password && value.length > 0 && (
        <TouchableOpacity
          onPress={() => setIsPasswordVisible(!isPasswordVisisble)}
          style={styles.eyeIconTouchable}
        ></TouchableOpacity>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    width: 280,
    marginTop: 20,
  },
  textInput: {
    fontSize: 16,
  },
  eyeIconTouchable: {
    marginLeft: 10,
    padding: 5,
  },
});
