import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { colors, radius, spacing, typography } from "../theme";

export type SplitPerson = {
    id: string;
    name: string;
    amountValue: string;
    percentValue: string;
    amountTouched: boolean;
    percentTouched: boolean;
};

type Mode = "equal" | "amount" | "percentage";

type Props = {
    self: { amountValue: string; percentValue: string };
    onSelfChange: (field: "amountValue" | "percentValue", text: string) => void;
    others: SplitPerson[];
    onOthersChange: (people: SplitPerson[]) => void;
    mode: Mode;
};

export function SplitPersonList({ self, onSelfChange, others, onOthersChange, mode }: Props) {
    const showValue = true; // always show; equal mode is just read-only
    const isReadOnly = mode === "equal";
    const valuePrefix = mode === "percentage" ? "%" : "₹";
    const valueField = mode === "percentage" ? "percentValue" : "amountValue";

    const updateOther = (id: string, field: "name" | "amountValue" | "percentValue", text: string) => {
        onOthersChange(
            others.map((p) => {
                if (p.id !== id) return p;
                if (field === "name") return { ...p, name: text };
                if (field === "amountValue") return { ...p, amountValue: text, amountTouched: true };
                return { ...p, percentValue: text, percentTouched: true };
            })
        );
    };

    const removeOther = (id: string) => {
        onOthersChange(others.filter((p) => p.id !== id));
    };

    const addOther = () => {
        onOthersChange([
            ...others,
            { id: Date.now().toString(), name: "", amountValue: "", percentValue: "", amountTouched: false, percentTouched: false },
        ]);
    };

    return (
        <View>
            {/* Self row */}
            <View style={styles.row}>
                <View style={[styles.nameInput, styles.selfLabel]}>
                    <Text style={styles.selfText}>You</Text>
                </View>
                {showValue && (
                    <View style={styles.valueWrapper}>
                        <Text style={styles.valuePrefix}>{valuePrefix}</Text>
                        <TextInput
                            style={[styles.input, styles.valueInput, isReadOnly && styles.valueInputReadOnly]}
                            placeholder="0"
                            placeholderTextColor={colors.mutedLight}
                            keyboardType="numeric"
                            editable={!isReadOnly}
                            value={mode === "percentage" ? self.percentValue : self.amountValue}
                            onChangeText={(text) => onSelfChange(valueField as "amountValue" | "percentValue", text)}
                        />
                    </View>
                )}
                <View style={styles.removeButton} />
            </View>

            {others.map((person) => (
                <View key={person.id} style={styles.row}>
                    <TextInput
                        style={[styles.input, styles.nameInput]}
                        placeholder="Name"
                        placeholderTextColor={colors.mutedLight}
                        value={person.name}
                        onChangeText={(text) => updateOther(person.id, "name", text)}
                    />
                    {showValue && (
                        <View style={styles.valueWrapper}>
                            <Text style={styles.valuePrefix}>{valuePrefix}</Text>
                            <TextInput
                                style={[styles.input, styles.valueInput, isReadOnly && styles.valueInputReadOnly]}
                                placeholder="0"
                                placeholderTextColor={colors.mutedLight}
                                keyboardType="numeric"
                                editable={!isReadOnly}
                                value={mode === "percentage" ? person.percentValue : person.amountValue}
                                onChangeText={(text) => updateOther(person.id, valueField as "amountValue" | "percentValue", text)}
                            />
                        </View>
                    )}
                    <Pressable onPress={() => removeOther(person.id)} style={styles.removeButton}>
                        <Text style={styles.removeText}>×</Text>
                    </Pressable>
                </View>
            ))}

            <Pressable onPress={addOther} style={styles.addButton}>
                <Text style={styles.addText}>+ Add person</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: spacing.sm,
        gap: spacing.sm,
    },
    input: {
        fontSize: 15,
        color: colors.ink,
    },
    nameInput: {
        flex: 1,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.sm,
        paddingHorizontal: 12,
        paddingVertical: 10,
    },
    selfLabel: {
        justifyContent: "center",
        backgroundColor: colors.primaryLight,
        borderColor: colors.primaryLight,
    },
    selfText: {
        fontWeight: "700",
        color: colors.primary,
    },
    valueWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
        borderRadius: radius.sm,
        paddingHorizontal: 12,
        width: 90,
    },
    valuePrefix: {
        fontSize: 14,
        color: colors.muted,
        marginRight: 2,
    },
    valueInput: {
        flex: 1,
        paddingVertical: 10,
    },
    removeButton: {
        width: 28,
        height: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    removeText: {
        fontSize: 20,
        color: colors.mutedLight,
        fontWeight: "400",
        marginTop: -2,
    },
    addButton: {
        paddingVertical: 12,
        alignItems: "center",
        borderRadius: radius.sm,
        borderWidth: 1,
        borderColor: colors.hairline,
        borderStyle: "dashed",
        marginTop: spacing.xs,
    },
    valueInputReadOnly: {
        color: colors.muted,
    },
    addText: {
        color: colors.primary,
        fontWeight: "600",
        fontSize: 14,
    },
});