export const safeValue = (v: unknown, placeholder = "-") => {
  const bad =
    v === null ||
    v === undefined ||
    (typeof v === "object" && !Array.isArray(v));
  return bad ? placeholder : String(v);
};

export const formatDate = (d?: string | null) => {
  if (!d || typeof d !== "string") return "-";
  const s = d.slice(0, 10); // YYYY-MM-DD
  return s.includes("-") ? s.split("-").reverse().join("/") : s;
};
