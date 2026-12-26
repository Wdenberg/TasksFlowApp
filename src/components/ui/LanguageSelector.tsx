import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";
import { setLocale, t, useLocale } from "@/i18n";

const languages = [
  ["pt-BR", "Português"],
  ["en-US", "English"],
] as const;

export function LanguageSelector() {
  const locale = useLocale();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t("Language")}</Text>
      <View style={styles.options} accessibilityRole="radiogroup">
        {languages.map(([value, name]) => {
          const selected = value === locale;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setLocale(value)}
              style={[styles.option, selected && styles.selected]}
            >
              <Text style={[styles.text, selected && styles.active]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 16, gap: 8 },
  label: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" },
  options: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  option: { flex: 1, minHeight: 44, justifyContent: "center", borderRadius: 12 },
  selected: { backgroundColor: colors.primary },
  text: { textAlign: "center", color: colors.text, fontWeight: "600" },
  active: { color: colors.white },
});
