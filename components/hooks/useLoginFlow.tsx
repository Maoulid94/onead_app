import { useClient } from "@/components/shared/ClientContext";
import {
  getClientInfo,
  getFacturesClient,
  getPhotoCompteur,
  getRelevesClient,
} from "@/service/GET_Method";
import { loginCompte } from "@/service/POST_Method";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

export function useLoginFlow() {
  const [isLoading, setIsLoading] = useState(false);
  const {
    setIdClient,
    setInfoClient,
    setFacturesClient,
    setRelevesClient,
    setPhotoProfile,
  } = useClient();

  const run = useCallback(
    async (loginStr: string, motPasse: string) => {
      if (!loginStr || !motPasse) {
        Alert.alert("Error", "Client Number and Password are required");
        return false;
      }

      try {
        setIsLoading(true);

        const idClient = Number(loginStr);

        // 1) Auth
        await loginCompte({ Login: idClient, MotPasse: motPasse });
        setIdClient(idClient);

        // 2) Client info
        const infoRes = await getClientInfo(idClient);
        const clientInfo = infoRes?.donnees?.[0];
        if (!clientInfo) {
          Alert.alert("Error", "Client information not found");
          return false;
        }
        setInfoClient(clientInfo);

        // 3) Dependent calls (need id_contrat)
        const idContrat = clientInfo.id_contrat;

        const [factRes, relRes, photoRes] = await Promise.all([
          getFacturesClient(idContrat),
          getRelevesClient(idContrat),
          getPhotoCompteur(idContrat),
        ]);

        setFacturesClient(factRes?.donnees || []);
        setRelevesClient(relRes?.donnees || []);
        setPhotoProfile(photoRes?.donnees || []);

        return true;
      } catch (e: any) {
        console.error("Login error:", e);
        Alert.alert(
          "Login Failed",
          e?.message || "An unexpected error occurred."
        );
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [
      setFacturesClient,
      setIdClient,
      setInfoClient,
      setPhotoProfile,
      setRelevesClient,
    ]
  );

  return { isLoading, run };
}
