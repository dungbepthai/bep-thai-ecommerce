import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import PixelInjector from "./components/PixelInjector";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccess from "./pages/OrderSuccess";
import OrderLookup from "./pages/OrderLookup";
import PostPage from "./pages/PostPage";
import ProductsPage from "./pages/ProductsPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminPromotions from "./pages/admin/AdminPromotions";
import AdminStaff from "./pages/admin/AdminStaff";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCatalog from "./pages/admin/AdminCatalog";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminBlog from "./pages/admin/AdminBlog";
import CustomerLogin from "./pages/CustomerLogin";
import UnifiedLoginPage from "./pages/UnifiedLoginPage";
import CustomerAccount from "./pages/CustomerAccount";
import StaffLogin from "./pages/staff/StaffLogin";
import StaffPortal from "./pages/staff/StaffPortal";
import CrmToday from "./pages/staff/crm/CrmToday";
import CrmLeadDetail from "./pages/staff/crm/CrmLeadDetail";
import CrmManager from "./pages/staff/crm/CrmManager";
import CrmDashboard from "./pages/staff/crm/CrmDashboard";
import AdminLogin from "./pages/admin/AdminLogin";
import PaymentQR from "./pages/PaymentQR";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import AffiliateZaloButton from "./components/AffiliateZaloButton";

// Guard: kiểm tra cookie bt_admin, nếu chưa đăng nhập redirect về /admin/dang-nhap
function AdminGuard({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const adminCookie = (() => {
    try {
      const c = document.cookie.split('; ').find(r => r.startsWith('bt_admin='));
      return c ? JSON.parse(decodeURIComponent(c.split('=')[1])) : null;
    } catch { return null; }
  })();

  if (!adminCookie) {
    setLocation('/admin/dang-nhap');
    return null;
  }
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Storefront */}
      <Route path="/" component={Home} />
      <Route path="/san-pham" component={ProductsPage} />
      <Route path="/san-pham/:slug" component={ProductDetail} />
      <Route path="/gio-hang" component={CartPage} />
      <Route path="/thanh-toan" component={CheckoutPage} />
      <Route path="/thanh-toan/:orderId" component={PaymentQR} />
      <Route path="/dat-hang-thanh-cong/:code" component={OrderSuccess} />
      <Route path="/tra-cuu-don-hang" component={OrderLookup} />
      <Route path="/dang-nhap" component={UnifiedLoginPage} />
      <Route path="/tai-khoan" component={CustomerAccount} />
      <Route path="/bai-viet/:slug" component={PostPage} />
      <Route path="/blog" component={BlogPage} />
      <Route path="/blog/:slug" component={BlogPostPage} />
      <Route path="/nhan-vien/dang-nhap" component={StaffLogin} />
      <Route path="/nhan-vien/portal" component={StaffPortal} />
      <Route path="/nhan-vien/khach-hang" component={CrmToday} />
      <Route path="/nhan-vien/khach-hang/quan-ly" component={CrmManager} />
      <Route path="/nhan-vien/khach-hang/dashboard" component={CrmDashboard} />
      <Route path="/nhan-vien/khach-hang/:id" component={CrmLeadDetail} />

      {/* Admin */}
      <Route path="/admin/dang-nhap" component={AdminLogin} />
      <Route path="/admin" component={() => <AdminGuard><AdminLayout><AdminDashboard /></AdminLayout></AdminGuard>} />
      <Route path="/admin/san-pham" component={() => <AdminGuard><AdminLayout><AdminProducts /></AdminLayout></AdminGuard>} />
      <Route path="/admin/don-hang" component={() => <AdminGuard><AdminLayout><AdminOrders /></AdminLayout></AdminGuard>} />
      <Route path="/admin/khach-hang" component={() => <AdminGuard><AdminLayout><AdminCustomers /></AdminLayout></AdminGuard>} />
      <Route path="/admin/khuyen-mai" component={() => <AdminGuard><AdminLayout><AdminPromotions /></AdminLayout></AdminGuard>} />
      <Route path="/admin/nhan-vien" component={() => <AdminGuard><AdminLayout><AdminStaff /></AdminLayout></AdminGuard>} />
      <Route path="/admin/cai-dat" component={() => <AdminGuard><AdminLayout><AdminSettings /></AdminLayout></AdminGuard>} />
      <Route path="/admin/danh-muc" component={() => <AdminGuard><AdminLayout><AdminCatalog /></AdminLayout></AdminGuard>} />
      <Route path="/admin/danh-gia" component={() => <AdminGuard><AdminLayout><AdminReviews /></AdminLayout></AdminGuard>} />
      <Route path="/admin/bai-viet" component={() => <AdminGuard><AdminLayout><AdminBlog /></AdminLayout></AdminGuard>} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-center" richColors />
          <PixelInjector />
          <AffiliateZaloButton />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
