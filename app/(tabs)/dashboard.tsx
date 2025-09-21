import { useAuth } from "@/components/hooks/authContext";
import { InfoHeader } from "@/components/releves/InfoHeader";
import { useClient } from "@/components/shared/ClientContext";
import { useTheme } from "@/components/shared/ThemeContext";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { useClientData } from "../../components/hooks/useClientData";

const PERIODS = [
  "Janv-Févr",
  "Mars-Avr",
  "Mai-Juin",
  "Jul-Août",
  "Sept-Oct",
  "Nov-Déc",
] as const;

export default function Dashboard() {
  const { colors } = useTheme();
  const { relevesClient } = useClient();
  const { user } = useAuth();

  const { relevesQ, refetchAll, isFetchingAny } = useClientData();

  const currentYear = new Date().getFullYear();
  const lastYears = [currentYear - 2, currentYear - 1, currentYear] as const;

  // legend selection state (undefined = show all)
  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    undefined
  );

  // pull-up refresh state
  const [pullingUp, setPullingUp] = useState(false);
  const reachedBottomOnce = useRef(false);

  const handlePullUpRefresh = useCallback(async () => {
    setPullingUp(true);
    try {
      await refetchAll();
    } finally {
      setPullingUp(false);
      reachedBottomOnce.current = false;
    }
  }, [refetchAll]);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
      const threshold = 40; // px from bottom
      const isBottom =
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - threshold;

      if (
        isBottom &&
        !pullingUp &&
        !reachedBottomOnce.current &&
        !isFetchingAny
      ) {
        reachedBottomOnce.current = true;
        handlePullUpRefresh();
      }
    },
    [pullingUp, isFetchingAny, handlePullUpRefresh]
  );

  // ------- Helpers -------
  const getBasePeriod = (periode?: string) => {
    if (!periode) return "N/A";
    const noYear = periode.replace(/\s*\d+$/, "").trim();
    const parts = noYear.split("-");
    return parts
      .map((p) => {
        const clean = p.replace(".", "").trim();
        return clean.charAt(0).toUpperCase() + clean.slice(1);
      })
      .join("-");
  };

  const norm = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[\s.\-–—-]+/g, "");

  const yearColors: Record<number, string> = {
    [lastYears[0]]: "#4F46E5",
    [lastYears[1]]: "#059669",
    [lastYears[2]]: "#E11D48",
  };

  // const withAlpha = (hex: string, alpha = 0.25) => {
  //   const a = Math.round(alpha * 255)
  //     .toString(16)
  //     .padStart(2, "0");
  //   return hex.length === 7 ? `${hex}${a}` : hex;
  // };
  const withAlpha = (hex: string, alpha = 0.25) => {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255,
      g = (n >> 8) & 255,
      b = n & 255;
    return `rgba(${r},${g},${b},${alpha})`; // SAFE for react-native-svg
  };

  // const releves = relevesQ.data?.donnees ?? relevesClient ?? [];
  const rawReleves = relevesQ.data?.donnees ?? relevesClient ?? [];
  const releves = Array.isArray(rawReleves)
    ? rawReleves.filter((it) => it && it.date_releve && it.periode)
    : [];
  const byPeriodYear = useMemo(() => {
    const map = new Map<string, Record<number, number>>();
    for (const it of releves) {
      const y = new Date(it.date_releve).getFullYear();
      if (!lastYears.includes(y as any)) continue;
      const base = getBasePeriod(it.periode);
      const key = norm(base);
      const rec = map.get(key) ?? {};
      rec[y] = Number(it.consommation ?? 0);
      map.set(key, rec);
    }
    return map;
  }, [releves, lastYears.join(",")]);

  const maxLastYears = useMemo(() => {
    let max = 0;
    for (const it of releves) {
      const y = new Date(it.date_releve).getFullYear();
      if (!lastYears.includes(y as any)) continue;
      const v = Number(it.consommation ?? 0);
      if (v > max) max = v;
    }
    return max;
  }, [releves, lastYears.join(",")]);

  const makeNiceTicks = (maxValue: number, desired = 5) => {
    if (maxValue <= 0) return [0, 1, 2, 3, 4, 5];
    const rawStep = maxValue / desired;
    const pow10 = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const candidates = [1, 2, 5].map((m) => m * pow10);
    const step = candidates.find((c) => rawStep <= c) ?? 10 * pow10;
    const last = Math.ceil(maxValue / step) * step;
    const ticks: number[] = [];
    for (let v = 0; v <= last; v += step) ticks.push(v);
    return ticks;
  };

  const yTicks = useMemo(() => makeNiceTicks(maxLastYears, 5), [maxLastYears]);
  // const fmt = (n: number) =>
  //   new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n);
  const fmt = (n: number) => {
    const s = Math.round(Number(n) || 0).toString();
    // insert thin spaces every 3 digits: 12345 -> 12 345
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  const barGroups = useMemo(() => {
    return PERIODS.map((label) => {
      const key = norm(label);
      const rec = byPeriodYear.get(key) ?? {};
      const bars = lastYears.map((yr) => {
        const value = rec[yr] ?? 0;
        const baseColor = yearColors[yr];
        const frontColor =
          selectedYear === undefined || selectedYear === yr
            ? baseColor
            : withAlpha(baseColor, 0.25);
        // const frontColor = baseColor;
        return {
          value,
          frontColor,
          onPress: () =>
            setSelectedYear((prev) => (prev === yr ? undefined : yr)),
        };
      });
      return { label, bars };
    });
  }, [byPeriodYear, selectedYear, lastYears.join(",")]);

  const flatData = useMemo(
    () =>
      barGroups.flatMap(({ label, bars }) =>
        bars.map((bar, idx) => ({
          ...bar,
          label: idx === 0 ? label : "",
          spacing: idx === 0 ? 20 : 0,
        }))
      ),
    [barGroups]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.BG_CONTENT }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* === HEADER LOADER (visible during pull-up refresh) === */}
        {(pullingUp || isFetchingAny) && (
          <View
            style={[
              styles.headerLoader,
              { backgroundColor: colors.BG_CARD, borderColor: colors.TEXT },
            ]}
          >
            <ActivityIndicator size="small" color={colors.TEXT} />
            <Text style={[styles.headerLoaderText, { color: colors.TEXT }]}>
              Actualisation…
            </Text>
          </View>
        )}
        <InfoHeader idClient={user?.id_client ?? 0} colors={colors} />
        <Text style={[styles.title, { color: colors.TEXT }]}>
          Vos consommations des trois dernières années
        </Text>
        {/* Legend */}
        <View style={styles.legendRow}>
          {lastYears.map((yr) => {
            const active = selectedYear === undefined || selectedYear === yr;
            return (
              <Pressable
                key={yr}
                onPress={() =>
                  setSelectedYear((prev) => (prev === yr ? undefined : yr))
                }
                style={[
                  styles.legendPill,
                  {
                    borderColor: yearColors[yr],
                    backgroundColor: active
                      ? withAlpha(yearColors[yr], 0.15)
                      : "transparent",
                  },
                ]}
              >
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: yearColors[yr] },
                  ]}
                />
                <Text
                  style={[
                    styles.legendText,
                    {
                      color: active
                        ? colors.TEXT
                        : withAlpha(colors.TEXT, 0.45),
                    },
                  ]}
                >
                  {yr}
                </Text>
              </Pressable>
            );
          })}

          {selectedYear !== undefined && (
            <Pressable
              onPress={() => setSelectedYear(undefined)}
              style={[styles.legendPill, { borderColor: colors.TEXT }]}
            >
              <Text style={[styles.legendText, { color: colors.TEXT }]}>
                Tout
              </Text>
            </Pressable>
          )}
        </View>
        {/* Grouped BarChart */}
        <View style={[styles.card]}>
          <BarChart
            data={flatData}
            height={340}
            width={380}
            barWidth={12}
            barBorderRadius={6}
            initialSpacing={6}
            isAnimated
            maxValue={yTicks[yTicks.length - 1]}
            noOfSections={Math.max(1, yTicks.length - 1)}
            yAxisLabelTexts={yTicks.map(fmt)}
            yAxisLabelWidth={28}
            yAxisTextStyle={{
              fontSize: 11,
              textAlign: "right",
              color: colors.Icons_Tint,
            }}
            xAxisLabelTextStyle={{
              fontSize: 11,
              color: colors.Icons_Tint,
              textAlign: "center",
            }}
            xAxisLabelTexts={[...PERIODS]}
            rotateLabel
            labelsExtraHeight={40}
            xAxisThickness={1}
            yAxisThickness={1}
            xAxisColor={colors.TEXT}
            yAxisColor={colors.TEXT}
            dashWidth={0}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, gap: 12 },
  title: { marginTop: 8, fontSize: 14, fontWeight: "800", textAlign: "center" },
  card: { height: "auto", borderRadius: 15, padding: 8 },
  legendRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginVertical: 6,
    flexWrap: "wrap",
  },
  legendPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, fontWeight: "600" },

  // NEW: header loader styles
  headerLoader: {
    height: 36,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "stretch",
    justifyContent: "center",
  },
  headerLoaderText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
