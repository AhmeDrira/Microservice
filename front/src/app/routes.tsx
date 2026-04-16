import { createBrowserRouter, Navigate } from "react-router";
import { MainLayout } from "./components/layout/MainLayout";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AuthWrapper } from "./components/auth/AuthWrapper";
import { RoleLandingRedirect } from "./components/auth/RoleLandingRedirect";

// Auth Pages
import { SignInPage } from "./pages/auth/SignInPage";
import { SignUpPage } from "./pages/auth/SignUpPage";

// Student Pages
import { CoursesPage } from "./pages/CoursesPage";
import { CourseDetailsPage } from "./pages/CourseDetailsPage";
import { QuizPage } from "./pages/QuizPage";
import { QuizPlayerPage } from "./pages/QuizPlayerPage";
import { QuizBuilderPage } from "./pages/QuizBuilderPage";
import { EventsPage } from "./pages/EventsPage";
import { EventDetailsPage } from "./pages/EventDetailsPage";
import { MarketplacePage } from "./pages/MarketplacePage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { CartPage } from "./pages/CartPage";
import { OrdersPage } from "./pages/OrdersPage";
import { ForumPage } from "./pages/ForumPage";
import { PostDetailsPage } from "./pages/PostDetailsPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { MyEventsPage } from "./pages/MyEventsPage";

// Admin Pages
import { UsersManagementPage } from "./pages/admin/UsersManagementPage";
import { AdminCoursesPage } from "./pages/admin/AdminCoursesPage";
import { AdminEventsPage } from "./pages/admin/AdminEventsPage";
import { AdminQuizPage } from "./pages/admin/AdminQuizPage";
import { ProductsManagementPage } from "./pages/admin/ProductsManagementPage";
import { ViewCoursePage } from "./pages/admin/ViewCoursePage";

export const router = createBrowserRouter([
  {
    element: <AuthWrapper />,
    children: [
      {
        path: "/signin",
        element: <SignInPage />,
      },
      {
        path: "/signup",
        element: <SignUpPage />,
      },
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <RoleLandingRedirect /> },
          { path: "courses", element: <CoursesPage /> },
          { path: "courses/:id", element: <CourseDetailsPage /> },
          { path: "quiz", element: <QuizPage /> },
          { path: "quiz/new", element: <QuizBuilderPage /> },
          { path: "quiz/:id/edit", element: <QuizBuilderPage /> },
          {
            path: "quiz/:id/play",
            element: (
              <ProtectedRoute requiredRole="student">
                <QuizPlayerPage />
              </ProtectedRoute>
            ),
          },
          { path: "events", element: <EventsPage /> },
          { path: "events/:id", element: <EventDetailsPage /> },
          { path: "marketplace", element: <MarketplacePage /> },
          { path: "marketplace/:id", element: <ProductDetailsPage /> },
          { path: "cart", element: <CartPage /> },
          { path: "my-orders", element: <OrdersPage /> },
          { path: "orders", element: <Navigate to="/my-orders" replace /> },
          { path: "forum", element: <ForumPage /> },
          { path: "forum/:id", element: <PostDetailsPage /> },
          { path: "notifications", element: <NotificationsPage /> },
          { path: "my-events", element: <MyEventsPage /> },
        ],
      },
      {
        path: "/admin",
        element: (
          <ProtectedRoute requiredRole="admin">
            <MainLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/admin/courses" replace /> },
          { path: "users", element: <UsersManagementPage /> },
          { path: "courses", element: <AdminCoursesPage /> },
          { path: "courses/:id/view", element: <ViewCoursePage /> },
          { path: "quiz", element: <AdminQuizPage /> },
          { path: "events", element: <AdminEventsPage /> },
          { path: "products", element: <ProductsManagementPage /> },
          { path: "notifications", element: <NotificationsPage /> },
        ],
      },
    ],
  },
]);