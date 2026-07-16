import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  ArrowDownToLine, ArrowUpFromLine, Bell, Crown, Gift, History, LayoutDashboard,
  LifeBuoy, Megaphone, PiggyBank, Settings, TrendingUp, UserCog, Users, Wallet,
} from "lucide-react";
import { AuthProvider, RequireAdmin, RequireUser } from "./lib/auth";
import { DashboardLayout, PublicLayout, NavItem } from "./components/layouts";
import {
  AboutPage, ContactPage, HomePage, PlansPage, PrivacyPage, ReferralPublicPage,
  TermsPage, VipPublicPage,
} from "./pages/public";
import { ForgotPage, LoginPage, RegisterPage } from "./pages/auth";
import {
  UserDeposit, UserHome, UserNotifications, UserPlans, UserProfile,
  UserReferral, UserSupport, UserTransactions, UserVip, UserWallet, UserWithdraw,
} from "./pages/user";
import {
  AdminDeposits, AdminHome, AdminNotifications, AdminPlans, AdminProfitLoss,
  AdminReferrals, AdminSettings, AdminSupport, AdminTransactions, AdminUserDetail,
  AdminUsers, AdminVip, AdminWithdrawals,
} from "./pages/admin";

const userNav: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: <LayoutDashboard size={17} /> },
  { to: "/dashboard/wallet", label: "Wallet", icon: <Wallet size={17} /> },
  { to: "/dashboard/deposit", label: "Deposit", icon: <ArrowDownToLine size={17} /> },
  { to: "/dashboard/withdraw", label: "Withdraw", icon: <ArrowUpFromLine size={17} /> },
  { to: "/dashboard/transactions", label: "Transactions", icon: <History size={17} /> },
  { to: "/dashboard/plans", label: "Investment Plans", icon: <PiggyBank size={17} /> },
  { to: "/dashboard/vip", label: "VIP Membership", icon: <Crown size={17} /> },
  { to: "/dashboard/referral", label: "Referral & Team", icon: <Gift size={17} /> },
  { to: "/dashboard/support", label: "Support", icon: <LifeBuoy size={17} /> },
  { to: "/dashboard/notifications", label: "Notifications", icon: <Bell size={17} /> },
  { to: "/dashboard/profile", label: "Profile Settings", icon: <UserCog size={17} /> },
];

const adminNav: NavItem[] = [
  { to: "/admin", label: "Analytics", icon: <LayoutDashboard size={17} /> },
  { to: "/admin/users", label: "Users", icon: <Users size={17} /> },
  { to: "/admin/deposits", label: "Deposits", icon: <ArrowDownToLine size={17} /> },
  { to: "/admin/withdrawals", label: "Withdrawals", icon: <ArrowUpFromLine size={17} /> },
  { to: "/admin/profit-loss", label: "Profit / Loss", icon: <TrendingUp size={17} /> },
  { to: "/admin/transactions", label: "Transactions", icon: <History size={17} /> },
  { to: "/admin/plans", label: "Investment Plans", icon: <PiggyBank size={17} /> },
  { to: "/admin/vip", label: "VIP Tiers", icon: <Crown size={17} /> },
  { to: "/admin/referrals", label: "Referrals", icon: <Gift size={17} /> },
  { to: "/admin/support", label: "Support Tickets", icon: <LifeBuoy size={17} /> },
  { to: "/admin/notifications", label: "Announcements", icon: <Megaphone size={17} /> },
  { to: "/admin/settings", label: "Settings", icon: <Settings size={17} /> },
];

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* -------- Public website -------- */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/plans" element={<PlansPage />} />
            <Route path="/vip" element={<VipPublicPage />} />
            <Route path="/referral" element={<ReferralPublicPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
          </Route>

          {/* -------- Auth -------- */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPage />} />

          {/* -------- User dashboard (role: user) -------- */}
          <Route path="/dashboard" element={<RequireUser><DashboardLayout items={userNav} title="Client Dashboard" /></RequireUser>}>
            <Route index element={<UserHome />} />
            <Route path="wallet" element={<UserWallet />} />
            <Route path="deposit" element={<UserDeposit />} />
            <Route path="withdraw" element={<UserWithdraw />} />
            <Route path="transactions" element={<UserTransactions />} />
            <Route path="plans" element={<UserPlans />} />
            <Route path="vip" element={<UserVip />} />
            <Route path="referral" element={<UserReferral />} />
            <Route path="support" element={<UserSupport />} />
            <Route path="notifications" element={<UserNotifications />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>

          {/* -------- Admin dashboard (role: admin) -------- */}
          <Route path="/admin" element={<RequireAdmin><DashboardLayout items={adminNav} title="Admin Control Panel" isAdmin /></RequireAdmin>}>
            <Route index element={<AdminHome />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/:id" element={<AdminUserDetail />} />
            <Route path="deposits" element={<AdminDeposits />} />
            <Route path="withdrawals" element={<AdminWithdrawals />} />
            <Route path="profit-loss" element={<AdminProfitLoss />} />
            <Route path="transactions" element={<AdminTransactions />} />
            <Route path="plans" element={<AdminPlans />} />
            <Route path="vip" element={<AdminVip />} />
            <Route path="referrals" element={<AdminReferrals />} />
            <Route path="support" element={<AdminSupport />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
