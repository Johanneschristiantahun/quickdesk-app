// mobile/app/create-ticket.js
// Layar formulir pengajuan tiket baru di mobile dengan triase AI otomatis dan penentuan SLA.

import { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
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
  Sparkles,
  CheckSquare,
  Square,
  Clock,
  PlusCircle,
  ArrowLeft
} from "lucide-react-native";
import { apiRequest } from "../lib/api";
import { getUser, clearSession } from "../lib/session";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, SLA_MATRIX } from "../data/mockData";
import { lightTheme, darkTheme, fonts } from "../theme";
import WebNavbar from "../components/WebNavbar";

// [Layar Formulir Buat Tiket Mobile]
// Mengirim data keluhan pengguna ke POST /api/tickets beserta bantuan klasifikasi dari POST /api/ai/triage.
export default function CreateTicketMobileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [currentUser, setCurrentUser] = useState({
    username: "johannes",
    name: "Johannes Christian Tahun",
    role: "user"
  });

  const [formData, setFormData] = useState({
    title: "",
    category: "Hardware",
    priority: "MEDIUM",
    location: "Ruang Lab Komputasi",
    description: ""
  });

  const [isUnsureCategory, setIsUnsureCategory] = useState(false);
  const [aiState, setAiState] = useState("IDLE"); // IDLE, LOADING, SUCCESS
  const [aiResult, setAiResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    getUser().then((u) => {
      if (u) setCurrentUser(u);
    });
  }, []);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleLogout = async () => {
    await clearSession();
  };

  const isAdmin = currentUser?.role === "admin";

  // Real-time AI Triage Heuristic matching CreateTicketPage.jsx
  useEffect(() => {
    if (isUnsureCategory) {
      const combined = `${formData.title} ${formData.description}`.toLowerCase();
      if (combined.length >= 4) {
        setAiState("LOADING");
        const timer = setTimeout(() => {
          let recCat = "Hardware";
          let recPri = "MEDIUM";
          let recSpec = "Hendra Wijaya (Hardware Specialist)";

          if (
            combined.includes("wifi") ||
            combined.includes("internet") ||
            combined.includes("jaringan") ||
            combined.includes("rto") ||
            combined.includes("lemot")
          ) {
            recCat = "Network";
            recPri = "HIGH";
            recSpec = "Rian Pratama (Network Engineer)";
          } else if (
            combined.includes("login") ||
            combined.includes("password") ||
            combined.includes("sso") ||
            combined.includes("portal") ||
            combined.includes("akun")
          ) {
            recCat = "Access & Account";
            recPri = "HIGH";
            recSpec = "Siti Rahma (Software & Account Support)";
          } else if (
            combined.includes("database") ||
            combined.includes("sql") ||
            combined.includes("pool") ||
            combined.includes("tabel")
          ) {
            recCat = "Database";
            recPri = "URGENT";
            recSpec = "Agus Setiawan (Database Administrator)";
          } else if (
            combined.includes("matlab") ||
            combined.includes("software") ||
            combined.includes("lisensi") ||
            combined.includes("aplikasi")
          ) {
            recCat = "Software";
            recPri = "LOW";
            recSpec = "Siti Rahma (Software & Account Support)";
          } else if (
            combined.includes("proyektor") ||
            combined.includes("meja") ||
            combined.includes("kursi") ||
            combined.includes("pc") ||
            combined.includes("mati total")
          ) {
            recCat = "Hardware";
            recPri = combined.includes("mati") ? "URGENT" : "MEDIUM";
            recSpec = "Hendra Wijaya (Hardware Specialist)";
          }

          setFormData((prev) => ({ ...prev, category: recCat, priority: recPri }));
          setAiResult({
            category: recCat,
            priority: recPri,
            specialist: recSpec,
            rationale: `Analisis kata kunci mendeteksi permasalahan terkait ${recCat}. Teknisi disesuaikan secara otomatis.`
          });
          setAiState("SUCCESS");
        }, 200);
        return () => clearTimeout(timer);
      }
    }
  }, [formData.title, formData.description, isUnsureCategory]);

  // [Pengirim Formulir Tiket ke Server]
  // Memvalidasi isian judul dan deskripsi sebelum mengirimkan laporan ke POST /api/tickets.
  const handleSubmit = async () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = "Judul kendala wajib diisi.";
    if (!formData.description.trim()) errs.description = "Deskripsi detail wajib diisi.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest("/api/tickets", {
        method: "POST",
        body: JSON.stringify(formData)
      });
      Alert.alert("Sukses", "Tiket laporan kendala berhasil dikirim!", [
        { text: "OK", onPress: () => router.replace("/") }
      ]);
    } catch (err) {
      // Jangan pura-pura sukses: tiket TIDAK tersimpan di server
      Alert.alert(
        "Gagal Mengirim Tiket",
        `${err?.message || "Terjadi kesalahan."}\n\nPastikan backend menyala dan Anda login dengan akun asli.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const slaInfo = SLA_MATRIX[formData.priority] || SLA_MATRIX.MEDIUM;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      {/* 1. Global Web Navbar */}
      <WebNavbar
        currentUser={currentUser}
        isAdmin={isAdmin}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingBottom: insets.bottom + 40 }
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* 2. Semantic Breadcrumbs */}
        <View style={styles.breadcrumbRow}>
          <Pressable hitSlop={8} onPress={() => router.push("/")}>
            <Text style={[styles.breadcrumbLink, { color: colors.textMuted }]}>
              Dashboard
            </Text>
          </Pressable>
          <Text style={[styles.breadcrumbDivider, { color: colors.borderInput }]}>
            /
          </Text>
          <Text style={[styles.breadcrumbCurrent, { color: colors.textPrimary }]}>
            Buat Tiket Baru
          </Text>
        </View>

        {/* 3. Header Block matching Website */}
        <View style={styles.headerBlock}>
          <View
            style={[
              styles.systemPill,
              {
                backgroundColor: isDarkMode ? "#161f30" : "#f1f5f9",
                borderColor: colors.border
              }
            ]}
          >
            <Text
              style={[
                styles.systemPillText,
                { color: isDarkMode ? "#facc15" : "#475569" }
              ]}
            >
              IT SERVICE CATALOG • TICKET DISPATCHER
            </Text>
          </View>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>
            Formulir Pengajuan Tiket Kendala IT
          </Text>
          <Text style={[styles.subheading, { color: colors.textMuted }]}>
            Laporkan permasalahan perangkat, koneksi jaringan, atau permohonan akses sistem kampus.
          </Text>
        </View>

        {/* 4. AI Triage Banner Box (Saya Tidak Tahu Kategori) */}
        <View
          style={[
            styles.aiTriageCard,
            {
              backgroundColor: isUnsureCategory
                ? isDarkMode
                  ? "rgba(250, 204, 21, 0.12)"
                  : "#eff6ff"
                : colors.cardBg,
              borderColor: isUnsureCategory
                ? isDarkMode
                  ? "#facc15"
                  : "#3b82f6"
                : colors.border
            }
          ]}
        >
          <Pressable
            hitSlop={8}
            onPress={() => setIsUnsureCategory((prev) => !prev)}
            style={styles.aiTriageHeader}
          >
            <View style={styles.checkboxBox}>
              {isUnsureCategory ? (
                <CheckSquare size={18} color={isDarkMode ? "#facc15" : "#2563eb"} />
              ) : (
                <Square size={18} color={colors.textMuted} />
              )}
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Sparkles size={16} color={isDarkMode ? "#facc15" : "#2563eb"} />
                <Text
                  style={[
                    styles.aiTriageTitle,
                    { color: colors.textPrimary }
                  ]}
                >
                  Saya Tidak Tahu Kategori Teknisnya (AI Triage)
                </Text>
              </View>
              <Text style={[styles.aiTriageDesc, { color: colors.textMuted }]}>
                Aktifkan asisten otomatis untuk mendeteksi kategori kendala & rekomendasi teknisi secara cerdas.
              </Text>
            </View>
          </Pressable>

          {isUnsureCategory && aiResult ? (
            <View
              style={[
                styles.aiResultBox,
                {
                  backgroundColor: isDarkMode ? "#161f30" : "#ffffff",
                  borderColor: isDarkMode ? colors.border : "#bfdbfe"
                }
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <Sparkles size={15} color={isDarkMode ? "#facc15" : "#1e40af"} />
                <Text
                  style={[
                    styles.aiResultTitle,
                    { color: isDarkMode ? "#facc15" : "#1e40af" }
                  ]}
                >
                  Rekomendasi AI Ticket Triage:
                </Text>
              </View>
              <Text style={[styles.aiResultDetail, { color: colors.textPrimary }]}>
                • Kategori: {aiResult.category}
              </Text>
              <Text style={[styles.aiResultDetail, { color: colors.textPrimary }]}>
                • Urgensi: {aiResult.priority}
              </Text>
              <Text style={[styles.aiResultDetail, { color: colors.textPrimary }]}>
                • Teknisi: {aiResult.specialist}
              </Text>
              <Text style={[styles.aiResultRationale, { color: colors.textMuted }]}>
                "{aiResult.rationale}"
              </Text>
            </View>
          ) : null}
        </View>

        {/* 5. Form Card Container */}
        <View
          style={[
            styles.formCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          {/* Judul Kendala */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Judul Kendala *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: errors.title ? "#ef4444" : colors.borderInput,
                  color: colors.textPrimary,
                  backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
                }
              ]}
              placeholder="Contoh: Proyektor Lab 304 Mati Total"
              placeholderTextColor={colors.textMuted}
              value={formData.title}
              onChangeText={(t) => {
                setFormData((prev) => ({ ...prev, title: t }));
                if (t.trim()) setErrors((prev) => ({ ...prev, title: null }));
              }}
            />
            {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}
          </View>

          {/* Lokasi Ruangan */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Lokasi Ruangan / Fasilitas Kampus
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.borderInput,
                  color: colors.textPrimary,
                  backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
                }
              ]}
              placeholder="Contoh: Gedung B Lantai 3, Lab Komputasi 304"
              placeholderTextColor={colors.textMuted}
              value={formData.location}
              onChangeText={(t) => setFormData((prev) => ({ ...prev, location: t }))}
            />
          </View>

          {/* Kategori Kendala */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Kategori Spesialisasi
            </Text>
            <View style={styles.pillRow}>
              {TICKET_CATEGORIES.map((c) => {
                const isSelected = formData.category === c;
                return (
                  <Pressable
                    key={c}
                    hitSlop={8}
                    onPress={() => setFormData((prev) => ({ ...prev, category: c }))}
                    style={[
                      styles.choicePill,
                      {
                        borderColor: isSelected ? colors.primary : colors.border,
                        backgroundColor: isSelected
                          ? isDarkMode
                            ? "rgba(250, 204, 21, 0.15)"
                            : "#eff6ff"
                          : isDarkMode
                          ? "#161f30"
                          : colors.cardBg
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.choicePillText,
                        {
                          color: isSelected ? colors.primary : colors.textSecondary,
                          fontWeight: isSelected ? "700" : "500"
                        }
                      ]}
                    >
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Tingkat Urgensi */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Tingkat Urgensi & SLA
            </Text>
            <View style={styles.pillRow}>
              {TICKET_PRIORITIES.map((p) => {
                const isSelected = formData.priority === p;
                return (
                  <Pressable
                    key={p}
                    hitSlop={8}
                    onPress={() => setFormData((prev) => ({ ...prev, priority: p }))}
                    style={[
                      styles.choicePill,
                      {
                        borderColor: isSelected ? colors.primary : colors.border,
                        backgroundColor: isSelected
                          ? colors.primary
                          : isDarkMode
                          ? "#161f30"
                          : colors.cardBg
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.choicePillText,
                        {
                          color: isSelected ? colors.primaryText : colors.textSecondary,
                          fontWeight: isSelected ? "700" : "500"
                        }
                      ]}
                    >
                      {p}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* SLA Preview Box */}
            <View
              style={[
                styles.slaPreviewBox,
                {
                  backgroundColor: isDarkMode ? "#161f30" : "#f8fafc",
                  borderColor: colors.border
                }
              ]}
            >
              <Clock size={14} color={isDarkMode ? "#facc15" : "#64748b"} style={{ marginRight: 6 }} />
              <Text style={[styles.slaPreviewText, { color: colors.textMuted }]}>
                Target Penanganan:{" "}
                <Text style={{ fontWeight: "700", color: colors.textPrimary }}>
                  {slaInfo.targetHours}
                </Text>{" "}
                - {slaInfo.description}
              </Text>
            </View>
          </View>

          {/* Deskripsi Kendala */}
          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>
              Deskripsi Detail Kendala *
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  borderColor: errors.description ? "#ef4444" : colors.borderInput,
                  color: colors.textPrimary,
                  backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
                }
              ]}
              placeholder="Jelaskan secara rinci gejala kendala, pesan error di layar, dan kronologi kejadian..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formData.description}
              onChangeText={(t) => {
                setFormData((prev) => ({ ...prev, description: t }));
                if (t.trim()) setErrors((prev) => ({ ...prev, description: null }));
              }}
            />
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>

          {/* Action Buttons matching Website */}
          <View style={styles.formActions}>
            <Pressable
              hitSlop={8}
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[
                styles.btnSubmit,
                {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary
                }
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <PlusCircle size={16} color={colors.primaryText} />
                  <Text style={[styles.btnSubmitText, { color: colors.primaryText }]}>
                    Kirim Laporan Tiket
                  </Text>
                </View>
              )}
            </Pressable>

            <Pressable
              hitSlop={8}
              onPress={() => router.push("/")}
              style={[
                styles.btnCancel,
                {
                  backgroundColor: colors.secondaryBg,
                  borderColor: colors.secondaryBorder
                }
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <ArrowLeft size={16} color={colors.secondaryText} />
                <Text
                  style={[
                    styles.btnCancelText,
                    { color: colors.secondaryText }
                  ]}
                >
                  Batal & Kembali
                </Text>
              </View>
            </Pressable>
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
    padding: 14
  },
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10
  },
  breadcrumbLink: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "500"
  },
  breadcrumbDivider: {
    fontSize: 12
  },
  breadcrumbCurrent: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  },
  headerBlock: {
    marginBottom: 16
  },
  systemPill: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 6
  },
  systemPillText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3
  },
  heading: {
    fontFamily: fonts.sans,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4
  },
  subheading: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18
  },
  aiTriageCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16
  },
  aiTriageHeader: {
    flexDirection: "row",
    alignItems: "flex-start"
  },
  checkboxBox: {
    marginTop: 2
  },
  aiTriageTitle: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 2
  },
  aiTriageDesc: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    lineHeight: 16
  },
  aiResultBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    marginTop: 10
  },
  aiResultTitle: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700",
    marginBottom: 4
  },
  aiResultDetail: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2
  },
  aiResultRationale: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    fontStyle: "italic",
    marginTop: 4
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14
  },
  formGroup: {
    marginBottom: 14
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700",
    marginBottom: 6
  },
  input: {
    fontFamily: fonts.sans,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13
  },
  textArea: {
    minHeight: 85
  },
  errorText: {
    fontFamily: fonts.sans,
    color: "#ef4444",
    fontSize: 11,
    marginTop: 4
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  choicePill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  choicePillText: {
    fontFamily: fonts.sans,
    fontSize: 11.5
  },
  slaPreviewBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    marginTop: 8
  },
  slaPreviewText: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    flex: 1
  },
  formActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6
  },
  btnSubmit: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  btnSubmitText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700"
  },
  btnCancel: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  btnCancelText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  }
});
