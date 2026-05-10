import logo from './logo.svg';
import './App.css';
import { Route, Routes } from 'react-router-dom';
import LayoutHomePage from './layout/LayoutHomePage';
import LayoutAdmin from './layout/LayoutAdmin';
import AdminDashboard from './adminRelatedPage/dashboard';
import "./chartConfig";
import AdminLawyerManagement from './adminRelatedPage/lawyerManagement';
import AdminUserManagement from './adminRelatedPage/userManagement';
import AdminAppointment from './adminRelatedPage/appointmentOversight';
import FAQManagement from './adminRelatedPage/FAQManagement';
import SystemNotification from './adminRelatedPage/SystemNotification';
import HomepageFAQ from './Customer/FAQ';
import Register from './Auth/Register';
import UserInfoProvider from './context/UserContext';
import Profile from './layout/Profile';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HomepageIndex from './layout/part/homepage/Index';
import AdminProtection from './protectComponent/AdminProtection';
import LawyerList from './Customer/LawyerList';
import Login from './Auth/Login';
import 'bootstrap-icons/font/bootstrap-icons.css';
import LawyerLayout from './layout/LawyerLayout';
import LawyerLoginPage from './pages/lawyer/LawyerLoginPage';
import LawyerDashboardPage from './pages/lawyer/LawyerDashboardPage';
import LawyerProfilePage from './pages/lawyer/LawyerProfilePage';
import LawyerSpecializationsPage from './pages/lawyer/LawyerSpecializationsPage';
import LawyerSlotsPage from './pages/lawyer/LawyerSlotsPage';
import LawyerRegisterPage from './pages/lawyer/LawyerRegisterPage';

const myClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={myClient}>
      <UserInfoProvider>
        <Routes>
          <Route path="/" element={<LayoutHomePage />}>
            <Route index element={<HomepageIndex />} />
            <Route path="FAQ" element={<HomepageFAQ />} />
            <Route path="signup" element={<Register />} />
            <Route path="login" element={<Login />} />
            <Route path="userInfo" element={<Profile />} />
            <Route path="ListOfLawyer" element={<LawyerList />} />
            <Route path="lawyer/register" element={<LawyerRegisterPage />} />
          </Route>

          <Route path="/admin" element={<AdminProtection><LayoutAdmin /></AdminProtection>}>
            <Route index element={<AdminDashboard />} />
            <Route path="lawyerManagement" element={<AdminLawyerManagement />} />
            <Route path="userManagement" element={<AdminUserManagement />} />
            <Route path="appointmentOversight" element={<AdminAppointment />} />
            <Route path="FAQManagement" element={<FAQManagement />} />
            <Route path="SystemNotification" element={<SystemNotification />} />
          </Route>

          <Route path="/lawyer/login" element={<LawyerLoginPage />} />

          <Route path="/lawyer" element={<LawyerLayout />}>
            <Route path="dashboard" element={<LawyerDashboardPage />} />
            <Route path="profile" element={<LawyerProfilePage />} />
            <Route path="specializations" element={<LawyerSpecializationsPage />} />
            <Route path="slots" element={<LawyerSlotsPage />} />
          </Route>
        </Routes>
      </UserInfoProvider>
    </QueryClientProvider>
  );
}

export default App;