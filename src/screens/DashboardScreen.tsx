import { View, Text, StyleSheet } from "react-native";

export function DashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Dashboard coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FAF7F2" },
  text: { fontSize: 16, color: "#8A8478" },
});