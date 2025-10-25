import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import "./App.css";

import Login from "./Login";
import MainDashboard from "./MainDashboard";
import VoiceReceptionist from "./pages/VoiceReceptionist";
import FollowUpReviews from "./pages/FollowUpReviews";
import SchedulingDispatch from "./pages/SchedulingDispatch";
import LeadGen from "./pages/LeadGen";
import EstimatesInvoices from "./pages/EstimatesInvoices";
import ContentCreation from "./pages/ContentCreation";
import Settings from "./pages/Settings";

import AppShell from "./AppShell";
import CustomerManagement from "./pages/CustomerManagement";
import DataCopilot from "./pages/DataCopilot";

function isAuthed() {
  return !!localStorage.getItem("ns_token");
}

function Protected({ children }) {
  return isAuthed() ? children : <Navigate to="/login" replace />;
}

/** Map path -> tag shown in the sticky header */
const TAGS = {
  "/": "Dashboard",
  "/voice-receptionist": "Voice Receptionist • Analytics",
  "/follow-up-reviews": "Follow-Up & Reviews",
  "/scheduling-dispatch": "Scheduling & Dispatch",
  "/lead-generation": "Lead Generation",
  "/estimates-invoices": "Estimates & Invoices",
  "/content-creation": "Content Creation",
  "/settings": "Settings",
};

function ProtectedLayout() {
  const { pathname } = useLocation();
  const tag = TAGS[pathname] ?? "Dashboard";
  return (
    <Protected>
      <AppShell headerTag={tag}>
        {/* everything inside here becomes the scrollable main content */}
        <Outlet />
      </AppShell>
    </Protected>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected + Shell */}
        <Route element={<ProtectedLayout />}>
          <Route index element={<MainDashboard />} />
          <Route path="voice-receptionist" element={<VoiceReceptionist />} />
          <Route path="copilot" element={<DataCopilot />} />
          <Route path="follow-up-reviews" element={<FollowUpReviews />} />
          <Route path="scheduling-dispatch" element={<SchedulingDispatch />} />
          <Route path="lead-generation" element={<LeadGen />} />
          <Route path="estimates-invoices" element={<EstimatesInvoices />} />
          <Route path="customer-management" element={<CustomerManagement />} />
          <Route path="content-creation" element={<ContentCreation />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to={isAuthed() ? "/" : "/login"} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}