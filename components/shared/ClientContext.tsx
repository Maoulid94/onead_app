import React, { createContext, useContext, useState } from "react";

interface ClientContextType {
  idClient: number | null;
  setIdClient: (id: number) => void;
  infoClient: any;
  setInfoClient: (info: any) => void;
  facturesClient: any[];
  setFacturesClient: (factures: any[]) => void;
  relevesClient: any[];
  setRelevesClient: (releves: any[]) => void;
  photoProfile: any[];
  setPhotoProfile: (photo: any[]) => void;
}

const ClientContext = createContext<ClientContextType>({} as ClientContextType);

export const ClientProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [idClient, setIdClient] = useState<number | null>(null);
  const [infoClient, setInfoClient] = useState<any>(null);
  const [facturesClient, setFacturesClient] = useState<any[]>([]);
  const [relevesClient, setRelevesClient] = useState<any[]>([]);
  const [photoProfile, setPhotoProfile] = useState<any[]>([]);

  return (
    <ClientContext.Provider
      value={{
        idClient,
        setIdClient,
        infoClient,
        setInfoClient,
        facturesClient,
        setFacturesClient,
        relevesClient,
        setRelevesClient,
        photoProfile,
        setPhotoProfile,
      }}
    >
      {children}
    </ClientContext.Provider>
  );
};

export const useClient = () => useContext(ClientContext);
