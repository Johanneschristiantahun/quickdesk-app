// mobile/app/login.js
// Layar login mobile dengan autentikasi REST API, fallback mockData, dan tombol akun demo tim.

import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Server,
  Sun,
  Moon,
  User as UserIcon,
  Lock,
  ArrowRight,
  AlertCircle,
  Users
} from "lucide-react-native";
import { apiRequest } from "../lib/api";
import { saveToken, saveUser } from "../lib/session";
import { normalizeUser } from "../lib/normalize";
import { MOCK_USERS } from "../data/mockData";
import { lightTheme, darkTheme, fonts } from "../theme";

const DEMO_ACCOUNTS = [
  { label: "Johannes (User)", username: "johannes", role: "user", pass: "user123" },
  { label: "Aldrich (User)", username: "aldrich", role: "user", pass: "user123" },
  { label: "Ivan (User)", username: "ivan", role: "user", pass: "user123" },
  { label: "Darren (User)", username: "darren", role: "user", pass: "user123" },
  { label: "Admin IT Support", username: "admin", role: "admin", pass: "admin123" }
];

// [Layar Autentikasi Login Mobile]
// Memvalidasi username dan kata sandi ke server lalu menyimpan token JWT ke Expo SecureStore.
export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  // [Handler Proses Login Mobile]
  // Memanggil POST /api/auth/login lalu menyimpan token ke SecureStore; menggunakan fallback mock hanya jika jaringan terputus.
  const handleLogin = async (userParam, passParam) => {
    const finalUser = (userParam !== undefined ? userParam : username).trim().toLowerCase();
    const finalPass = passParam !== undefined ? passParam : password;

    if (!finalUser) {
      setLoginError("Username Pengguna wajib diisi.");
      return;
    }
    setLoginError("");
    setIsSubmitting(true);

    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: finalUser, password: finalPass })
      });

      if (data && data.token) {
        await saveToken(data.token);
        await saveUser(normalizeUser(data.user));
      }
      router.replace("/");
    } catch (err) {
      // Server terjangkau tapi menolak (password salah, dll) -> tampilkan error asli
      if (!err?.isNetworkError) {
        setLoginError(err?.message || "Login gagal.");
        return;
      }
      // Fallback data demo hanya jika server backend tidak terjangkau jaringan
      const matched = MOCK_USERS.find(
        (u) => u.username.toLowerCase() === finalUser
      );
      const userObj = matched || {
        username: finalUser,
        name: finalUser.charAt(0).toUpperCase() + finalUser.slice(1) + " (Demo)",
        role: finalUser === "admin" ? "admin" : "user",
        department: "Fakultas Ilmu Komputer (FASILKOM)"
      };
      await saveToken("mock-demo-jwt-token");
      await saveUser(userObj);
      router.replace("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = (demoUser, demoPass) => {
    setUsername(demoUser);
    setPassword(demoPass);
    handleLogin(demoUser, demoPass);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top + 20, 36),
            paddingBottom: Math.max(insets.bottom + 20, 36)
          }
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Main Auth Card (auth-card) */}
        <View
          style={[
            styles.authCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          {/* Top Bar Theme Toggle (auth-card-top-bar) */}
          <View style={styles.topBar}>
            <Pressable
              hitSlop={8}
              onPress={toggleTheme}
              style={[
                styles.themeBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: isDarkMode ? "#0f172a" : "#f8fafc"
                }
              ]}
              accessibilityLabel="Ganti Tema"
            >
              {isDarkMode ? (
                <Sun size={15} color="#facc15" strokeWidth={2} />
              ) : (
                <Moon size={15} color="#475569" strokeWidth={2} />
              )}
            </Pressable>
          </View>

          {/* Brand Header (auth-header) */}
          <View style={styles.header}>
            <View
              style={[
                styles.logoBadge,
                {
                  backgroundColor: colors.primary
                }
              ]}
            >
              <Server size={22} color={colors.primaryText} strokeWidth={2.2} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>QuickDesk Portal</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Sistem Manajemen Layanan & Antrean Tiket IT
            </Text>
          </View>

          {/* Error Alert (alert-error) */}
          {loginError ? (
            <View
              style={[
                styles.alertError,
                {
                  backgroundColor: isDarkMode ? "rgba(239, 68, 68, 0.15)" : "#fef2f2",
                  borderColor: isDarkMode ? "rgba(239, 68, 68, 0.3)" : "#fecaca"
                }
              ]}
            >
              <AlertCircle size={15} color={isDarkMode ? "#fca5a5" : "#dc2626"} strokeWidth={2.2} style={{ flexShrink: 0 }} />
              <Text
                style={[
                  styles.alertErrorText,
                  { color: isDarkMode ? "#fca5a5" : "#dc2626" }
                ]}
              >
                {loginError}
              </Text>
            </View>
          ) : null}

          {/* Form Input Login (auth-form) */}
          <View style={styles.form}>
            {/* Input 1: Username */}
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Username Pengguna
              </Text>
              <View
                style={[
                  styles.inputWithIcon,
                  {
                    borderColor: colors.borderInput,
                    backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
                  }
                ]}
              >
                <UserIcon size={15} color="#94a3b8" strokeWidth={2} style={styles.inputLeadingIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  placeholder="Masukkan ID / username akun"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  value={username}
                  onChangeText={(t) => {
                    setUsername(t);
                    if (loginError) setLoginError("");
                  }}
                />
              </View>
            </View>

            {/* Input 2: Password */}
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Kata Sandi
              </Text>
              <View
                style={[
                  styles.inputWithIcon,
                  {
                    borderColor: colors.borderInput,
                    backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
                  }
                ]}
              >
                <Lock size={15} color="#94a3b8" strokeWidth={2} style={styles.inputLeadingIcon} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  placeholder="Masukkan kata sandi"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (loginError) setLoginError("");
                  }}
                />
              </View>
            </View>

            {/* Submit Button (btn-primary-block) */}
            <Pressable
              disabled={isSubmitting}
              onPress={() => handleLogin()}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                  opacity: isSubmitting ? 0.7 : pressed ? 0.9 : 1
                }
              ]}
            >
              <Text style={[styles.submitBtnText, { color: colors.primaryText }]}>
                {isSubmitting ? "Memverifikasi..." : "Masuk ke Sistem"}
              </Text>
              <ArrowRight size={15} color={colors.primaryText} strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Footnote Demo Accounts (auth-footnote) */}
          <View
            style={[
              styles.footnote,
              {
                borderTopColor: colors.border
              }
            ]}
          >
            <View style={styles.footnoteHeader}>
              <Users size={14} color={colors.textSecondary} strokeWidth={2} style={{ marginRight: 6 }} />
              <Text style={[styles.footnoteTitle, { color: colors.textSecondary }]}>
                Pilih Akun Tim untuk Demo Testing:
              </Text>
            </View>

            <View style={styles.demoAccountsGrid}>
              {DEMO_ACCOUNTS.map((acc) => {
                const isAdminAcc = acc.role === "admin";
                return (
                  <Pressable
                    key={acc.username}
                    onPress={() => fillDemoAccount(acc.username, acc.pass)}
                    style={({ pressed }) => [
                      styles.demoBtn,
                      {
                        backgroundColor: isAdminAcc
                          ? (isDarkMode ? "rgba(250, 204, 21, 0.15)" : "#eff6ff")
                          : (isDarkMode ? "#161f30" : "#f8fafc"),
                        borderColor: isAdminAcc
                          ? (isDarkMode ? "#facc15" : "#2563eb")
                          : colors.borderInput,
                        opacity: pressed ? 0.8 : 1
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.demoBtnText,
                        {
                          color: isAdminAcc
                            ? (isDarkMode ? "#facc15" : "#2563eb")
                            : colors.textPrimary,
                          fontWeight: isAdminAcc ? "700" : "600"
                        }
                      ]}
                    >
                      {acc.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.demoNote, { color: colors.textMuted }]}>
              Kata sandi seluruh akun demo:{" "}
              <Text
                style={[
                  styles.codeSpan,
                  {
                    backgroundColor: isDarkMode ? "#161f30" : "#f1f5f9",
                    color: colors.textPrimary
                  }
                ]}
              >
                user123
              </Text>{" "}
              (Admin:{" "}
              <Text
                style={[
                  styles.codeSpan,
                  {
                    backgroundColor: isDarkMode ? "#161f30" : "#f1f5f9",
                    color: colors.textPrimary
                  }
                ]}
              >
                admin123
              </Text>
              )
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 18
  },
  authCard: {
    position: "relative",
    borderWidth: 1,
    borderRadius: 8,
    padding: 24,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2
  },
  topBar: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 10
  },
  themeBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  header: {
    alignItems: "center",
    marginBottom: 20
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10
  },
  title: {
    fontFamily: fonts.sans,
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginBottom: 4,
    textAlign: "center"
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    textAlign: "center"
  },
  alertError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 16
  },
  alertErrorText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600",
    flex: 1
  },
  form: {
    gap: 14
  },
  formGroup: {
    gap: 6
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 42
  },
  inputLeadingIcon: {
    marginRight: 8
  },
  input: {
    fontFamily: fonts.sans,
    flex: 1,
    fontSize: 13,
    height: "100%",
    paddingVertical: 0
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 6
  },
  submitBtnText: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    fontWeight: "700"
  },
  footnote: {
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1
  },
  footnoteHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10
  },
  footnoteTitle: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: "600"
  },
  demoAccountsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12
  },
  demoBtn: {
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderRadius: 5,
    borderWidth: 1
  },
  demoBtnText: {
    fontFamily: fonts.sans,
    fontSize: 11.5
  },
  demoNote: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16
  },
  codeSpan: {
    fontFamily: fonts.mono,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    fontWeight: "700"
  }
});
