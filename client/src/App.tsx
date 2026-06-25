import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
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
import CustomerAccount from "./pages/CustomerAccount";
import StaffLogin from "./pages/staff/StaffLogin";
import StaffPortal from "./pages/staff/StaffPortal";

function Router() {
  return (
    <Switch>
      {/* Storefront */}
      <Route path="/" component={Home} />
      <Route path="/san-pham" component={ProductsPage} />
      <Route path="/san-pham/:slug" component={ProductDetail} />
      <Route path="/gio-hang" component={CartPage} />
      <Route path="/thanh-toan" component={CheckoutPage} />
      <Route path="/dat-hang-thanh-cong/:code" component={OrderSuccess} />
      <Route path="/tra-cuu-don-hang" component={OrderLookup} />
      <Route path="/dang-nhap" component={CustomerLogin} />
      <Route path="/tai-khoan" component={CustomerAccount} />
      <Route path="/bai-viet/:slug" component={PostPage} />
      <Route path="/nhan-vien/dang-nhap" component={StaffLogin} />
      <Route path="/nhan-vien/portal" component={StaffPortal} />

      {/* Admin */}
      <Route path="/admin" component={() => <AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route path="/admin/san-pham" component={() => <AdminLayout><AdminProducts /></AdminLayout>} />
      <Route path="/admin/don-hang" component={() => <AdminLayout><AdminOrders /></AdminLayout>} />
      <Route path="/admin/khach-hang" component={() => <AdminLayout><AdminCustomers /></AdminLayout>} />
      <Route path="/admin/khuyen-mai" component={() => <AdminLayout><AdminPromotions /></AdminLayout>} />
      <Route path="/admin/nhan-vien" component={() => <AdminLayout><AdminStaff /></AdminLayout>} />
      <Route path="/admin/cai-dat" component={() => <AdminLayout><AdminSettings /></AdminLayout>} />
      <Route path="/admin/danh-muc" component={() => <AdminLayout><AdminCatalog /></AdminLayout>} />
      <Route path="/admin/danh-gia" component={() => <AdminLayout><AdminReviews /></AdminLayout>} />
      <Route path="/admin/bai-viet" component={() => <AdminLayout><AdminBlog /></AdminLayout>} />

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
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
