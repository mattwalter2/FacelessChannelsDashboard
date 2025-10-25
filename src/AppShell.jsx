import React from "react";
import Sidebar from "./SideBar";

export default function AppShell({ children, headerTag = "" }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Sidebar />
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="brand">
            <div className="dot" />
            <span>NovaSync</span>
          </div>
          {headerTag ? <div className="tag">{headerTag}</div> : null}
        </header>

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}