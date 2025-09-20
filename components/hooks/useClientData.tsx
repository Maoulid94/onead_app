import {
  getClientInfo,
  getFacturesClient,
  getRelevesClient,
} from "@/service/GET_Method";
import { useQuery } from "@tanstack/react-query";
import { useClient } from "../shared/ClientContext";

// useClientData.ts
export const useClientData = () => {
  const { idClient, infoClient: initialInfoClient } = useClient();

  const infoQ = useQuery({
    queryKey: ["infoClient", idClient],
    queryFn: () => getClientInfo(idClient ?? 0),
    enabled: typeof idClient === "number" && !isNaN(idClient as number),
  });

  const idContrat =
    initialInfoClient?.donnees?.[0]?.id_contrat ??
    infoQ.data?.donnees?.[0]?.id_contrat;

  const relevesQ = useQuery({
    queryKey: ["releves", idContrat],
    queryFn: () => getRelevesClient(idContrat),
    enabled: !!idContrat,
  });

  const facturesQ = useQuery({
    queryKey: ["factures", idContrat],
    queryFn: () => getFacturesClient(idContrat),
    enabled: !!idContrat,
  });

  const refetchAll = async () => {
    await Promise.all([
      infoQ.refetch(),
      relevesQ.refetch(),
      facturesQ.refetch(),
    ]);
  };

  const isFetchingAny =
    infoQ.isFetching || relevesQ.isFetching || facturesQ.isFetching;
  const hasError = infoQ.isError || relevesQ.isError || facturesQ.isError;

  return {
    idContrat,
    infoQ,
    relevesQ,
    facturesQ,
    refetchAll,
    isFetchingAny,
    hasError,
  };
};
