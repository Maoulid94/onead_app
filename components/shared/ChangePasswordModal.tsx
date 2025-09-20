import { useTheme } from "@/components/shared/ThemeContext";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { modifMotPasse } from "../../service/POST_Method";
import TextInputField from "./TextInputField";

export type ChangePasswordModalProps = {
  visible: boolean;
  idClient?: number; // required to submit
  onClose: () => void; // close modal
  onSuccess?: () => void; // optional callback after success
};

export default function ChangePasswordModal({
  visible,
  idClient,
  onClose,
  onSuccess,
}: ChangePasswordModalProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setOldPw("");
    setNewPw("");
    setConfirmPw("");
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const handleClose = () => {
    if (!busy) {
      reset();
      onClose();
    }
  };

  const onSubmit = async () => {
    if (!idClient) {
      Alert.alert("Erreur", "Identifiant client introuvable.");
      return;
    }
    if (!oldPw || !newPw || !confirmPw) {
      Alert.alert("Champs requis", "Merci de remplir tous les champs.");
      return;
    }
    if (newPw !== confirmPw) {
      Alert.alert(
        "Erreur",
        "La confirmation ne correspond pas au nouveau mot de passe."
      );
      return;
    }
    setBusy(true);
    try {
      await modifMotPasse({
        IdClient: Number(idClient),
        MotPasseAct: oldPw.trim(),
        MotPasseNv: newPw.trim(),
      });

      Alert.alert("Succès", "Votre mot de passe a été mis à jour.");
      router.replace("/");
      reset();
      onSuccess?.();
      onClose();
    } catch (e: any) {
      Alert.alert(
        "Échec",
        e?.message || "Impossible de modifier le mot de passe."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <Pressable
          style={[
            styles.backdrop,
            { backgroundColor: colors.BG_CONTENT, opacity: 0.5 },
          ]}
          onPress={handleClose}
        />
        <View style={[styles.card, { backgroundColor: colors.BG_CARD }]}>
          <Text style={[styles.title, { color: colors.TEXT }]}>
            Modifier le mot de passe
          </Text>

          {/* Mot de passe actuel */}
          <TextInputField
            label="Mot de passe actuel"
            onChangeText={setOldPw}
            value={oldPw}
            password
            iconName="lock"
          />

          {/* Nouveau mot de passe */}
          <TextInputField
            label="Nouveau mot de passe"
            onChangeText={setNewPw}
            value={newPw}
            password
            iconName="lock"
          />

          {/* Confirmation */}
          <TextInputField
            label="Confirmer le mot de passe"
            onChangeText={setConfirmPw}
            value={confirmPw}
            password
            iconName="lock"
          />

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              disabled={busy}
              onPress={handleClose}
              style={[styles.btn, { backgroundColor: colors.Btn_Bg }]}
            >
              <Text style={[styles.btnText, { color: colors.TEXT }]}>
                Annuler
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={busy}
              onPress={onSubmit}
              style={[styles.btn, { backgroundColor: colors.Btn_Bg }]}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.btnText, { color: colors.TEXT }]}>
                  Enregistrer
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  card: {
    height: 400,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 15,
    margin: 10,
    elevation: 6,
  },
  title: { fontSize: 18, fontWeight: "600" },
  actions: {
    flexDirection: "row",
    gap: 20,
    marginTop: 20,
  },
  btn: { width: 130, padding: 10, borderRadius: 15 },
  btnText: { fontSize: 15, fontWeight: "bold", textAlign: "center" },
});
