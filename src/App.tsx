
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MasterLayout } from "@/components/MasterLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ColorThemeProvider } from "@/hooks/useColorTheme";
import { configureAGGridLicense } from "@/lib/ag-grid-config";
import CommercialCollaboration from "./pages/CommercialCollaboration";
import ForecastCollaboration from "./pages/ForecastCollaboration";
import { AdminRoute } from "@/components/AdminRoute";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import DemandForecast from "./pages/DemandForecast";
import DemandWorkbench from "./pages/DemandWorkbench";
import AIMLForecasting from "./pages/AIMLForecasting";
import PromotionManagement from "./pages/PromotionManagement";
import WhatIfScenarios from "./pages/WhatIfScenarios";
import LongRangePlan from "./pages/LongRangePlan";
import RetailForecast from "./pages/RetailForecast";
import Products from "./pages/Products";
import ProductsCatalog from "./pages/ProductsCatalog";
import CustomersCatalog from "./pages/CustomersCatalog";
import InventoryCatalog from "./pages/InventoryCatalog";
import LocationsCatalog from "./pages/LocationsCatalog";
import ProjectedInventory from "./pages/ProjectedInventory";
import SavedSearches from "./pages/SavedSearches";
import CompanyConfig from "./pages/CompanyConfig";
import UserManagement from "./pages/UserManagement";
import UserRoles from "./pages/UserRoles";
import UserAssignments from "./pages/UserAssignments";
import VendorAssignments from "./pages/VendorAssignments";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import PlannerDashboard from "./pages/PlannerDashboard";
import Configuracion from "./pages/Configuracion";
import OrdenesCompra from "./pages/OrdenesCompra";
import AdvancedReports from "./pages/AdvancedReports";
import DashboardGallery from "./pages/DashboardGallery";

import WhatIfAnalysis from "./pages/WhatIfAnalysis";
import InventoryProjections from "./pages/InventoryProjections";
import SupplyWorkbench from "./pages/SupplyWorkbench";
import SupplyNetworkVisualization from "./pages/SupplyNetworkVisualization";
import SellThroughAnalytics from "./pages/SellThroughAnalytics";
import ForecastReconciliation from "./pages/ForecastReconciliation";
import HistoryDataView from "./pages/HistoryDataView";
import KPIDashboard from "./pages/KPIDashboard";
import { DataGrids } from "./components/DataGrid";
import FulfillmentDashboard from "./pages/FulfillmentDashboard";
import ReplenishmentDashboard from "./pages/ReplenishmentDashboard";
import AlertConfiguration from "./pages/AlertConfiguration";
import ActiveAlerts from './pages/ActiveAlerts';
import ExceptionDashboard from './pages/ExceptionDashboard';
import PurchaseOrderParametersPage from './pages/PurchaseOrderParametersPage';
import InventoryPolicyReview from './pages/InventoryPolicyReview';
import ThemeSettings from './pages/ThemeSettings';
import Red from './pages/Red';
import { LaunchLanding } from "./components/features/launches/pages/Landing";
import { LaunchWizard } from "./components/features/launches/pages/Wizard";
import SupplyPlanning from "./components/features/launches/pages/SupplyPlanning";
import LaunchedProducts from "./components/features/launches/pages/LaunchedProducts";
import POAdministration from "./pages/POAdministration";
import SupplyDashboard from "./pages/SupplyDashboard";
import DashboardStudio from "./pages/DashboardStudio";
import MetricsManagement from "./pages/MetricsManagement";
import DimensionsManagement from "./pages/DimensionsManagement";
import InterfaceStatus from "./pages/InterfaceStatus";
import MasterDataProductos from "./pages/MasterDataProductos";
import Inventarios from "./pages/Inventarios";
import TransaccionesVentas from "./pages/TransaccionesVentas";
import OutlierConfiguration from "./pages/OutlierConfiguration";
import { FloatingChatbot } from "./components/FloatingChatbot";
import DynamicProductFilterExample from "./components/filters/DynamicProductFilterExample";



const queryClient = new QueryClient();

// Initialize AG Grid globally
configureAGGridLicense();

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <BrowserRouter future={{ v7_startTransition: true }}>

      
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
      </BrowserRouter>
    );
  }

  if (!user) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ColorThemeProvider>
            <TooltipProvider>
              <Toaster />
              <BrowserRouter>
                <Routes>
                  <Route path="/*" element={<Auth />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </ColorThemeProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ColorThemeProvider>
          <TooltipProvider>
            <Toaster />
            <BrowserRouter>
              <MasterLayout>
              <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/planner-dashboard" element={<PlannerDashboard />} />
              <Route path="/demand-forecast" element={<DemandForecast />} />
              <Route path="/demand-workbench" element={<DemandWorkbench />} />
              <Route path="/ai-ml-forecasting" element={<AIMLForecasting />} />
              <Route path="/promotion-management" element={<PromotionManagement />} />
              <Route path="/what-if-scenarios" element={<WhatIfScenarios />} />
              <Route path="/long-range-plan" element={<LongRangePlan />} />
              <Route path="/retail-forecast" element={<RetailForecast />} />
              <Route path="/supply-workbench" element={<SupplyWorkbench />} />
              <Route path="/supply-network" element={<SupplyNetworkVisualization />} />
              <Route path="/what-if-analysis" element={<WhatIfAnalysis />} />
              <Route path="/commercial-collaboration" element={<CommercialCollaboration />} />
              <Route path="/forecast-collaboration" element={<ForecastCollaboration />} />
              <Route path="/dashboard-gallery" element={<DashboardGallery />} />
              <Route path="/advanced-reports" element={<AdvancedReports />} />
              <Route path="/advanced-reports/:dashboardId" element={<AdvancedReports />} />
              <Route path="/kpi-dashboard" element={<KPIDashboard />} />
              <Route path="/what-if-analysis" element={<WhatIfAnalysis />} />
              <Route path="/purchase-management" element={<OrdenesCompra />} />
              <Route path="/saved-searches" element={<SavedSearches  />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products-catalog" element={<ProductsCatalog />} />
              <Route path="/customers-catalog" element={<CustomersCatalog />} />
              <Route path="/inventory-catalog" element={<InventoryCatalog />} />
              <Route path="/locations-catalog" element={<LocationsCatalog />} />
              <Route path="/company-config" element={<CompanyConfig />} />
              <Route path="/user-management" element={<AdminRoute><UserManagement /></AdminRoute>} />
              <Route path="/historydataview" element={<AdminRoute><HistoryDataView /></AdminRoute>} />
              <Route path="/user-roles" element={<AdminRoute><UserRoles /></AdminRoute>} />
              <Route path="/user-assignments" element={<AdminRoute><UserAssignments /></AdminRoute>} />
              <Route path="/red" element={<AdminRoute><Red /></AdminRoute>} />
              <Route path="/vendor-assignments" element={<VendorAssignments />} />
              <Route path="/inventory-projections" element={<InventoryProjections />} />
              <Route path="/sell-through-analytics" element={<SellThroughAnalytics />} />
              <Route path="/forecast-reconciliation" element={<ForecastReconciliation />} />
              <Route path="/ag-data-grids" element={<DataGrids />} />
              {/* Fulfillment Routes */}
              <Route path="/fulfillment-dashboard" element={<FulfillmentDashboard />} />
              <Route path="/mrp-planning" element={<FulfillmentDashboard />} />
              <Route path="/purchase-orders" element={<FulfillmentDashboard />} />
              <Route path="/replenishment-dashboard" element={<ReplenishmentDashboard />} />
              <Route path="/exception-dashboard" element={<ExceptionDashboard />} />
              <Route path="/inventory-policy-review" element={<InventoryPolicyReview />} />
              <Route path="/purchase-order-parameters" element={<PurchaseOrderParametersPage />} />
              <Route path="/alert-configuration" element={<AlertConfiguration />} />
              <Route path="/active-alerts" element={<ActiveAlerts />} />
              <Route path="/theme-settings" element={<ThemeSettings />} />
              <Route path="/ag-data-grids" element={<DataGrids />} />
              <Route path="/launches" element={<LaunchLanding />} />
              <Route path="/launches/new" element={<LaunchWizard />} />
              <Route path="/launches/:draftId" element={<LaunchWizard />} />
              <Route path="/supply-planning" element={<SupplyPlanning />} />
              <Route path="/launched-products" element={<LaunchedProducts />} />
              <Route path="/po-administration" element={<POAdministration />} />
              <Route path="/supply-dashboard" element={<SupplyDashboard />} />
              <Route path="/dashboard-studio" element={<DashboardStudio />} />
              <Route path="/metrics-management" element={<MetricsManagement />} />
              <Route path="/dimensions-management" element={<DimensionsManagement />} />
              <Route path="/interface-status" element={<InterfaceStatus />} />
              <Route path="/master-data-productos" element={<MasterDataProductos />} />
              <Route path="/inventarios" element={<Inventarios />} />
              <Route path="/transacciones-ventas" element={<TransaccionesVentas />} />
              <Route path="/outlier-configuration" element={<OutlierConfiguration />} />
              <Route path="/filter-test" element={<DynamicProductFilterExample />} />
              {/* Protected Routes */}
              </Routes>
              </MasterLayout>

              {/* Global Floating Chatbot - Available on all pages */}
              <FloatingChatbot />
            </BrowserRouter>
          </TooltipProvider>
        </ColorThemeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
