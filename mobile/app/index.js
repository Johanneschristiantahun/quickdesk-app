// mobile/app/index.js
// Layar dashboard utama QuickDesk Mobile dengan kartu statistik, filter antrean, dan pencarian tiket.

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  ActivityIndicator,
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
  Clock,
  Zap,
  CheckCircle2,
  Star,
  Search,
  PlusCircle,
  BookOpen,
  Calendar,
  Wrench,
  User as UserIcon,
  X
} from "lucide-react-native";
import { apiRequest } from "../lib/api";
import { getUser, clearSession } from "../lib/session";
import { normalizeTicket } from "../lib/normalize";
import { INITIAL_TICKETS, TICKET_CATEGORIES } from "../data/mockData";
import { lightTheme, darkTheme, theme, fonts } from "../theme";
import WebNavbar from "../components/WebNavbar";

const STATUS_FILTERS = [
  { value: "ALL", label: "Status: Semua" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" }
];

const PRIORITY_FILTERS = [
  { value: "ALL", label: "Prioritas: Semua" },
  { value: "URGENT", label: "Urgent" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" }
];

export default function MobileDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Dark/Light Theme state (Synced with website convention)
  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [currentUser, setCurrentUser] = useState({
    username: "johannes",
    name: "Johannes Christian Tahun",
    role: "user",
    department: "Teknik Informatika (Computer Science)"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter States matching website Toolbar
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterPriority, setFilterPriority] = useState("ALL");

  const isAdmin = currentUser?.role === "admin";

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleLogout = async () => {
    await clearSession();
  };

  // [Layar Dashboard Utama Mobile]
  // Memuat daftar tiket dari server dan menyaring tampilan berdasarkan role serta pencarian pengguna.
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

  // Scoping Tickets: Admin sees all, User sees theirs
  const scopedTickets = useMemo(() => {
    if (isAdmin) return tickets;
    return tickets.filter((t) => {
      const author = (t.authorUsername || "").toLowerCase();
      const me = (currentUser?.username || "johannes").toLowerCase();
      return author === me;
    });
  }, [tickets, isAdmin, currentUser]);

  // Metrik Kuantitatif (5 StatCards persis Website)
  const totalCount = scopedTickets.length;
  const openCount = scopedTickets.filter((t) => (t.status || "").toUpperCase() === "OPEN").length;
  const inProgressCount = scopedTickets.filter((t) => (t.status || "").toUpperCase() === "IN_PROGRESS").length;
  const resolvedCount = scopedTickets.filter((t) => (t.status || "").toUpperCase() === "RESOLVED").length;

  const ratedTickets = scopedTickets.filter((t) => t.rating && t.rating > 0);
  const avgRating = ratedTickets.length > 0
    ? (ratedTickets.reduce((acc, t) => acc + t.rating, 0) / ratedTickets.length).toFixed(1)
    : "5.0";

  // Filter & Search Logic
  const filteredTickets = useMemo(() => {
    return scopedTickets.filter((ticket) => {
      const matchStatus =
        filterStatus === "ALL" || (ticket.status || "").toUpperCase() === filterStatus;
      const matchCategory =
        filterCategory === "ALL" || (ticket.category || "").toLowerCase() === filterCategory.toLowerCase();
      const matchPriority =
        filterPriority === "ALL" || (ticket.priority || "").toUpperCase() === filterPriority;

      const query = searchQuery.toLowerCase().trim();
      const matchQuery =
        !query ||
        (ticket.title || "").toLowerCase().includes(query) ||
        (ticket.id || "").toLowerCase().includes(query) ||
        (ticket.description || "").toLowerCase().includes(query) ||
        (ticket.authorName || "").toLowerCase().includes(query) ||
        (ticket.assignedTo || "").toLowerCase().includes(query);

      return matchStatus && matchCategory && matchPriority && matchQuery;
    });
  }, [scopedTickets, filterStatus, filterCategory, filterPriority, searchQuery]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* 1. Website Navbar Component */}
      <WebNavbar
        currentUser={currentUser}
        isAdmin={isAdmin}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <FlatList
        data={filteredTickets}
        keyExtractor={(item) => item.id}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        contentContainerStyle={[
          styles.container,
          { paddingBottom: insets.bottom + 40 }
        ]}
        ListHeaderComponent={
          <View>
            {/* 2. Page Header Block (page-header-block) */}
            <View style={styles.pageHeaderBlock}>
              <View style={styles.headerMeta}>
                <Text style={[styles.pageHeading, { color: colors.textPrimary }]}>
                  {isAdmin ? "Pusat Operasional IT Helpdesk" : "Dashboard Layanan Kendala IT"}
                </Text>
                <Text style={[styles.pageSubheading, { color: colors.textMuted }]}>
                  {isAdmin
                    ? "Monitoring terpusat antrean gangguan teknis & performa teknisi kampus."
                    : "Pantau progres penanganan kendala IT dan status tiket Anda secara real-time."}
                </Text>
              </View>

              <View style={styles.headerActions}>
                <Pressable
                  hitSlop={8}
                  onPress={() => router.push("/faq")}
                  style={[
                    styles.btnActionSecondary,
                    {
                      backgroundColor: colors.secondaryBg,
                      borderColor: colors.secondaryBorder
                    }
                  ]}
                >
                  <BookOpen size={13} color={colors.secondaryText} style={{ marginRight: 5 }} />
                  <Text style={[styles.btnActionSecondaryText, { color: colors.secondaryText }]}>
                    FAQ Bantuan
                  </Text>
                </Pressable>

                {!isAdmin && (
                  <Pressable
                    hitSlop={8}
                    onPress={() => router.push("/create-ticket")}
                    style={[
                      styles.btnActionPrimary,
                      {
                        backgroundColor: colors.primary,
                        borderColor: colors.primary
                      }
                    ]}
                  >
                    <PlusCircle size={13} color={colors.primaryText} style={{ marginRight: 5 }} />
                    <Text style={[styles.btnActionPrimaryText, { color: colors.primaryText }]}>
                      + Ajukan Tiket
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            {/* 3. StatCards Metrics Grid (metrics-grid) */}
            <View style={styles.metricsGrid}>
              {/* StatCard 1: Total */}
              <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View style={styles.statCardHeader}>
                  <Text style={[styles.statTitle, { color: colors.textMuted }]}>
                    {isAdmin ? "TOTAL KAMPUS" : "TIKET DIAJUKAN"}
                  </Text>
                  <View style={[styles.statIconWrapper, { backgroundColor: colors.iconBg, borderColor: colors.iconBorder }]}>
                    <Inbox size={14} color={colors.iconColor} strokeWidth={2.2} />
                  </View>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{totalCount}</Text>
                <Text style={[styles.statSubtitle, { color: colors.textMuted }]}>Total dalam antrean</Text>
              </View>

              {/* StatCard 2: Open */}
              <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View style={styles.statCardHeader}>
                  <Text style={[styles.statTitle, { color: colors.textMuted }]}>MENUNGGU (OPEN)</Text>
                  <View style={[styles.statIconWrapper, { backgroundColor: isDarkMode ? "rgba(245, 158, 11, 0.15)" : "#fef3c7", borderColor: isDarkMode ? "rgba(245, 158, 11, 0.3)" : "#fde68a" }]}>
                    <Clock size={14} color="#d97706" strokeWidth={2.2} />
                  </View>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{openCount}</Text>
                <Text style={[styles.statSubtitle, { color: colors.textMuted }]}>Antrean teknisi</Text>
              </View>

              {/* StatCard 3: In Progress */}
              <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View style={styles.statCardHeader}>
                  <Text style={[styles.statTitle, { color: colors.textMuted }]}>DALAM PROSES</Text>
                  <View style={[styles.statIconWrapper, { backgroundColor: colors.iconBg, borderColor: colors.iconBorder }]}>
                    <Zap size={14} color={colors.iconColor} strokeWidth={2.2} />
                  </View>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{inProgressCount}</Text>
                <Text style={[styles.statSubtitle, { color: colors.textMuted }]}>Proses perbaikan</Text>
              </View>

              {/* StatCard 4: Resolved */}
              <View style={[styles.statCard, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View style={styles.statCardHeader}>
                  <Text style={[styles.statTitle, { color: colors.textMuted }]}>SELESAI (RESOLVED)</Text>
                  <View style={[styles.statIconWrapper, { backgroundColor: isDarkMode ? "rgba(16, 185, 129, 0.15)" : "#d1fae5", borderColor: isDarkMode ? "rgba(16, 185, 129, 0.3)" : "#a7f3d0" }]}>
                    <CheckCircle2 size={14} color="#059669" strokeWidth={2.2} />
                  </View>
                </View>
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{resolvedCount}</Text>
                <Text style={[styles.statSubtitle, { color: colors.textMuted }]}>Tiket tertangani</Text>
              </View>

              {/* StatCard 5: CSAT Rating (Full-width on mobile row) */}
              <View style={[styles.statCardFull, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
                <View style={styles.statCardHeader}>
                  <Text style={[styles.statTitle, { color: colors.textMuted }]}>KEPUASAN LAYANAN (CSAT)</Text>
                  <View style={[styles.statIconWrapper, { backgroundColor: isDarkMode ? "rgba(250, 204, 21, 0.15)" : "#fef9c3", borderColor: isDarkMode ? "rgba(250, 204, 21, 0.3)" : "#fde047" }]}>
                    <Star size={14} color="#eab308" fill="#eab308" />
                  </View>
                </View>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
                  <Text style={[styles.statValue, { color: colors.textPrimary }]}>{avgRating}</Text>
                  <Text style={{ fontSize: 14, color: colors.textMuted, fontWeight: "600" }}>/ 5.0</Text>
                </View>
                <Text style={[styles.statSubtitle, { color: colors.textMuted }]}>
                  Berdasarkan rating kepuasan tiket yang telah selesai
                </Text>
              </View>
            </View>

            {/* 4. Table Card Section Header & Toolbar (table-card-section) */}
            <View style={[styles.tableCardHeader, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
              <Text style={[styles.tableCardTitle, { color: colors.textPrimary }]}>
                Antrean & Histori Kendala IT
              </Text>
              <Text style={[styles.tableCardDesc, { color: colors.textMuted }]}>
                Daftar pelaporan gangguan perangkat keras, jaringan, dan sistem aplikasi kampus.
              </Text>

              {/* Search Toolbar */}
              <View style={styles.tableToolbar}>
                <View style={[styles.searchFieldWrapper, { borderColor: colors.borderInput, backgroundColor: colors.cardBg }]}>
                  <Search size={14} color="#94a3b8" style={styles.searchIcon} />
                  <TextInput
                    style={[styles.searchInput, { color: colors.textPrimary }]}
                    placeholder="Cari ID tiket, judul, pelapor, atau teknisi..."
                    placeholderTextColor={isDarkMode ? "#64748b" : "#94a3b8"}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                  {searchQuery ? (
                    <Pressable hitSlop={8} onPress={() => setSearchQuery("")}>
                      <X size={14} color={colors.textMuted} />
                    </Pressable>
                  ) : null}
                </View>

                {/* Filter Pills: Status */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                  {STATUS_FILTERS.map((s) => {
                    const isSelected = filterStatus === s.value;
                    return (
                      <Pressable
                        key={s.value}
                        hitSlop={8}
                        onPress={() => setFilterStatus(s.value)}
                        style={[
                          styles.filterPill,
                          {
                            borderColor: isSelected ? colors.primary : colors.border,
                            backgroundColor: isSelected ? (isDarkMode ? "rgba(250, 204, 21, 0.15)" : "#eff6ff") : colors.cardBg
                          }
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterPillText,
                            { color: isSelected ? (isDarkMode ? "#facc15" : "#2563eb") : colors.textSecondary },
                            isSelected && { fontWeight: "700" }
                          ]}
                        >
                          {s.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {/* Filter Pills: Kategori */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                  {["ALL", ...TICKET_CATEGORIES].map((c) => {
                    const isSelected = filterCategory === c;
                    return (
                      <Pressable
                        key={c}
                        hitSlop={8}
                        onPress={() => setFilterCategory(c)}
                        style={[
                          styles.filterPillSmall,
                          {
                            borderColor: isSelected ? colors.textPrimary : colors.border,
                            backgroundColor: isSelected ? colors.textPrimary : colors.cardBg
                          }
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterPillSmallText,
                            { color: isSelected ? colors.cardBg : colors.textSecondary },
                            isSelected && { fontWeight: "700" }
                          ]}
                        >
                          {c === "ALL" ? "Semua Kategori" : c}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
            <Inbox size={32} color="#94a3b8" style={{ marginBottom: 8 }} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Tidak Ada Tiket Ditemukan</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Tidak ada catatan keluhan yang cocok dengan kriteria pencarian atau filter aktif.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            hitSlop={8}
            onPress={() => router.push(`/ticket/${item.id}`)}
            style={({ pressed }) => [
              styles.dataRowCard,
              { backgroundColor: colors.cardBg, borderColor: colors.border },
              pressed && { opacity: 0.85 }
            ]}
          >
            {/* Top Row: Ticket ID Code & Badges */}
            <View style={styles.rowTop}>
              <View style={[styles.ticketIdCode, { backgroundColor: colors.codeBadgeBg, borderColor: colors.border }]}>
                <Text style={[styles.ticketIdText, { color: colors.codeBadgeText }]}>#{item.id}</Text>
              </View>

              <View style={styles.badgeGroup}>
                {/* Priority Badge */}
                <View style={[styles.badge, getPriorityStyle(item.priority, colors)]}>
                  <Text style={[styles.badgeText, getPriorityTextStyle(item.priority, colors)]}>
                    {item.priority || "MEDIUM"}
                  </Text>
                </View>

                {/* Status Badge */}
                <View style={[styles.badge, getStatusStyle(item.status, colors)]}>
                  <Text style={[styles.badgeText, getStatusTextStyle(item.status, colors)]}>
                    {item.status || "OPEN"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Title */}
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>

            {/* Requester & Date */}
            <View style={styles.reporterDateRow}>
              <View style={styles.metaInline}>
                <UserIcon size={12} color="#64748b" style={{ marginRight: 3 }} />
                <Text style={[styles.rowReporter, { color: colors.textMuted }]}>{item.authorName || "Mahasiswa"}</Text>
              </View>
              <Text style={{ color: colors.borderInput }}>•</Text>
              <View style={styles.metaInline}>
                <Calendar size={12} color="#64748b" style={{ marginRight: 3 }} />
                <Text style={[styles.rowReporter, { color: colors.textMuted }]}>{item.createdAt}</Text>
              </View>
            </View>

            {/* Category & Specialist Box */}
            <View style={[styles.rowMetaBox, { backgroundColor: isDarkMode ? "#161f30" : "#f8fafc", borderColor: colors.border }]}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.metaLabel, { color: colors.textMuted }]}>Kategori: {item.category}</Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Wrench size={11} color={colors.primary} style={{ marginRight: 4 }} />
                  <Text style={[styles.metaTech, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.assignedTo || "Auto-Assign"} ({item.assignedRole || "IT Support"})
                  </Text>
                </View>
              </View>
              <View style={styles.slaTag}>
                <Clock size={11} color={colors.textMuted} style={{ marginRight: 3 }} />
                <Text style={styles.slaTagText}>{item.estimatedSla || "24 Jam"}</Text>
              </View>
            </View>

            {/* CSAT Rating Preview (If Resolved) */}
            {item.rating && item.rating > 0 ? (
              <View style={[styles.rowFeedbackBox, { borderTopColor: colors.borderLight }]}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={11}
                      fill={s <= item.rating ? "#eab308" : "none"}
                      color={s <= item.rating ? "#eab308" : "#cbd5e1"}
                    />
                  ))}
                  <Text style={{ fontSize: 11, fontWeight: "700", color: "#eab308", marginLeft: 4 }}>
                    {item.rating}.0
                  </Text>
                </View>
                <Text style={[styles.feedbackSnippet, { color: colors.textSecondary }]} numberOfLines={1}>
                  "{item.feedbackText || "Layanan memuaskan."}"
                </Text>
              </View>
            ) : null}
          </Pressable>
        )}
      />
    </View>
  );
}

function getStatusStyle(status, colors) {
  switch ((status || "").toUpperCase()) {
    case "RESOLVED":
      return { backgroundColor: colors.statusResolvedBg };
    case "IN_PROGRESS":
      return { backgroundColor: colors.statusProgressBg };
    default:
      return { backgroundColor: colors.statusOpenBg };
  }
}

function getStatusTextStyle(status, colors) {
  switch ((status || "").toUpperCase()) {
    case "RESOLVED":
      return { color: colors.statusResolvedText };
    case "IN_PROGRESS":
      return { color: colors.statusProgressText };
    default:
      return { color: colors.statusOpenText };
  }
}

function getPriorityStyle(priority, colors) {
  switch ((priority || "").toUpperCase()) {
    case "URGENT":
      return { backgroundColor: colors.priorityUrgentBg };
    case "HIGH":
      return { backgroundColor: colors.priorityHighBg };
    case "LOW":
      return { backgroundColor: colors.priorityLowBg };
    default:
      return { backgroundColor: colors.priorityMediumBg };
  }
}

function getPriorityTextStyle(priority, colors) {
  switch ((priority || "").toUpperCase()) {
    case "URGENT":
      return { color: colors.priorityUrgentText };
    case "HIGH":
      return { color: colors.priorityHighText };
    case "LOW":
      return { color: colors.priorityLowText };
    default:
      return { color: colors.priorityMediumText };
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  container: {
    padding: 14
  },
  pageHeaderBlock: {
    marginBottom: 20
  },
  headerMeta: {
    marginBottom: 12
  },
  pageHeading: {
    fontFamily: fonts.sans,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 4
  },
  pageSubheading: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18
  },
  headerActions: {
    flexDirection: "row",
    gap: 8
  },
  btnActionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: "center"
  },
  btnActionPrimaryText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700"
  },
  btnActionSecondary: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: "center"
  },
  btnActionSecondaryText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20
  },
  statCard: {
    width: "48.2%",
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    shadowColor: "rgba(15, 23, 42, 0.04)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1
  },
  statCardFull: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    shadowColor: "rgba(15, 23, 42, 0.04)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1
  },
  statCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8
  },
  statTitle: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  },
  statIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  statValue: {
    fontFamily: fonts.sans,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 2
  },
  statSubtitle: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 14
  },

  // Table Card Header & Toolbar
  tableCardHeader: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12
  },
  tableCardTitle: {
    fontFamily: fonts.sans,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 3
  },
  tableCardDesc: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12
  },
  tableToolbar: {
    gap: 10
  },
  searchFieldWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    height: 38
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    fontFamily: fonts.sans,
    flex: 1,
    fontSize: 12.5,
    height: "100%",
    paddingVertical: 0
  },
  filterScroll: {
    gap: 6
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1
  },
  filterPillText: {
    fontFamily: fonts.sans,
    fontSize: 11.5,
    fontWeight: "600"
  },
  filterPillSmall: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1
  },
  filterPillSmallText: {
    fontFamily: fonts.sans,
    fontSize: 11
  },

  // Data Row Cards
  dataRowCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    shadowColor: "rgba(15, 23, 42, 0.03)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 2,
    elevation: 1
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8
  },
  ticketIdCode: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  ticketIdText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: "700"
  },
  badgeGroup: {
    flexDirection: "row",
    gap: 6
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4
  },
  badgeText: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3
  },
  rowTitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 19,
    marginBottom: 4
  },
  reporterDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10
  },
  metaInline: {
    flexDirection: "row",
    alignItems: "center"
  },
  rowReporter: {
    fontFamily: fonts.sans,
    fontSize: 11.5
  },
  rowMetaBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 9,
    borderRadius: 6,
    borderWidth: 1
  },
  metaLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: "600"
  },
  metaTech: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: "600"
  },
  slaTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.04)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  slaTagText: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    fontWeight: "600",
    color: "#475569"
  },
  rowFeedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1
  },
  feedbackSnippet: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontStyle: "italic",
    flex: 1,
    marginLeft: 8,
    textAlign: "right"
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 24,
    alignItems: "center"
  },
  emptyTitle: {
    fontFamily: fonts.sans,
    fontSize: 14.5,
    fontWeight: "700",
    marginBottom: 4
  },
  emptySubtitle: {
    fontFamily: fonts.sans,
    fontSize: 12,
    textAlign: "center"
  }
});
