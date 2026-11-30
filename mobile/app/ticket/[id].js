// mobile/app/ticket/[id].js
// Layar rincian tiket individual lengkap dengan pembaruan status admin dan rating kepuasan CSAT.

import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Calendar,
  User as UserIcon,
  MapPin,
  Wrench,
  Clock,
  Star,
  CheckCircle2,
  ArrowLeft,
  AlertCircle
} from "lucide-react-native";
import { apiRequest } from "../../lib/api";
import { getUser, clearSession } from "../../lib/session";
import { normalizeTicket, toApiStatus } from "../../lib/normalize";
import { INITIAL_TICKETS } from "../../data/mockData";
import { lightTheme, darkTheme, fonts } from "../../theme";
import WebNavbar from "../../components/WebNavbar";

// [Layar Detail Tiket Mobile]
// Mengambil detail satu tiket berdasarkan ID, menampilkan status SLA, serta memungkinkan admin mengubah status.
export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [currentUser, setCurrentUser] = useState({
    username: "johannes",
    name: "Johannes Christian Tahun",
    role: "user"
  });

  const [ticket, setTicket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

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

  // [Pengambil Rincian Tiket]
  // Mengambil data tiket terbaru dari endpoint detail API saat layar dibuka.
  useEffect(() => {
    async function fetchDetail() {
      try {
        const data = await apiRequest(`/api/tickets/${id}`);
        if (data && data.id) {
          setTicket(normalizeTicket(data));
          if (data.rating) setRating(data.rating);
          setIsLoading(false);
          return;
        }
      } catch {
        // Fallback to INITIAL_TICKETS
      }

      const found = INITIAL_TICKETS.find(
        (t) => String(t.id).toLowerCase() === String(id).toLowerCase()
      );
      setTicket(
        found || {
          id: id || "TCK-101",
          title: "Proyektor Lab 304 Bergaris dan Mati Total",
          category: "Hardware",
          priority: "URGENT",
          status: "IN_PROGRESS",
          description:
            "Layar proyektor berkedip lalu mati total saat perkuliahan berlangsung di Lab 304. Membutuhkan penggantian kabel HDMI atau unit proyektor.",
          authorName: "Johannes Christian Tahun",
          authorUsername: "johannes",
          location: "Lab Komputer 304, Gedung B",
          assignedTo: "Hendra Wijaya",
          assignedRole: "Hardware Specialist",
          estimatedSla: "2–4 Jam",
          createdAt: "2026-10-27 09:30",
          rating: null
        }
      );
      setIsLoading(false);
    }

    fetchDetail();
  }, [id]);

  // [Pengirim Rating Kepuasan CSAT]
  // Mengirim nilai rating 1-5 bintang ke endpoint feedback backend.
  const submitCsat = async () => {
    setIsSubmittingFeedback(true);
    try {
      await apiRequest(`/api/tickets/${id}/feedback`, {
        method: "PATCH",
        body: JSON.stringify({
          rating,
          feedback_text: "Penanganan IT Support sangat responsif dan memuaskan."
        })
      });
      setTicket((prev) => ({ ...prev, rating }));
      Alert.alert("Terima Kasih!", "Penilaian bintang kepuasan IT Support berhasil dikirim.");
    } catch {
      setTicket((prev) => ({ ...prev, rating }));
      Alert.alert("Terima Kasih!", "Ulasan tersimpan secara lokal.");
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // [Pembaru Status Tiket (Khusus Admin)]
  // Mengirim status pengerjaan terbaru dari admin ke backend.
  const updateStatus = async (newStatus) => {
    try {
      await apiRequest(`/api/tickets/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: toApiStatus(newStatus) })
      });
      setTicket((prev) => ({ ...prev, status: newStatus }));
    } catch {
      setTicket((prev) => ({ ...prev, status: newStatus }));
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!ticket) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.textMuted }]}>
          Tiket tidak ditemukan.
        </Text>
      </View>
    );
  }

  const isResolved = (ticket.status || "").toUpperCase() === "RESOLVED";

  // Helpers for Badges
  const getStatusBadgeStyle = () => {
    const s = (ticket.status || "OPEN").toUpperCase();
    if (s === "RESOLVED") return { bg: colors.statusResolvedBg, text: colors.statusResolvedText };
    if (s === "IN_PROGRESS") return { bg: colors.statusProgressBg, text: colors.statusProgressText };
    return { bg: colors.statusOpenBg, text: colors.statusOpenText };
  };

  const getPriorityBadgeStyle = () => {
    const p = (ticket.priority || "MEDIUM").toUpperCase();
    if (p === "URGENT") return { bg: colors.priorityUrgentBg, text: colors.priorityUrgentText };
    if (p === "HIGH") return { bg: colors.priorityHighBg, text: colors.priorityHighText };
    if (p === "LOW") return { bg: colors.priorityLowBg, text: colors.priorityLowText };
    return { bg: colors.priorityMediumBg, text: colors.priorityMediumText };
  };

  const statusStyle = getStatusBadgeStyle();
  const priorityStyle = getPriorityBadgeStyle();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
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
            Tiket #{ticket.id}
          </Text>
        </View>

        {/* 3. Main Ticket Overview Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          {/* Header Row: Monospace Code Badge & Badges */}
          <View style={styles.ticketTopRow}>
            <View
              style={[
                styles.codeBadge,
                {
                  backgroundColor: colors.codeBadgeBg,
                  borderColor: colors.border
                }
              ]}
            >
              <Text style={[styles.codeBadgeText, { color: colors.codeBadgeText }]}>
                #{ticket.id}
              </Text>
            </View>

            <View style={styles.badgeGroup}>
              {/* Priority */}
              <View style={[styles.badge, { backgroundColor: priorityStyle.bg }]}>
                <Text style={[styles.badgeText, { color: priorityStyle.text }]}>
                  {ticket.priority || "MEDIUM"}
                </Text>
              </View>

              {/* Status */}
              <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
                <Text style={[styles.badgeText, { color: statusStyle.text }]}>
                  {ticket.status || "OPEN"}
                </Text>
              </View>
            </View>
          </View>

          {/* Title */}
          <Text style={[styles.ticketTitle, { color: colors.textPrimary }]}>
            {ticket.title}
          </Text>

          {/* Metadata Row */}
          <View style={styles.metaRow}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <Calendar size={13} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                Diajukan: {ticket.createdAt || "Hari ini"}
              </Text>
            </View>
            <View
              style={[
                styles.catPill,
                {
                  backgroundColor: isDarkMode ? "#161f30" : "#f1f5f9",
                  borderColor: colors.border
                }
              ]}
            >
              <Text style={[styles.catPillText, { color: colors.textSecondary }]}>
                {ticket.category || "Hardware"}
              </Text>
            </View>
          </View>
        </View>

        {/* 4. Reporter & Location Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Informasi Pelapor & Lokasi
          </Text>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Pelapor:</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <UserIcon size={14} color={colors.textPrimary} />
              <Text style={[styles.detailVal, { color: colors.textPrimary }]}>
                {ticket.authorName || "Johannes Christian Tahun"} (@{ticket.authorUsername || "johannes"})
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Lokasi Kendala:</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
              <MapPin size={14} color={isDarkMode ? "#facc15" : "#2563eb"} />
              <Text style={[styles.detailVal, { color: colors.textPrimary }]}>
                {ticket.location || "Ruang Lab Komputasi, Kampus UPH"}
              </Text>
            </View>
          </View>
        </View>

        {/* 5. Description Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Deskripsi Rincian Kendala
          </Text>
          <Text style={[styles.descText, { color: colors.textSecondary }]}>
            {ticket.description || "Tidak ada rincian keluhan tambahan."}
          </Text>
        </View>

        {/* 6. Specialist & SLA Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Alokasi Teknisi & Target SLA
          </Text>

          <View
            style={[
              styles.technicianBox,
              {
                backgroundColor: isDarkMode ? "#161f30" : "#f8fafc",
                borderColor: colors.border
              }
            ]}
          >
            <View style={styles.techTop}>
              <Wrench size={18} color={isDarkMode ? "#facc15" : "#2563eb"} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={[styles.techName, { color: colors.textPrimary }]}>
                  {ticket.assignedTo || "Belum Ditugaskan"}
                </Text>
                <Text
                  style={[
                    styles.techRole,
                    { color: isDarkMode ? "#facc15" : "#2563eb" }
                  ]}
                >
                  {ticket.assignedRole || "IT Support Specialist"}
                </Text>
              </View>
            </View>

            <View style={styles.slaDivider} />

            <View style={styles.slaRow}>
              <Clock size={14} color={colors.textMuted} style={{ marginRight: 6 }} />
              <Text style={[styles.slaText, { color: colors.textMuted }]}>
                Target Penyelesaian SLA:{" "}
                <Text style={{ fontWeight: "700", color: colors.textPrimary }}>
                  {ticket.estimatedSla || "4–8 Jam"}
                </Text>
              </Text>
            </View>
          </View>
        </View>

        {/* 7. CSAT Feedback Card (If Resolved) */}
        {isResolved ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.cardBg,
                borderColor: colors.border
              }
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Evaluasi & Kepuasan Layanan (CSAT)
            </Text>
            <Text style={[styles.csatSubtitle, { color: colors.textMuted }]}>
              Tiket telah ditandai selesai. Mohon berikan penilaian atas respons & kinerja teknisi:
            </Text>

            {/* Stars row */}
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                  style={[
                    styles.starBtn,
                    {
                      backgroundColor:
                        rating === star
                          ? colors.primary
                          : isDarkMode
                          ? "#161f30"
                          : "#f8fafc",
                      borderColor:
                        rating === star ? colors.primary : colors.border
                    }
                  ]}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                    <Star
                      size={14}
                      color={rating === star ? colors.primaryText : "#eab308"}
                      fill={rating === star ? colors.primaryText : "#eab308"}
                    />
                    <Text
                      style={[
                        styles.starBtnText,
                        {
                          color:
                            rating === star
                              ? colors.primaryText
                              : colors.textPrimary
                        }
                      ]}
                    >
                      {star}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={isSubmittingFeedback}
              onPress={submitCsat}
              style={[
                styles.btnActionPrimary,
                {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                  marginTop: 8
                }
              ]}
            >
              <Text
                style={[
                  styles.btnActionPrimaryText,
                  { color: colors.primaryText }
                ]}
              >
                {isSubmittingFeedback ? "Menyimpan Ulasan..." : "Kirim Ulasan Bintang"}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* 8. Admin Status Action Toolbar (If Admin) */}
        {isAdmin ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.cardBg,
                borderColor: colors.border
              }
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Kontrol Status Tiket (Admin Dispatcher)
            </Text>
            <View style={styles.adminActionRow}>
              <Pressable
                onPress={() => updateStatus("IN_PROGRESS")}
                style={[
                  styles.btnSmall,
                  {
                    backgroundColor: isDarkMode ? "#161f30" : "#eff6ff",
                    borderColor: isDarkMode ? colors.border : "#bfdbfe"
                  }
                ]}
              >
                <Text style={{ fontFamily: fonts.sans, fontSize: 12, fontWeight: "600", color: "#3b82f6" }}>
                  Set In Progress
                </Text>
              </Pressable>

              <Pressable
                onPress={() => updateStatus("RESOLVED")}
                style={[
                  styles.btnSmall,
                  {
                    backgroundColor: isDarkMode ? "#161f30" : "#ecfdf5",
                    borderColor: isDarkMode ? colors.border : "#a7f3d0"
                  }
                ]}
              >
                <Text style={{ fontFamily: fonts.sans, fontSize: 12, fontWeight: "600", color: "#10b981" }}>
                  Tandai Selesai (Resolved)
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* Back Link */}
        <Pressable
          hitSlop={8}
          onPress={() => router.push("/")}
          style={styles.backRow}
        >
          <ArrowLeft size={14} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>
            Kembali ke Beranda Dashboard
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  notFoundText: {
    fontFamily: fonts.sans,
    fontSize: 14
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
  card: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12
  },
  ticketTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  codeBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  codeBadgeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: "700"
  },
  badgeGroup: {
    flexDirection: "row",
    gap: 6
  },
  badge: {
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 2
  },
  badgeText: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    fontWeight: "700"
  },
  ticketTitle: {
    fontFamily: fonts.sans,
    fontSize: 16.5,
    fontWeight: "800",
    lineHeight: 22,
    marginBottom: 8
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  metaText: {
    fontFamily: fonts.sans,
    fontSize: 11.5
  },
  catPill: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  catPillText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: "600"
  },
  sectionTitle: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 10
  },
  detailRow: {
    flexDirection: "row",
    marginBottom: 6,
    alignItems: "center"
  },
  detailLabel: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    width: 105
  },
  detailVal: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600",
    flex: 1
  },
  descText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18
  },
  technicianBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10
  },
  techTop: {
    flexDirection: "row",
    alignItems: "center"
  },
  techName: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: "700"
  },
  techRole: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 1
  },
  slaDivider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 8
  },
  slaRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  slaText: {
    fontFamily: fonts.sans,
    fontSize: 11.5
  },
  csatSubtitle: {
    fontFamily: fonts.sans,
    fontSize: 12,
    marginBottom: 10,
    lineHeight: 16
  },
  starRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8
  },
  starBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center"
  },
  starBtnText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: "700"
  },
  btnActionPrimary: {
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 9,
    alignItems: "center",
    justifyContent: "center"
  },
  btnActionPrimaryText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700"
  },
  adminActionRow: {
    flexDirection: "row",
    gap: 8
  },
  btnSmall: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 7,
    alignItems: "center",
    justifyContent: "center"
  },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    alignSelf: "center",
    padding: 8
  },
  backText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  }
});
