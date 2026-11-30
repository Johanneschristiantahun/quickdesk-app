// mobile/components/WebNavbar.js
// Bilah navigasi atas aplikasi mobile dengan menu drawer, toggle tema, dan informasi role pengguna.

import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useRouter, usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Server,
  Sun,
  Moon,
  Menu,
  X,
  LayoutDashboard,
  PlusCircle,
  ListFilter,
  BookOpen,
  LogOut,
  User,
  ShieldCheck
} from "lucide-react-native";
import { fonts } from "../theme";

// [Komponen Navbar Mobile]
// Menyesuaikan tata letak navigasi atas mobile sesuai ukuran layar dan hak akses pengguna.
export default function WebNavbar({
  currentUser,
  isAdmin = false,
  isDarkMode = false,
  onToggleTheme,
  onLogout
}) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const [menuOpen, setMenuOpen] = useState(false);

  // Dynamic colors based on isDarkMode
  const bg = isDarkMode ? "#1e293b" : "#ffffff";
  const border = isDarkMode ? "#334155" : "#e2e8f0";
  const textPrimary = isDarkMode ? "#f8fafc" : "#0f172a";
  const textSecondary = isDarkMode ? "#94a3b8" : "#64748b";
  const brandIconBg = isDarkMode ? "#facc15" : "#2563eb";
  const brandIconColor = isDarkMode ? "#0f172a" : "#ffffff";
  const brandColor = isDarkMode ? "#facc15" : "#2563eb";

  const navItems = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    ...(!isAdmin ? [{ label: "Buat Tiket", path: "/create-ticket", icon: PlusCircle }] : []),
    { label: isAdmin ? "Semua Tiket" : "Tiket Saya", path: "/my-tickets", icon: ListFilter },
    { label: "Pusat Bantuan", path: "/faq", icon: BookOpen }
  ];

  return (
    <View style={[styles.headerWrapper, { backgroundColor: bg, borderBottomColor: border, paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.headerContainer}>
        {/* 1. Brand Logo */}
        <Pressable
          hitSlop={8}
          onPress={() => router.push("/")}
          style={styles.brandLogo}
        >
          <View style={[styles.brandIconBox, { backgroundColor: brandIconBg }]}>
            <Server size={17} color={brandIconColor} strokeWidth={2.2} />
          </View>
          <View style={styles.brandTextBlock}>
            <Text style={[styles.brandName, { color: textPrimary }]}>QuickDesk</Text>
            <Text style={[styles.brandSub, { color: textSecondary }]}>IT Helpdesk Portal</Text>
          </View>
        </Pressable>

        {/* 2. User & Actions Block */}
        <View style={styles.headerRight}>
          {/* Theme Toggle Button */}
          <Pressable
            hitSlop={8}
            onPress={onToggleTheme}
            style={[styles.themeBtn, { borderColor: border, backgroundColor: isDarkMode ? "#0f172a" : "#f8fafc" }]}
            accessibilityLabel="Ganti Tema"
          >
            {isDarkMode ? (
              <Sun size={15} color="#facc15" strokeWidth={2} />
            ) : (
              <Moon size={15} color="#475569" strokeWidth={2} />
            )}
          </Pressable>

          {/* User Role Pill */}
          <View style={styles.userInfoBox}>
            <Text style={[styles.userNameText, { color: textPrimary }]} numberOfLines={1}>
              {currentUser?.name ? currentUser.name.split(" ")[0] : "Johannes"}
            </Text>
            <View style={[styles.rolePill, isAdmin ? styles.roleAdmin : styles.roleUser]}>
              {isAdmin ? (
                <ShieldCheck size={10} color="#dc2626" strokeWidth={2.5} style={{ marginRight: 3 }} />
              ) : (
                <User size={10} color="#2563eb" strokeWidth={2.5} style={{ marginRight: 3 }} />
              )}
              <Text style={[styles.rolePillText, isAdmin ? styles.roleAdminText : styles.roleUserText]}>
                {isAdmin ? "IT ADMIN" : "MAHASISWA"}
              </Text>
            </View>
          </View>

          {/* Menu Toggle Button */}
          <Pressable
            hitSlop={8}
            onPress={() => setMenuOpen((prev) => !prev)}
            style={[styles.menuToggleBtn, { borderColor: border, backgroundColor: isDarkMode ? "#0f172a" : "#f8fafc" }]}
          >
            {menuOpen ? (
              <X size={17} color={textPrimary} strokeWidth={2.2} />
            ) : (
              <Menu size={17} color={textPrimary} strokeWidth={2.2} />
            )}
          </Pressable>
        </View>
      </View>

      {/* 3. Mobile Navigation Dropdown Menu (If Opened) */}
      {menuOpen ? (
        <View style={[styles.navDropdown, { backgroundColor: bg, borderTopColor: border }]}>
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            const ItemIcon = item.icon;
            const iconColor = isActive ? brandColor : textSecondary;

            return (
              <Pressable
                key={item.path}
                onPress={() => {
                  setMenuOpen(false);
                  router.push(item.path);
                }}
                style={[
                  styles.navDropdownItem,
                  isActive && { backgroundColor: isDarkMode ? "rgba(250, 204, 21, 0.1)" : "#eff6ff" }
                ]}
              >
                <ItemIcon size={16} color={iconColor} strokeWidth={2} style={{ marginRight: 10 }} />
                <Text
                  style={[
                    styles.navDropdownText,
                    { color: isActive ? brandColor : textPrimary },
                    isActive && { fontWeight: "700" }
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => {
              setMenuOpen(false);
              if (onLogout) onLogout();
              router.push("/login");
            }}
            style={[styles.navDropdownItem, styles.logoutItem, { borderTopColor: border }]}
          >
            <LogOut size={15} color="#ef4444" strokeWidth={2} style={{ marginRight: 10 }} />
            <Text style={styles.logoutText}>Keluar / Ganti Akun</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrapper: {
    borderBottomWidth: 1,
    zIndex: 100
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  brandLogo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  brandIconBox: {
    width: 34,
    height: 34,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center"
  },
  brandTextBlock: {
    flexDirection: "column"
  },
  brandName: {
    fontFamily: fonts.sans,
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
    lineHeight: 18
  },
  brandSub: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    fontWeight: "500",
    marginTop: 1
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  themeBtn: {
    width: 34,
    height: 34,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  userInfoBox: {
    alignItems: "flex-end"
  },
  userNameText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    fontWeight: "700",
    maxWidth: 90
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 2
  },
  roleUser: {
    backgroundColor: "#eff6ff"
  },
  roleAdmin: {
    backgroundColor: "#fee2e2"
  },
  rolePillText: {
    fontFamily: fonts.sans,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.2
  },
  roleUserText: {
    color: "#2563eb"
  },
  roleAdminText: {
    color: "#dc2626"
  },
  menuToggleBtn: {
    width: 34,
    height: 34,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  navDropdown: {
    borderTopWidth: 1,
    paddingVertical: 4
  },
  navDropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 18
  },
  navDropdownText: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    fontWeight: "500"
  },
  logoutItem: {
    borderTopWidth: 1,
    marginTop: 2
  },
  logoutText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    fontWeight: "600",
    color: "#ef4444"
  }
});
