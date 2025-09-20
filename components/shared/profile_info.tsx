import { TextInput } from "react-native-paper";
import { useTheme } from "./ThemeContext";

type Profile_Info_Field = {
  Label: string;
  Value: string;
};

export default function Profile_Info_Field({
  Label,
  Value,
}: Profile_Info_Field) {
  const { colors } = useTheme();
  return (
    <TextInput
      label={Label}
      value={Value}
      mode="outlined"
      editable={false}
      theme={{
        roundness: 15,
        colors: {
          onSurface: colors.TEXT,
          text: colors.TEXT,
          background: colors.BG_CARD,
          outline: colors.Icons_Tint,
          onSurfaceVariant: colors.Icons_Tint,
        },
      }}
    />
  );
}
