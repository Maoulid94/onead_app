import { API_URL } from "@/constants/Api_URL";

export type ApiEnvelope<T> = {
  donnees?: T;
  message?: string;
  ok?: boolean;
};

async function httpPost<T>(path: string, payload?: unknown): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ data: [payload ?? {}] }),
  });

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = {};
  }

  if (!res.ok) {
    const msg = (json?.message as string) || "Unexpected error";
    throw new Error(msg);
  }
  return json as T;
}

// ---------- POST endpoints ----------
export async function loginCompte(payload: {
  Login: number;
  MotPasse: string;
}) {
  return httpPost(`${API_URL}/Compte/LoginCompte`, payload);
}

export async function creerCompte(payload: {
  IdClient: number;
  NumPortable: number;
  Email: string;
  CodeCompteur: string;
}) {
  const resp = await httpPost<ApiEnvelope<{ sp_cree_compte: string }[]>>(
    `${API_URL}/Compte/CreerCompte`,
    payload
  );
  // extraire la chaîne JSON interne
  const raw = resp?.donnees?.[0]?.sp_cree_compte ?? "";
  let inner: { Data?: string; "Message:"?: string; Resultat?: number } = {};
  try {
    inner = raw ? JSON.parse(raw) : {};
  } catch {
    inner = {};
  }
  return {
    success: inner?.Resultat === 1,
    message: inner?.["Message:"] || resp?.message || "Erreur inconnue",
    password: inner?.Data || "",
    // raw: inner, // optionnel, utile pour debug
  };
}

export async function modifMotPasse(payload: {
  IdClient: number;
  MotPasseAct: string;
  MotPasseNv: string;
}) {
  return httpPost(`${API_URL}/Compte/ModifPotPasse`, payload);
}

export async function indexCompteur(payload: {
  NumReleve: number;
  IndexCompteur: number;
  Latitude: number;
  Longitude: number;
  PhotoCompteur: string;
}) {
  return httpPost(`${API_URL}/Client/IndexCompteur`, payload);
}

export async function photoProfile(payload: {
  IdClient: number;
  PhotoClient: string;
}) {
  return httpPost(`${API_URL}/Compte/PhotoProfile`, payload);
}

export async function motPasseOublie(payload: {
  IdClient: number;
  email: string;
  compteur: string;
}) {
  return httpPost(`${API_URL}/Compte/MotPasseOublie`, payload);
}
