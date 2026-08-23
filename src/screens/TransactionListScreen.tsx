import { View, Text, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { useTransactions } from "../hooks/useTransaction";

export function TransactionListScreen() {
  const { data, isLoading, error } = useTransactions();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2B4C3F" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Couldn't load transactions.</Text>
        <Text style={styles.errorSubtext}>Check that the server is running.</Text>
      </View>
    );
  }

  const transactions = data?.data ?? [];

  if (transactions.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>No transactions yet</Text>
        <Text style={styles.emptySubtext}>Say "Hey Expenser" to log your first one.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.header}>Expenser</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.description}>{item.description}</Text>
              <Text style={styles.category}>{item.category.toUpperCase()}</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={styles.amount}>₹{item.amount}</Text>
              {item.isSplit && (
                <Text style={styles.mySpent}>your share ₹{item.mySpent}</Text>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF7F2" },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAF7F2",
    paddingHorizontal: 32,
  },
  header: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1C1B19",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
    letterSpacing: -0.5,
  },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E2D6",
  },
  rowLeft: { flex: 1, paddingRight: 12 },
  rowRight: { alignItems: "flex-end" },
  description: { fontSize: 16, fontWeight: "600", color: "#1C1B19" },
  category: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8A8478",
    marginTop: 4,
    letterSpacing: 0.5,
  },
  amount: { fontSize: 17, fontWeight: "700", color: "#2B4C3F" },
  mySpent: { fontSize: 12, color: "#B5652C", marginTop: 4, fontWeight: "500" },
  errorText: { fontSize: 16, fontWeight: "600", color: "#1C1B19" },
  errorSubtext: { fontSize: 13, color: "#8A8478", marginTop: 4 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#1C1B19" },
  emptySubtext: { fontSize: 14, color: "#8A8478", marginTop: 6, textAlign: "center" },
});