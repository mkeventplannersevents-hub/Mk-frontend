// import { Routes, Route } from 'react-router-dom';
// import Layout from './components/Layout.jsx';
// import Home from './pages/Home.jsx';
// import About from './pages/About.jsx';
// import Blog from './pages/Blog.jsx';
// import BlogPost from './pages/BlogPost.jsx';
// import Contact from './pages/Contact.jsx';
// import Gallery from './pages/Gallery.jsx';
// import ComingSoon from './pages/ComingSoon.jsx';
// import Menu from './pages/Menu.jsx';
// import AdminMenu from './pages/AdminMenu.jsx';
// export default function App() {
//   return (
//     <Routes>
//       <Route element={<Layout />}>
//         <Route index element={<Home />} />
//         <Route path="about" element={<About />} />
//         <Route path="blog" element={<Blog />} />
// <Route path="blog/:slug" element={<BlogPost />} />
// <Route path="contact" element={<Contact />} />
// <Route path="gallery" element={<Gallery />} />

// <Route path="menu" element={<Menu />} />
// <Route path="admin/menu" element={<AdminMenu />} />
//         {/* Next pages (About, Services, Gallery...) will be added here */}
//         <Route path="*" element={<ComingSoon />} />
//       </Route>
//     </Routes>
//   );
// }








import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import Contact from './pages/Contact.jsx';
import Gallery from './pages/Gallery.jsx';
import Menu from './pages/Menu.jsx';
import ComingSoon from './pages/ComingSoon.jsx';
import { AdminAuthProvider } from './admin/AdminAuth.jsx';
import AdminLayout from './admin/AdminLayout.jsx';
import AdminLogin from './admin/pages/Login.jsx';
import AdminDashboard from './admin/pages/Dashboard.jsx';
import MenuManager from './admin/pages/MenuManager.jsx';
import './admin/admin.css';
import BlogManager from './admin/pages/BlogManager.jsx';
import PostEditor from './admin/pages/PostEditor.jsx';
import GalleryManager from './admin/pages/GalleryManager.jsx';
import ServicePage from './pages/ServicePage.jsx';
import ServiceEditor from './admin/pages/ServiceEditor.jsx';
import DecorationPage from './pages/DecorationPage.jsx';
import DecorationManager from './admin/pages/DecorationManager.jsx';
import CustomMenu from './pages/CustomMenu.jsx';
import AboutManager from './admin/pages/AboutManager.jsx';
import QuoteRequests from './admin/pages/QuoteRequests.jsx';

export default function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        {/* ADMIN (no website header or footer) */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
        <Route path="about" element={<AboutManager />} />
        <Route path="blog" element={<BlogManager />} />
<Route path="blog/new" element={<PostEditor />} />
<Route path="blog/:id" element={<PostEditor />} />
<Route path="gallery" element={<GalleryManager />} />
<Route path="services/:key" element={<ServiceEditor />} />
          <Route index element={<AdminDashboard />} />
          <Route path="menu" element={<MenuManager />} />
          <Route path="decoration" element={<DecorationManager />} />
          <Route path="quotes" element={<QuoteRequests />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>

        {/* PUBLIC WEBSITE */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="contact" element={<Contact />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="menu" element={<Menu />} />
          <Route path="services/:key" element={<ServicePage />} />
          <Route path="services/decoration" element={<DecorationPage />} />
          <Route path="menu/custom" element={<CustomMenu />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}