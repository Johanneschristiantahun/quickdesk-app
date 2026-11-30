// mobile/app/faq.js
// Layar pusat bantuan mandiri (FAQ) mobile dengan pencarian langsung dan filter kategori.

import { useState, useEffect } from "react";
import {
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
  Search,
  Wifi,
  Monitor,
  KeyRound,
  FileCode,
  Database,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  HelpCircle,
  ChevronRight
} from "lucide-react-native";
import { FAQ_ITEMS, TICKET_CATEGORIES } from "../data/mockData";
import { getUser, clearSession } from "../lib/session";
import { lightTheme, darkTheme, fonts } from "../theme";
import WebNavbar from "../components/WebNavbar";

// [Pemilih Ikon Kategori FAQ]
// Mengembalikan komponen ikon Lucide yang sesuai dengan nama kategori kendala.
const getCategoryIcon = (cat, color) => {
  switch (cat) {
    case "Network":
      return <Wifi size={13} color={color} style={{ marginRight: 5 }} />;
    case "Hardware":
      return <Monitor size={13} color={color} style={{ marginRight: 5 }} />;
    case "Access & Account":
      return <KeyRound size={13} color={color} style={{ marginRight: 5 }} />;
    case "Software":
      return <FileCode size={13} color={color} style={{ marginRight: 5 }} />;
    case "Database":
      return <Database size={13} color={color} style={{ marginRight: 5 }} />;
    default:
      return <HelpCircle size={13} color={color} style={{ marginRight: 5 }} />;
  }
};

// [Layar Pusat Bantuan FAQ Mobile]
// Menyediakan accordion panduan perbaikan mandiri sebelum pengguna membuat tiket keluhan.
export default function FAQScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const colors = isDarkMode ? darkTheme : lightTheme;

  const [currentUser, setCurrentUser] = useState({
    username: "johannes",
    name: "Johannes Christian Tahun",
    role: "user"
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [expandedFaqId, setExpandedFaqId] = useState("faq_1"); // Default open first FAQ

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

  // Filter FAQ items
  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchCat =
      selectedCategory === "ALL" ||
      item.category.toLowerCase() === selectedCategory.toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchQuery =
      item.question.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.steps.some((s) => s.toLowerCase().includes(query));

    return matchCat && matchQuery;
  });

  const toggleAccordion = (id) => {
    setExpandedFaqId((prev) => (prev === id ? null : id));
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
          <ChevronRight size={12} color={colors.borderInput} />
          <Text style={[styles.breadcrumbCurrent, { color: colors.textPrimary }]}>
            Pusat Bantuan (FAQ)
          </Text>
        </View>

        {/* 3. Hero Header FAQ (faq-hero-block) */}
        <View
          style={[
            styles.heroBlock,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          <Text
            style={[
              styles.heroEyebrow,
              { color: isDarkMode ? "#facc15" : "#2563eb" }
            ]}
          >
            KNOWLEDGE BASE IT KAMPUS
          </Text>
          <Text style={[styles.heroHeading, { color: colors.textPrimary }]}>
            Pusat Solusi Mandiri & Bantuan Teknis
          </Text>
          <Text style={[styles.heroSubheading, { color: colors.textMuted }]}>
            Temukan panduan penanganan mandiri untuk kendala umum Wi-Fi, proyektor, akun SSO, dan software laboratorium sebelum mengajukan tiket ke teknisi.
          </Text>

          {/* Search Bar Input (faq-search-wrapper) */}
          <View
            style={[
              styles.searchWrapper,
              {
                borderColor: colors.borderInput,
                backgroundColor: isDarkMode ? "#161f30" : "#ffffff"
              }
            ]}
          >
            <Search size={14} color="#94a3b8" style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Cari solusi kendala (contoh: Wi-Fi RTO, proyektor no signal, reset password)..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* 4. Category Filter Tabs (Horizontal Scroll) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryScrollContent}
        >
          {/* Tab: Semua Solusi */}
          <Pressable
            onPress={() => setSelectedCategory("ALL")}
            style={[
              styles.catTab,
              {
                backgroundColor:
                  selectedCategory === "ALL"
                    ? colors.primary
                    : isDarkMode
                    ? "#1e293b"
                    : "#ffffff",
                borderColor:
                  selectedCategory === "ALL" ? colors.primary : colors.border
              }
            ]}
          >
            <Text
              style={[
                styles.catTabText,
                {
                  color:
                    selectedCategory === "ALL"
                      ? colors.primaryText
                      : colors.textSecondary,
                  fontWeight: selectedCategory === "ALL" ? "700" : "500"
                }
              ]}
            >
              Semua Solusi ({FAQ_ITEMS.length})
            </Text>
          </Pressable>

          {/* Category Tabs */}
          {TICKET_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = FAQ_ITEMS.filter((f) => f.category === cat).length;
            const tabColor = isSelected ? colors.primaryText : colors.textSecondary;

            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.catTab,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : isDarkMode
                      ? "#1e293b"
                      : "#ffffff",
                    borderColor: isSelected ? colors.primary : colors.border
                  }
                ]}
              >
                {getCategoryIcon(cat, tabColor)}
                <Text
                  style={[
                    styles.catTabText,
                    {
                      color: tabColor,
                      fontWeight: isSelected ? "700" : "500"
                    }
                  ]}
                >
                  {cat} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 5. Accordion FAQ List (faq-accordion-list) */}
        <View style={styles.faqList}>
          {filteredFaqs.length === 0 ? (
            <View
              style={[
                styles.emptyBox,
                { backgroundColor: colors.cardBg, borderColor: colors.border }
              ]}
            >
              <HelpCircle size={32} color="#94a3b8" style={{ marginBottom: 8 }} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Solusi Tidak Ditemukan
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
                Tidak ada panduan yang cocok dengan kata kunci "{searchQuery}".
                Silakan ajukan tiket langsung ke tim IT Support kami.
              </Text>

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
                <PlusCircle size={14} color={colors.primaryText} style={{ marginRight: 6 }} />
                <Text
                  style={[
                    styles.btnActionPrimaryText,
                    { color: colors.primaryText }
                  ]}
                >
                  + Ajukan Tiket ke Teknisi
                </Text>
              </Pressable>
            </View>
          ) : (
            filteredFaqs.map((faq) => {
              const isExpanded = expandedFaqId === faq.id;
              return (
                <View
                  key={faq.id}
                  style={[
                    styles.faqCard,
                    {
                      backgroundColor: colors.cardBg,
                      borderColor: colors.border
                    }
                  ]}
                >
                  {/* Header Row */}
                  <Pressable
                    onPress={() => toggleAccordion(faq.id)}
                    style={styles.faqHeader}
                  >
                    <View style={styles.faqHeaderContent}>
                      <View style={styles.faqBadgeRow}>
                        <View
                          style={[
                            styles.categoryBadge,
                            {
                              backgroundColor: isDarkMode
                                ? "rgba(250, 204, 21, 0.15)"
                                : "#eff6ff",
                              borderColor: isDarkMode
                                ? "rgba(250, 204, 21, 0.3)"
                                : "#dbeafe"
                            }
                          ]}
                        >
                          <Text
                            style={[
                              styles.categoryBadgeText,
                              {
                                color: isDarkMode ? "#facc15" : "#2563eb"
                              }
                            ]}
                          >
                            {faq.category}
                          </Text>
                        </View>
                      </View>

                      <Text
                        style={[
                          styles.faqQuestion,
                          { color: colors.textPrimary }
                        ]}
                      >
                        {faq.question}
                      </Text>
                    </View>

                    {isExpanded ? (
                      <ChevronUp size={16} color={colors.textMuted} />
                    ) : (
                      <ChevronDown size={16} color={colors.textMuted} />
                    )}
                  </Pressable>

                  {/* Body Details (When expanded) */}
                  {isExpanded ? (
                    <View
                      style={[
                        styles.faqBody,
                        { borderTopColor: colors.border }
                      ]}
                    >
                      <Text
                        style={[
                          styles.faqSummary,
                          { color: colors.textSecondary }
                        ]}
                      >
                        {faq.summary}
                      </Text>

                      <View
                        style={[
                          styles.stepsBox,
                          {
                            backgroundColor: isDarkMode ? "#161f30" : "#f8fafc",
                            borderColor: colors.border
                          }
                        ]}
                      >
                        <Text
                          style={[
                            styles.stepsBoxTitle,
                            { color: colors.textPrimary }
                          ]}
                        >
                          Langkah Penyelesaian Mandiri:
                        </Text>
                        {faq.steps.map((step, idx) => (
                          <View key={idx} style={styles.stepItemRow}>
                            <Text
                              style={[
                                styles.stepNumber,
                                {
                                  color: isDarkMode ? "#facc15" : "#2563eb"
                                }
                              ]}
                            >
                              {idx + 1}.
                            </Text>
                            <Text
                              style={[
                                styles.stepItemText,
                                { color: colors.textSecondary }
                              ]}
                            >
                              {step}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </View>
              );
            })
          )}
        </View>

        {/* 6. Escalation Card at Bottom */}
        <View
          style={[
            styles.escalationCard,
            {
              backgroundColor: colors.cardBg,
              borderColor: colors.border
            }
          ]}
        >
          <View style={styles.escalationLeft}>
            <Text
              style={[
                styles.escalationTitle,
                { color: colors.textPrimary }
              ]}
            >
              Kendala Anda belum terselesaikan?
            </Text>
            <Text
              style={[
                styles.escalationDesc,
                { color: colors.textMuted }
              ]}
            >
              Tim IT Support Kampus siap menangani laporan gangguan teknis Anda.
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/create-ticket")}
            style={[
              styles.btnActionPrimary,
              {
                backgroundColor: colors.primary,
                borderColor: colors.primary,
                marginTop: 10
              }
            ]}
          >
            <PlusCircle size={14} color={colors.primaryText} style={{ marginRight: 6 }} />
            <Text
              style={[
                styles.btnActionPrimaryText,
                { color: colors.primaryText }
              ]}
            >
              + Ajukan Tiket Sekarang
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  container: {
    padding: 16
  },
  breadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14
  },
  breadcrumbLink: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "500"
  },
  breadcrumbCurrent: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "600"
  },
  heroBlock: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 18,
    marginBottom: 16
  },
  heroEyebrow: {
    fontFamily: fonts.sans,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 4
  },
  heroHeading: {
    fontFamily: fonts.sans,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.2,
    marginBottom: 6
  },
  heroSubheading: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 14
  },
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 42
  },
  searchIcon: {
    marginRight: 8
  },
  searchInput: {
    fontFamily: fonts.sans,
    flex: 1,
    fontSize: 13,
    height: "100%",
    paddingVertical: 0
  },
  categoryScroll: {
    marginBottom: 16
  },
  categoryScrollContent: {
    gap: 8
  },
  catTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1
  },
  catTabText: {
    fontFamily: fonts.sans,
    fontSize: 12
  },
  faqList: {
    gap: 10
  },
  faqCard: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden"
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14
  },
  faqHeaderContent: {
    flex: 1,
    paddingRight: 12
  },
  faqBadgeRow: {
    flexDirection: "row",
    marginBottom: 6
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1
  },
  categoryBadgeText: {
    fontFamily: fonts.sans,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.2
  },
  faqQuestion: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 19
  },
  faqBody: {
    borderTopWidth: 1,
    padding: 14
  },
  faqSummary: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12
  },
  stepsBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12
  },
  stepsBoxTitle: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8
  },
  stepItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6
  },
  stepNumber: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    fontWeight: "700",
    marginRight: 6,
    width: 18
  },
  stepItemText: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    lineHeight: 18
  },
  emptyBox: {
    alignItems: "center",
    padding: 24,
    borderRadius: 8,
    borderWidth: 1
  },
  emptyTitle: {
    fontFamily: fonts.sans,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4
  },
  emptySubtitle: {
    fontFamily: fonts.sans,
    fontSize: 12.5,
    textAlign: "center",
    lineHeight: 18
  },
  btnActionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1
  },
  btnActionPrimaryText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: "700"
  },
  escalationCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginTop: 18
  },
  escalationLeft: {
    marginBottom: 4
  },
  escalationTitle: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4
  },
  escalationDesc: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17
  }
});
