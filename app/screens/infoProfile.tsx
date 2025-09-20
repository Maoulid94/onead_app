import EditProfile from "@/components/shared/editProfile";
import Profile_Info_Field from "@/components/shared/profile_info";
import { useTheme } from "@/components/shared/ThemeContext";
import { getProfileSource } from "@/utils/getProfileSource";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { useClientData } from "../../components/hooks/useClientData";

export default function InfoProfile() {
  const { colors } = useTheme();
  const { infoQ } = useClientData();

  if (infoQ.isLoading) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.BG_CONTENT,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={colors.Icons_Tint} />
        <Text style={{ color: colors.TEXT, marginTop: 8 }}>
          Chargement des informations…
        </Text>
      </View>
    );
  }

  if (infoQ.isError) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.BG_CONTENT,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Text style={{ color: colors.TEXT }}>
          Impossible de récupérer les informations client.
        </Text>
      </View>
    );
  }

  const client = infoQ.data?.donnees?.[0];
  const profileSource = getProfileSource(client?.photo_client);

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <View
        style={[styles.img_content, { backgroundColor: colors.BG_CONTENT }]}
      >
        <View style={styles.imageWrapper}>
          <Image
            source={profileSource}
            style={[styles.image, { borderColor: colors.Icons_Tint }]}
          />
          <EditProfile />
        </View>
      </View>

      <View
        style={[styles.box_content, { backgroundColor: colors.BG_CONTENT }]}
      >
        <Profile_Info_Field Label="Name" Value={client?.nom ?? "-"} />
        <Profile_Info_Field
          Label="Number of Client"
          Value={client?.id_client?.toString?.() ?? "-"}
        />
        <Profile_Info_Field
          Label="Number of Contract"
          Value={client?.id_contrat?.toString?.() ?? "-"}
        />
        <Profile_Info_Field
          Label="Number of Compteur"
          Value={client?.compteur ?? "-"}
        />
        <Profile_Info_Field
          Label="Email Address"
          Value={client?.email ?? "-"}
        />
        <Profile_Info_Field
          Label="Phone Number"
          Value={client?.portable?.toString() ?? "-"}
        />
        <Profile_Info_Field Label="Address" Value={client?.adresse ?? "-"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  img_content: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    margin: 10,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 0.4,
    resizeMode: "cover",
  },
  imageWrapper: { position: "relative" },
  box_content: { margin: 10, gap: 10 },
  text: { fontSize: 18, fontWeight: "bold" },
});
