import React from "react";
import { ScrollView, Text } from "react-native";

export class DebugBoundary extends React.Component<
  { children: React.ReactNode },
  { err?: any }
> {
  constructor(p: any) {
    super(p);
    this.state = {};
  }
  static getDerivedStateFromError(error: any) {
    return { err: error };
  }
  componentDidCatch(error: any, info: any) {
    console.log("RN Error:", error, info);
  }
  render() {
    if (this.state.err) {
      return (
        <ScrollView style={{ padding: 16 }}>
          <Text style={{ fontWeight: "bold", marginBottom: 8 }}>
            Render error
          </Text>
          <Text selectable>{String(this.state.err)}</Text>
        </ScrollView>
      );
    }
    return this.props.children as any;
  }
}
