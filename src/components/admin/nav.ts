import { ChartColumn, FileText, LayoutDashboard, LayoutGrid, Megaphone, MessageSquareText, Package, Settings, ShoppingBag, Tag, User, Wallet } from "lucide-react";

export const NAV = [
  { key: "dashboard", href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { key: "orders", href: "/admin/orders", label: "Orders", Icon: ShoppingBag },
  { key: "products", href: "/admin/products", label: "Products", Icon: Package },
  { key: "finance", href: "/admin/finance", label: "Finance", Icon: Wallet },
  { key: "categories", href: "/admin/categories", label: "Categories", Icon: LayoutGrid },
  { key: "customers", href: "/admin/customers", label: "Customers", Icon: User },
  { key: "coupons", href: "/admin/coupons", label: "Coupons", Icon: Tag },
  { key: "reviews", href: "/admin/reviews", label: "Reviews", Icon: MessageSquareText },
  { key: "analytics", href: "/admin/analytics", label: "Analytics", Icon: ChartColumn },
  { key: "marketing", href: "/admin/marketing", label: "Marketing", Icon: Megaphone },
  { key: "pages", href: "/admin/pages", label: "Pages", Icon: FileText },
  { key: "settings", href: "/admin/settings", label: "Settings", Icon: Settings },
] as const;
