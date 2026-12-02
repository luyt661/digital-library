import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";
import RoleLandingRoute from "./routes/RoleLandingRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Forbidden from "./pages/Forbidden";
import MemberProfile from "./pages/MemberProfile";
import Book from "./pages/Book";
import Favorite from "./pages/Favorite";
import MyLibrary from "./pages/MyLibrary";
import BorrowHistory from "./pages/BorrowHistory";
import BorrowRequest from "./pages/BorrowRequest";
import BookDetail from "./pages/BookDetail";
import MemberLayout from "./layouts/MemberLayout";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCatalog from "./pages/admin/AdminCatalog";
import AdminBorrowers from "./pages/admin/AdminBorrowers";
import AdminRequests from "./pages/admin/AdminRequests";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSettings from "./pages/admin/AdminSettings";
import CreateNewBook from "./pages/admin/catalog/CreateNewBook";
import CreateBookCopy from "./pages/admin/catalog/CreateBookCopy";
import BookDetails from "./pages/admin/catalog/BookDetails";
import EditBook from "./pages/admin/catalog/EditBook";
import MockPayment from "./pages/MockPayment";
import { ROLES } from "./auth/authConstants";

import { BorrowCartProvider } from "./context/BorrowCartContext";
// ... imports ...
function App() {
  return (
    <AuthProvider>
      <BorrowCartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RoleLandingRoute />} />

            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <Login />
                </PublicOnlyRoute>
              }
            />

            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <Register />
                </PublicOnlyRoute>
              }
            />

            <Route path="/403" element={<Forbidden />} />
            <Route path="/mock-payment" element={<MockPayment />} />

            <Route
              element={
                <ProtectedRoute allowedRoles={[ROLES.MEMBER]}>
                  <MemberLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/home" element={<Home />} />
              <Route path="/profile" element={<MemberProfile />} />
              <Route path="/book" element={<Book />} />
              <Route path="/book/:id" element={<BookDetail />} />
              <Route path="/favorites" element={<Favorite />} />
              <Route path="/my-library" element={<MyLibrary />} />
              <Route path="/reservation" element={<MyLibrary />} />
              <Route path="/history" element={<BorrowHistory />} />
              <Route path="/borrow-request" element={<BorrowRequest />} />
            </Route>

              <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={[ROLES.LIBRARIAN, ROLES.ADMIN]}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="catalog" element={<AdminCatalog />} />
              <Route path="catalog/new" element={<CreateNewBook />} />
              <Route path="catalog/add-copies" element={<CreateBookCopy />} />
              <Route path="catalog/book/:id" element={<BookDetails />} />
              <Route path="catalog/edit/:id" element={<EditBook />} />
              <Route path="borrowers" element={<AdminBorrowers />} />
              <Route path="requests" element={<AdminRequests />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </BorrowCartProvider>
    </AuthProvider>
  );
}

export default App;
