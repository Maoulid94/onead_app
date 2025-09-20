import { API_URL } from "@/constants/Api_URL";

export type ApiEnvelope<T> = {
  donnees?: T;
  message?: string;
  ok?: boolean;
};

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>
) {
  const base = path.startsWith("http") ? path : `${API_URL}${path}`;
  if (!params) return base;
  const url = new URL(base);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }
  return url.toString();
}

async function httpGet<T>(
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>
): Promise<T> {
  const url = buildUrl(path, params);
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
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

// ---------- GET endpoints ----------
export async function getClientInfo(idClient: number) {
  return httpGet<ApiEnvelope<any>>(`/Client/InfoClient`, { IdClient: idClient });
}

export async function getFacturesClient(idContrat: number) {
  return httpGet<ApiEnvelope<any[]>>(`/Client/FacturesClient`, {
    IdContrat: idContrat,
  });
}

export async function getRelevesClient(idContrat: number) {
  return httpGet<ApiEnvelope<any[]>>(`/Client/ListeReleve`, {
    IdContrat: idContrat,
  });
}

export async function getPhotoCompteur(NumReleve: number) {
  return httpGet<ApiEnvelope<any[]>>(`/Client/PhotoCompteur`, { NumReleve });
}

export async function getEstimation(IndexCompteur: number) {
  return httpGet<ApiEnvelope<any[]>>(`/Client/Estimation`, { IndexCompteur });
}
