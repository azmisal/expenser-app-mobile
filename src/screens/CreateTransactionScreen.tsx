import { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Switch,
    ScrollView,
    Pressable,
    Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE_URL } from "../config/api";
import { colors, radius, spacing, typography, shadow } from "../theme";
import { SegmentedControl } from "../components/SegmentedControl";
import { SplitPersonList, SplitPerson } from "../components/SplitPersonList";

const CATEGORIES = ["food", "transport", "shopping", "bills", "travel", "entertainment", "health", "other"];
const SPLIT_MODES = ["Equal", "Amount", "Percentage"] as const;
type SplitMode = typeof SPLIT_MODES[number];

function makePerson(): SplitPerson {
    return {
        id: Date.now().toString() + Math.random(),
        name: "",
        amountValue: "",
        percentValue: "",
        amountTouched: false,
        percentTouched: false,
    };
}

export function CreateTransactionScreen() {
    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [isSplit, setIsSplit] = useState(false);
    const [splitMode, setSplitMode] = useState<SplitMode>("Equal");

    const [others, setOthers] = useState<SplitPerson[]>([]);
    const [selfAmount, setSelfAmount] = useState("");
    const [selfPercent, setSelfPercent] = useState("");
    const [selfAmountTouched, setSelfAmountTouched] = useState(false);
    const [selfPercentTouched, setSelfPercentTouched] = useState(false);

    const queryClient = useQueryClient();

    // Recompute equal shares whenever people count or total amount changes,
    // but only overwrite values the user hasn't manually edited.
    useEffect(() => {
        const totalPeople = others.length + 1;
        const parsedAmount = parseFloat(amount) || 0;
        if (totalPeople === 0) return;

        const equalAmount = (parsedAmount / totalPeople).toFixed(2);
        const equalPercent = (100 / totalPeople).toFixed(2);

        if (!selfAmountTouched) setSelfAmount(equalAmount);
        if (!selfPercentTouched) setSelfPercent(equalPercent);

        setOthers((prev) =>
            prev.map((p) => ({
                ...p,
                amountValue: p.amountTouched ? p.amountValue : equalAmount,
                percentValue: p.percentTouched ? p.percentValue : equalPercent,
            }))
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [others.length, amount]);

    const handleSelfChange = (field: "amountValue" | "percentValue", text: string) => {
        if (field === "amountValue") {
            setSelfAmount(text);
            setSelfAmountTouched(true);
        } else {
            setSelfPercent(text);
            setSelfPercentTouched(true);
        }
    };

    const handleOthersChange = (updated: SplitPerson[]) => {
        // if a person was added (not just edited), reset touched flags so recompute applies to them
        setOthers(updated);
    };

    const addPerson = () => setOthers((prev) => [...prev, makePerson()]);

    const mutation = useMutation({
        mutationFn: async (payload: any) => {
            const res = await fetch(`${API_BASE_URL}/transactions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || "Failed to create transaction");
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["transactions"] });
            setDescription("");
            setAmount("");
            setCategory(CATEGORIES[0]);
            setIsSplit(false);
            setOthers([]);
            setSelfAmount("");
            setSelfPercent("");
            setSelfAmountTouched(false);
            setSelfPercentTouched(false);
            Alert.alert("Saved", "Transaction added.");
        },
        onError: (err: any) => {
            Alert.alert("Error", err.message);
        },
    });

    const amountTotal = others.reduce((sum, p) => sum + (parseFloat(p.amountValue) || 0), 0) + (parseFloat(selfAmount) || 0);
    const percentTotal = others.reduce((sum, p) => sum + (parseFloat(p.percentValue) || 0), 0) + (parseFloat(selfPercent) || 0);

    const handleSubmit = () => {
        if (!description.trim()) {
            Alert.alert("Missing info", "Enter a description.");
            return;
        }

        const parsedAmount = parseFloat(amount);

        if (!isSplit) {
            if (isNaN(parsedAmount) || parsedAmount <= 0) {
                Alert.alert("Missing info", "Enter a valid amount.");
                return;
            }
            mutation.mutate({
                type: "spent",
                amount: parsedAmount,
                isSplit: false,
                splitType: "none",
                people: [],
                category,
                description: description.trim(),
            });
            return;
        }

        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            Alert.alert("Missing info", "Enter a valid total amount.");
            return;
        }

        const names = others.map((p) => p.name.trim());
        if (names.some((n) => !n)) {
            Alert.alert("Missing info", "Every person needs a name.");
            return;
        }
        if (others.length === 0) {
            Alert.alert("Missing info", "Add at least one other person.");
            return;
        }

        if (splitMode === "Equal") {
            mutation.mutate({
                type: "spent",
                amount: parsedAmount,
                isSplit: true,
                splitType: "equal",
                people: ["self", ...names],
                category,
                description: description.trim(),
            });
            return;
        }

        if (splitMode === "Amount") {
            if (Math.abs(amountTotal - parsedAmount) > 0.01) {
                Alert.alert("Doesn't add up", `Amounts total ₹${amountTotal.toFixed(0)}, but the transaction amount is ₹${parsedAmount}.`);
                return;
            }
            mutation.mutate({
                type: "spent",
                isSplit: true,
                splitType: "custom",
                splits: [
                    { name: "self", value: parseFloat(selfAmount) || 0, valueType: "amount" },
                    ...others.map((p) => ({ name: p.name.trim(), value: parseFloat(p.amountValue) || 0, valueType: "amount" })),
                ],
                category,
                description: description.trim(),
            });
            return;
        }

        if (splitMode === "Percentage") {
            if (Math.abs(percentTotal - 100) > 0.01) {
                Alert.alert("Doesn't add up", `Percentages total ${percentTotal.toFixed(0)}%, must be 100%.`);
                return;
            }
            mutation.mutate({
                type: "spent",
                amount: parsedAmount,
                isSplit: true,
                splitType: "custom",
                splits: [
                    { name: "self", value: parseFloat(selfPercent) || 0, valueType: "percentage" },
                    ...others.map((p) => ({ name: p.name.trim(), value: parseFloat(p.percentValue) || 0, valueType: "percentage" })),
                ],
                category,
                description: description.trim(),
            });
            return;
        }
    };

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <Text style={typography.header}>Add Transaction</Text>

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="e.g. Tea"
                placeholderTextColor={colors.mutedLight}
            />

            <Text style={styles.label}>Amount</Text>
            <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="0"
                placeholderTextColor={colors.mutedLight}
                keyboardType="numeric"
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.pickerWrapper}>
                <Picker selectedValue={category} onValueChange={setCategory}>
                    {CATEGORIES.map((c) => (
                        <Picker.Item key={c} label={c} value={c} />
                    ))}
                </Picker>
            </View>

            <View style={styles.switchRow}>
                <Text style={styles.label}>Split this expense</Text>
                <Switch
                    value={isSplit}
                    onValueChange={setIsSplit}
                    trackColor={{ true: colors.primary, false: colors.hairline }}
                />
            </View>

            {isSplit && (
                <View style={styles.splitCard}>
                    <SegmentedControl
                        options={[...SPLIT_MODES]}
                        selected={splitMode}
                        onSelect={(v) => setSplitMode(v as SplitMode)}
                    />

                    <View style={{ marginTop: spacing.md }}>
                        <SplitPersonList
                            self={{ amountValue: selfAmount, percentValue: selfPercent }}
                            onSelfChange={handleSelfChange}
                            others={others}
                            onOthersChange={handleOthersChange}
                            mode={splitMode.toLowerCase() as "equal" | "amount" | "percentage"}
                        />
                    </View>

                    {splitMode === "Amount" && (
                        <Text style={styles.total}>Total: ₹{amountTotal.toFixed(0)} of ₹{amount || 0}</Text>
                    )}
                    {splitMode === "Percentage" && (
                        <Text style={styles.total}>{percentTotal.toFixed(0)}% of 100%</Text>
                    )}
                </View>
            )}

            <Pressable
                style={[styles.button, mutation.isPending && styles.buttonDisabled]}
                onPress={handleSubmit}
                disabled={mutation.isPending}
            >
                <Text style={styles.buttonText}>
                    {mutation.isPending ? "Saving..." : "Save Transaction"}
                </Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md, paddingBottom: spacing.xxl },
    label: { ...typography.label, marginBottom: spacing.xs, marginTop: spacing.md },
    input: {
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.sm,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: colors.ink,
        backgroundColor: colors.card,
    },
    pickerWrapper: {
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.sm,
        backgroundColor: colors.card,
    },
    switchRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: spacing.lg,
    },
    splitCard: {
        backgroundColor: colors.card,
        borderRadius: radius.md,
        padding: spacing.md,
        marginTop: spacing.md,
        ...shadow.soft,
    },
    total: {
        ...typography.caption,
        textAlign: "right",
        marginTop: spacing.sm,
    },
    button: {
        backgroundColor: colors.primary,
        borderRadius: radius.md,
        paddingVertical: 15,
        alignItems: "center",
        marginTop: spacing.xl,
        ...shadow.medium,
    },
    buttonDisabled: { opacity: 0.6 },
    buttonText: { color: colors.card, fontSize: 16, fontWeight: "700" },
});