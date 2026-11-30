// mobile/app/my-tickets.js
// Layar daftar riwayat tiket kendala IT lengkap dengan status SLA, ulasan kepuasan CSAT, dan navigasi detail.

import { useState, useEffect, useCallback } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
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
  Inbox,
  Calendar,
  Wrench,
  Clock,
  MapPin,
  Star,
  ChevronRight
} from "lucide-react-native";
import { apiRequest } from "../lib/api";
import { getUser, clearSession } from "../lib/session";
import { normalizeTicket } from "../lib/normalize";
import { INITIAL_TICKETS } from "../data/mockData";
import { lightTheme, darkTheme } from "../theme";
import WebNavbar from "../components/WebNavbar";

const STATUS_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved"
};

const PRIORITY_LABELS = {
  URGENT: "Urgent",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low"
};

export default function MyTicketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [currentUser, setCurrentUser] = useState({
    username: "johannes",
    name: "Johannes Christian Tahun",
    role: "user"
  });

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active Review State
  const [activeReviewId, setActiveReviewId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [isSavingReview, setIsSavingReview] = useState(false);

  const isAdmin = currentUser?.role === "admin";

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleLogout = async () => {
    await clearSession();
  };

  // [Pengambil Riwayat Tiket]
  // Mengambil data tiket dari server API dan menormalisasi propertinya untuk daftar riwayat.
  const loadTickets = useCallback(async () => {
    try {
      const data = await apiRequest("/api/tickets");
      if (Array.isArray(data)) {
        setTickets(data.map(normalizeTicket));
      }
    } catch {
      // Keep rich INITIAL_TICKETS fallback
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    loadTickets();
    getUser().then((u) => {
      if (u) setCurrentUser(u);
    });
  }, [loadTickets]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadTickets();
  };

  // Filter: Admin sees all, User sees theirs
  const visibleTickets = isAdmin
    ? tickets
    : tickets.filter((t) => {
        const author = (t.authorUsername || "").toLowerCase();
        const me = (currentUser?.username || "johannes").toLowerCase();
        return author === me;
      });

  const handleOpenReview = (ticket) => {
    setActiveReviewId(ticket.id);
    setReviewRating(ticket.rating || 5);
    setReviewText(ticket.feedbackText || "");
  };

  // [Penyimpan Ulasan Layanan]
  // Mengirim rating bintang serta komentar pelapor ke server lalu memperbarui daftar tiket di layar.
  const handleSaveReview = async (ticketId) => {
    setIsSavingReview(true);
    try {
      await apiRequest(`/api/tickets/${ticketId}/feedback`, {
        method: "PATCH",
        body: JSON.stringify({
          rating: reviewRating,
          satisfaction: reviewRating >= 4 ? "Sangat Puas" : "Cukup",
          feedback_text: reviewText || "Penanganan teknisi sangat baik dan memuaskan."
        })
      });
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                rating: reviewRating,
                satisfaction: reviewRating >= 4 ? "Sangat Puas" : "Cukup",
                feedbackText: reviewText
              }
            : t
        )
      );
      setActiveReviewId(null);
      Alert.alert("Terima Kasih!", "Ulasan & rating bintang Anda berhasil disimpan.");
    } catch {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                rating: reviewRating,
                satisfaction: reviewRating >= 4 ? "Sangat Puas" : "Cukup",
                feedbackText: reviewText
              }
            : t
        )
      );
      setActiveReviewId(null);
      Alert.alert("Terima Kasih!", "Ulasan tersimpan secara lokal.");
    } finally {
      setIsSavingReview(false);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const s = (status || "OPEN").toUpperCase();
    if (s === "RESOLVED") return { bg: colors.statusResolvedBg, text: colors.statusResolvedText };
    if (s === "IN_PROGRESS") return { bg: colors.statusProgressBg, text: colors.statusProgressText };
    return { bg: colors.statusOpenBg, text: colors.statusOpenText };
  };

  const getPriorityBadgeStyle = (priority) => {
    const p = (priority || "MEDIUM").toUpperCase();
    if (p === "URGENT") return { bg: colors.priorityUrgentBg, text: colors.priorityUrgentText };
    if (p === "HIGH") return { bg: colors.priorityHighBg, text: colors.priorityHighText };
    if (p === "LOW") return { bg: colors.priorityLowBg, text: colors.priorityLowText };
    return { bg: colors.priorityMediumBg, text: colors.priorityMediumText };
  };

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

      <FlatList
        data={visibleTickets}
        keyExtractor={(item) => String(item.id)}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        contentContainerStyle={[
          styles.container,
          { paddingBottom: insets.bottom + 40 }
        ]}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {/* 2. Semantic Breadcrumb */}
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
                {isAdmin ? "Seluruh Antrean Tiket" : "Riwayat Tiket Saya"}
              </Text>
            </View>

            {/* Title & Description */}
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
              {isAdmin ? "Seluruh Antrean Tiket Kampus" : "Riwayat Tiket Saya"}
            </Text>
            <Text style={[styles.pageSubtitle, { color: colors.textMuted }]}>
              {isAdmin
                ? "Daftar seluruh laporan gangguan teknis yang terdaftar di sistem helpdesk IT."
                : "Pantau progres pengerjaan, alokasi teknisi spesialis, dan beri rating kepuasan."}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.cardBg, borderColor: colors.border }
            ]}
          >
            <View style={{ marginBottom: 10 }}>
              <Inbox size={32} color={colors.textMuted} strokeWidth={1.6} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Belum Ada Tiket
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              {isAdmin
                ? "Tidak ada tiket aktif dalam antrean sistem."
                : "Anda belum mengajukan laporan kendala IT."}
            </Text>
            {!isAdmin ? (
              <Pressable
                onPress={() => router.push("/create-ticket")}
                style={[
                  styles.btnActionPrimary,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                    marginTop: 14
                  }
                ]}
              >
                <Text
                  style={[
                    styles.btnActionPrimaryText,
                    { color: colors.primaryText }
                  ]}
                >
                  + Ajukan Tiket Sekarang
                </Text>
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          const isResolved = (item.status || "").toUpperCase() === "RESOLVED";
          const statusStyle = getStatusBadgeStyle(item.status);
          const priorityStyle = getPriorityBadgeStyle(item.priority);
          const isReviewingThis = activeReviewId === item.id;

          return (
            <View
              style={[
                styles.ticketCard,
                {
                  backgroundColor: colors.cardBg,
                  borderColor: colors.border
                }
              ]}
            >
              {/* Header: ID Monospace + Badges */}
              <View style={styles.cardHeader}>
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
                    #{item.id}
                  </Text>
                </View>

                <View style={styles.badgeGroup}>
                  <View style={[styles.badge, { backgroundColor: priorityStyle.bg }]}>
                    <Text style={[styles.badgeText, { color: priorityStyle.text }]}>
                      {PRIORITY_LABELS[item.priority] || item.priority}
                    </Text>
                  </View>

                  <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
                    <Text style={[styles.badgeText, { color: statusStyle.text }]}>
                      {STATUS_LABELS[item.status] || item.status}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Title & Description */}
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                {item.title}
              </Text>
              <Text
                style={[styles.cardDesc, { color: colors.textSecondary }]}
                numberOfLines={3}
              >
                {item.description}
              </Text>

              {/* Info Grid */}
              <View
                style={[
                  styles.metaGrid,
                  {
                    backgroundColor: isDarkMode ? "#161f30" : "#f8fafc",
                    borderColor: colors.border
                  }
                ]}
              >
                <View style={styles.metaRowItem}>
                  <Calendar size={14} color={colors.textMuted} strokeWidth={2} />
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>
                    Diajukan:{" "}
                    <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                      {item.createdAt}
                    </Text>
                  </Text>
                </View>

                <View style={styles.metaRowItem}>
                  <Wrench size={14} color={colors.textMuted} strokeWidth={2} />
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>
                    Teknisi:{" "}
                    <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                      {item.assignedTo || "Belum Ditugaskan"}
                    </Text>
                    {item.assignedRole ? ` (${item.assignedRole})` : ""}
                  </Text>
                </View>

                <View style={styles.metaRowItem}>
                  <Clock size={14} color={colors.textMuted} strokeWidth={2} />
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>
                    Target SLA:{" "}
                    <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                      {item.estimatedSla || "4-8 Jam"}
                    </Text>
                  </Text>
                </View>

                {item.location ? (
                  <View style={styles.metaRowItem}>
                    <MapPin size={14} color={colors.textMuted} strokeWidth={2} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      Lokasi:{" "}
                      <Text style={{ color: colors.textPrimary, fontWeight: "600" }}>
                        {item.location}
                      </Text>
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* CSAT Rating Section */}
              {item.rating ? (
                <View
                  style={[
                    styles.ratedBox,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(250, 204, 21, 0.1)"
                        : "#fef9c3",
                      borderColor: isDarkMode
                        ? "rgba(250, 204, 21, 0.25)"
                        : "#fef08a"
                    }
                  ]}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          fill={s <= item.rating ? "#eab308" : "none"}
                          color={s <= item.rating ? "#eab308" : "#cbd5e1"}
                        />
                      ))}
                    </View>
                    <Text style={{ fontSize: 12.5, fontWeight: "700", color: colors.textPrimary }}>
                      {item.rating}.0 / 5.0{item.satisfaction ? ` - ${item.satisfaction}` : ""}
                    </Text>
                  </View>
                  {item.feedbackText ? (
                    <Text
                      style={[
                        styles.feedbackText,
                        { color: isDarkMode ? "#fef08a" : "#854d0e" }
                      ]}
                    >
                      "{item.feedbackText}"
                    </Text>
                  ) : null}
                </View>
              ) : isResolved ? (
                isReviewingThis ? (
                  <View
                    style={[
                      styles.reviewFormBox,
                      {
                        backgroundColor: isDarkMode ? "#161f30" : "#ffffff",
                        borderColor: colors.border
                      }
                    ]}
                  >
                    <Text
                      style={[
                        styles.reviewFormTitle,
                        { color: colors.textPrimary }
                      ]}
                    >
                      Beri Penilaian Bintang Kepuasan:
                    </Text>

                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Pressable
                          key={star}
                          onPress={() => setReviewRating(star)}
                          style={[
                            styles.starChip,
                            {
                              backgroundColor:
                                reviewRating === star
                                  ? colors.primary
                                  : isDarkMode
                                  ? "#1e293b"
                                  : "#f8fafc",
                              borderColor:
                                reviewRating === star
                                  ? colors.primary
                                  : colors.border
                            }
                          ]}
                        >
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                            <Star
                              size={12}
                              fill={star <= reviewRating ? "#eab308" : "none"}
                              color={
                                reviewRating === star
                                  ? colors.primaryText
                                  : star <= reviewRating
                                  ? "#eab308"
                                  : colors.textMuted
                              }
                            />
                            <Text
                              style={[
                                styles.starChipText,
                                {
                                  color:
                                    reviewRating === star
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

                    <TextInput
                      style={[
                        styles.reviewInput,
                        {
                          borderColor: colors.borderInput,
                          color: colors.textPrimary,
                          backgroundColor: isDarkMode ? "#0f172a" : "#ffffff"
                        }
                      ]}
                      placeholder="Tulis ulasan singkat atas penanganan teknisi IT..."
                      placeholderTextColor={colors.textMuted}
                      value={reviewText}
                      onChangeText={setReviewText}
                    />

                    <View style={styles.reviewActions}>
                      <Pressable
                        disabled={isSavingReview}
                        onPress={() => handleSaveReview(item.id)}
                        style={[
                          styles.btnSaveReview,
                          {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary
                          }
                        ]}
                      >
                        <Text
                          style={[
                            styles.btnSaveReviewText,
                            { color: colors.primaryText }
                          ]}
                        >
                          {isSavingReview ? "Menyimpan..." : "Kirim Ulasan Bintang"}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => setActiveReviewId(null)}
                        style={[
                          styles.btnCancelReview,
                          { borderColor: colors.border }
                        ]}
                      >
                        <Text
                          style={[
                            styles.btnCancelReviewText,
                            { color: colors.textSecondary }
                          ]}
                        >
                          Batal
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => handleOpenReview(item)}
                    style={[
                      styles.btnOpenReview,
                      {
                        flexDirection: "row",
                        gap: 6,
                        backgroundColor: isDarkMode
                          ? "rgba(250, 204, 21, 0.15)"
                          : "#eff6ff",
                        borderColor: isDarkMode ? "#facc15" : "#bfdbfe"
                      }
                    ]}
                  >
                    <Star size={14} color="#eab308" fill="#eab308" />
                    <Text
                      style={[
                        styles.btnOpenReviewText,
                        { color: isDarkMode ? "#facc15" : "#2563eb" }
                      ]}
                    >
                      Beri Ulasan &amp; Rating Layanan
                    </Text>
                  </Pressable>
                )
              ) : null}

              {/* Tombol Detail Tiket */}
              <Pressable
                onPress={() => router.push(`/ticket/${item.id}`)}
                style={[
                  styles.btnDetail,
                  {
                    flexDirection: "row",
                    gap: 6,
                    backgroundColor: colors.secondaryBg,
                    borderColor: colors.secondaryBorder
                  }
                ]}
              >
                <Text
                  style={[
                    styles.btnDetailText,
                    { color: colors.secondaryText }
                  ]}
                >
                  Lihat Detail Lengkap
                </Text>
                <ChevronRight size={14} color={colors.secondaryText} />
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  container: {
    padding: 14,
    gap: 12
  },
  headerBlock: {
    marginBottom: 6
  },
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10
  },
  breadcrumbLink: {
    fontSize: 12.5,
    fontWeight: "500"
  },
  breadcrumbDivider: {
    fontSize: 12
  },
  breadcrumbCurrent: {
    fontSize: 12.5,
    fontWeight: "600"
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: 4
  },
  pageSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 8
  },
  ticketCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    gap: 10
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  codeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1
  },
  codeBadgeText: {
    fontFamily: "monospace",
    fontSize: 11.5,
    fontWeight: "700"
  },
  badgeGroup: {
    flexDirection: "row",
    gap: 6
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "800"
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20
  },
  cardDesc: {
    fontSize: 12.5,
    lineHeight: 18
  },
  metaGrid: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    gap: 6
  },
  metaRowItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  metaIcon: {
    fontSize: 13,
    width: 18
  },
  metaText: {
    fontSize: 12,
    flex: 1
  },
  ratedBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    gap: 4
  },
  feedbackText: {
    fontSize: 11.5,
    fontStyle: "italic"
  },
  btnOpenReview: {
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  btnOpenReviewText: {
    fontSize: 12.5,
    fontWeight: "700"
  },
  reviewFormBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    gap: 8
  },
  reviewFormTitle: {
    fontSize: 12.5,
    fontWeight: "700"
  },
  starsRow: {
    flexDirection: "row",
    gap: 6
  },
  starChip: {
    flex: 1,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 5,
    borderWidth: 1
  },
  starChipText: {
    fontSize: 12,
    fontWeight: "700"
  },
  reviewInput: {
    height: 38,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    fontSize: 12.5
  },
  reviewActions: {
    flexDirection: "row",
    gap: 8
  },
  btnSaveReview: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  btnSaveReviewText: {
    fontSize: 12,
    fontWeight: "700"
  },
  btnCancelReview: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  btnCancelReviewText: {
    fontSize: 12,
    fontWeight: "600"
  },
  btnDetail: {
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  btnDetailText: {
    fontSize: 12,
    fontWeight: "600"
  },
  emptyBox: {
    alignItems: "center",
    padding: 24,
    borderRadius: 8,
    borderWidth: 1
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4
  },
  emptySubtitle: {
    fontSize: 12.5,
    textAlign: "center",
    lineHeight: 18
  },
  btnActionPrimary: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1
  },
  btnActionPrimaryText: {
    fontSize: 13,
    fontWeight: "700"
  }
});
