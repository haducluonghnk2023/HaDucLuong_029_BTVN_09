import CompileEx from "@/components/ex/CompileEx";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function index() {
  return (
    <View style={{ flex: 1 }}>
      <CompileEx />
    </View>
  );
}
