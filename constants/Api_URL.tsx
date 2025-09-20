import Constants from "expo-constants";
import * as Updates from "expo-updates";

function getExtra(): any {
  // Dev: expo start / dev client
  if (Constants.expoConfig?.extra) return Constants.expoConfig.extra;
  // EAS build / production: exposed by expo-constants
  // (available on SDK 49+)
  // @ts-ignore
  if ((Constants as any).manifestExtra) return (Constants as any).manifestExtra;
  // Older paths / OTA
  if ((Updates as any)?.manifest?.extra) return (Updates as any).manifest.extra;
  return {};
}

export const API_URL: string =
  getExtra().API_URL ?? "https://maoulid-devds.onrender.com/api"; // fallback
console.log("Runtime API_URL =", API_URL);
