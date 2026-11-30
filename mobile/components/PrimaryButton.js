// mobile/components/PrimaryButton.js
// Tombol utama yang mendukung indikator loading (busy state) dan area sentuh luas.

import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../theme";

// [Komponen Tombol Utama Mobile]
// Menampilkan teks atau spinner saat proses API sedang berjalan agar mencegah klik ganda.
export default function PrimaryButton({
  title,
  onPress,
  isBusy = false,
  disabled = false,
  variant = "primary",
  style
}) {
  const isDisabled = disabled || isBusy;
  const isSecondary = variant === "secondary";

  return (
    <Pressable
      hitSlop={theme.hitSlop}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isSecondary ? styles.buttonSecondary : styles.buttonPrimary,
        isDisabled && styles.buttonDisabled,
        pressed && !isDisabled && styles.buttonPressed,
        style
      ]}
    >
      {isBusy ? (
        <ActivityIndicator color={isSecondary ? theme.colors.primary : "#ffffff"} />
      ) : (
        <Text
          style={[
            styles.text,
            isSecondary ? styles.textSecondary : styles.textPrimary
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: theme.touchTarget, // 48pt accessibility touch target (Slide 6)
    borderRadius: theme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm
  },
  buttonPrimary: {
    backgroundColor: theme.colors.primary
  },
  buttonSecondary: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe"
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonPressed: {
    opacity: 0.85
  },
  text: {
    fontSize: 16,
    fontWeight: "600"
  },
  textPrimary: {
    color: "#ffffff"
  },
  textSecondary: {
    color: theme.colors.primary
  }
});
