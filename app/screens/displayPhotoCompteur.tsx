import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../components/hooks/authContext";
import { InfoHeader } from "../../components/releves/InfoHeader";
import { PhotoCache } from "../../components/releves/PhotoCache";
import { useTheme } from "../../components/shared/ThemeContext";
import { ApiEnvelope, getPhotoCompteur } from "../../service/GET_Method";

type PhotoRow = {
  url?: string;
  image_url?: string;
  image_base64?: string;
  photo_base64?: string;
};

export default function DisplayPhotoCompteur() {
  const { colors } = useTheme();
  const { user } = useAuth();

  // route params
  const params = useLocalSearchParams();
  const nReleve = Number(params?.nReleve);
  const navImageB64Param = params?.imageBase64 as string | string[] | undefined;
  const navB64 = useMemo(
    () =>
      Array.isArray(navImageB64Param)
        ? navImageB64Param[0]
        : navImageB64Param || null,
    [navImageB64Param]
  );
  const cachedB64 = PhotoCache.get(nReleve);

  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photoSrc, setPhotoSrc] = useState<{
    uri?: string;
    base64?: string;
  } | null>(null);

  // 🔹 1) Show something immediately if we have it (cache or param)
  useEffect(() => {
    const initial = cachedB64 ?? navB64;
    if (initial) {
      setPhotoSrc({ uri: `data:image/jpeg;base64,${initial}` });
      setLoading(false);
    }
  }, [cachedB64, navB64]);

  // 🔹 2) Fetch from server in background; replace if URL/base64 is returned
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        if (!nReleve || Number.isNaN(nReleve)) {
          throw new Error("Numéro de relevé introuvable.");
        }

        // if we had nothing to show, keep spinner; otherwise this happens in background
        if (!cachedB64 && !navB64) setLoading(true);

        const res = (await getPhotoCompteur(nReleve)) as ApiEnvelope<
          PhotoRow[]
        >;
        const first = res?.donnees?.[0];
        const url = first?.url || first?.image_url;
        const b64 = first?.image_base64 || first?.photo_base64;

        if (!alive) return;

        if (url) {
          setPhotoSrc({ uri: url }); // prefer remote URL when available
        } else if (b64) {
          setPhotoSrc({ uri: `data:image/jpeg;base64,${b64}` });
        } else if (!photoSrc) {
          setError("Aucune photo trouvée.");
        }
      } catch (e: any) {
        if (!cachedB64 && !navB64) {
          setError(e?.message || "Erreur de chargement de la photo.");
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nReleve]);

  // Banner message
  const banner = useMemo(() => {
    if (loading) {
      return {
        text: "Chargement de la photo…",
        icon: <ActivityIndicator color={colors.Icons_Tint} />,
      };
    }
    if (error) {
      return {
        text: error,
        icon: (
          <MaterialIcons
            name="error-outline"
            size={24}
            color={colors.ERROR_MESSAGE}
          />
        ),
      };
    }
    if (photoSrc) {
      return {
        text: "Photo affichée",
        icon: (
          <AntDesign
            name="checkcircle"
            size={20}
            color={colors.SUCCESS_MESSAGE}
          />
        ),
      };
    }
    return {
      text: "Aucune photo pour ce relevé.",
      icon: (
        <MaterialIcons
          name="hourglass-empty"
          size={24}
          color={colors.Icons_Tint}
        />
      ),
    };
  }, [colors, error, loading, photoSrc]);

  // Render image based on source
  const renderImage = () => {
    if (photoSrc?.uri) {
      return <Image style={styles.img} source={{ uri: photoSrc.uri }} />;
    }
    if (photoSrc?.base64) {
      return (
        <Image
          style={styles.img}
          source={{ uri: `data:image/jpeg;base64,${photoSrc.base64}` }}
        />
      );
    }
    return (
      <Image
        style={[styles.img, { tintColor: colors.TEXT }]}
        source={require("../../assets/images/photo.png")}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <View>
        <InfoHeader idClient={user?.id_client ?? 0} colors={colors} />
      </View>

      <View style={[styles.content, { backgroundColor: colors.BG_CARD }]}>
        <View style={[styles.imageBox, { backgroundColor: colors.BG_CONTENT }]}>
          {renderImage()}
        </View>

        <View style={styles.textBox}>
          <Text style={[styles.text, { color: colors.TEXT }]}>
            {banner.text}
          </Text>
          {banner.icon}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  content: {
    flex: 1,
    marginTop: 10,
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 10,
    gap: 15,
  },
  textBox: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 15,
  },
  text: { fontSize: 18, fontWeight: "bold" },
  imageBox: {
    alignSelf: "center",
    height: 260,
    width: 260,
    borderRadius: 15,
    marginTop: 20,
  },
  img: { height: 260, width: 260, resizeMode: "cover", borderRadius: 12 },
});
