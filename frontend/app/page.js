
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  getDashboardStats,
  getRequests,
  getCurrentUser,
  logoutUser,
} from "@/services/requestApi";

import StatusBadge from "@/components/StatusBadge";

import {
  Plus,
  Clock,
  CheckCircle,
  FileText,
  Search,
  RefreshCw,
  Download,
  LogOut,
} from "lucide-react";

export default function Dashboard() {
  const router = useRouter();

  // Authentication states
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Dashboard states
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    inProgressRequests: 0,
    completedRequests: 0,
  });

  const [requests, setRequests] = useState([]);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 5,
    totalRecords: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  // Search, filter and sorting states
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  // Check authentication when dashboard loads
  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await getCurrentUser();
        setUser(response.user || response);
      } catch (error) {
        router.replace("/login");
      } finally {
        setAuthChecking(false);
      }
    }

    checkAuth();
  }, [router]);

  // Fetch dashboard statistics and service requests
  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [statsData, requestsData] = await Promise.all([
        getDashboardStats(),
        getRequests({
          search,
          status,
          page: currentPage,
          limit: pageSize,
          sortBy,
          sortOrder,
        }),
      ]);

      setStats(statsData);
      setRequests(requestsData.data || []);

      setPagination(
        requestsData.pagination || {
          currentPage: 1,
          pageSize,
          totalRecords: 0,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(err.message);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  // Load dashboard data only after authentication succeeds
  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user, search, status, currentPage, sortBy, sortOrder]);

  // Logout
  async function handleLogout() {
    try {
      setLoggingOut(true);

      await logoutUser();

      setUser(null);
      router.replace("/login");
    } catch (err) {
      setError(err.message || "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  }

  // Export all matching requests to CSV
  async function exportToCSV() {
    try {
      setExporting(true);

      const firstPage = await getRequests({
        search,
        status,
        page: 1,
        limit: 100,
        sortBy,
        sortOrder,
      });

      const allRequests = [...(firstPage.data || [])];
      const totalPages = firstPage.pagination?.totalPages || 1;

      for (let page = 2; page <= totalPages; page++) {
        const result = await getRequests({
          search,
          status,
          page,
          limit: 100,
          sortBy,
          sortOrder,
        });

        allRequests.push(...(result.data || []));
      }

      if (allRequests.length === 0) {
        alert("No requests available to export.");
        return;
      }

      const headers = [
        "ID",
        "Client Name",
        "Email",
        "Company",
        "Service",
        "Priority",
        "Status",
        "Due Date",
      ];

      const rows = allRequests.map((request) => [
        request.id,
        request.client_name,
        request.email,
        request.company_name,
        request.service_type,
        request.priority,
        request.status,
        request.due_date,
      ]);

      const csvContent = [headers, ...rows]
        .map((row) =>
          row
            .map(
              (value) =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            )
            .join(",")
        )
        .join("\n");

      const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "service-requests.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || "Failed to export CSV.");
    } finally {
      setExporting(false);
    }
  }

  // Dashboard statistics cards
  const statCards = [
    {
      title: "Total Requests",
      value: stats.totalRequests,
      icon: FileText,
      color: "#4f46e5",
    },
    {
      title: "Pending",
      value: stats.pendingRequests,
      icon: Clock,
      color: "#d97706",
    },
    {
      title: "In Progress",
      value: stats.inProgressRequests,
      icon: RefreshCw,
      color: "#2563eb",
    },
    {
      title: "Completed",
      value: stats.completedRequests,
      icon: CheckCircle,
      color: "#16a34a",
    },
  ];

  const totalPages = pagination.totalPages;
  const totalRecords = pagination.totalRecords;

  const startRecord =
    totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  // Authentication loading screen
  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="muted">Checking authentication...</p>
      </div>
    );
  }

  // Don't display dashboard if user is not authenticated
  if (!user) {
    return null;
  }

  return (
    <main className="container">
      {/* Dashboard Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "800" }}>
            Dashboard
          </h1>

          <p className="muted" style={{ marginTop: "8px" }}>
            Manage your clients and service requests.
          </p>

          <p className="muted" style={{ marginTop: "5px" }}>
            Logged in as: <strong>{user.name || user.email}</strong>
            {" "}({user.role})
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="secondary-button"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          <Link href="/requests/new" className="primary-button">
            <Plus size={18} />
            New Request
          </Link>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div
          className="card"
          style={{ color: "#dc2626", marginBottom: "20px" }}
        >
          {error}

          <button
            onClick={loadDashboard}
            className="secondary-button"
            style={{ marginLeft: "12px" }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "20px",
          marginBottom: "32px",
        }}
      >
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="card" key={card.title}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span className="muted">{card.title}</span>
                <Icon size={22} color={card.color} />
              </div>

              <h2
                style={{
                  fontSize: "30px",
                  fontWeight: "800",
                  marginTop: "18px",
                }}
              >
                {loading ? "..." : card.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Service Requests */}
      <section className="card">
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{ fontSize: "19px", fontWeight: "700" }}>
            Service Requests
          </h2>

          <p className="muted" style={{ marginTop: "6px" }}>
            View and manage all client requests.
          </p>
        </div>

        {/* Search, Filter and Sort */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              flex: "1",
              minWidth: "200px",
              position: "relative",
            }}
          >
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "12px",
                color: "#64748b",
              }}
            />

            <input
              className="form-control"
              style={{ paddingLeft: "38px" }}
              placeholder="Search clients..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="form-control"
            style={{ width: "180px" }}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            className="form-control"
            style={{ width: "210px" }}
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [column, order] = e.target.value.split("-");
              setSortBy(column);
              setSortOrder(order);
              setCurrentPage(1);
            }}
          >
            <option value="created_at-desc">Newest First</option>
            <option value="created_at-asc">Oldest First</option>
            <option value="due_date-asc">Due Date: Earliest First</option>
            <option value="due_date-desc">Due Date: Latest First</option>
          </select>

          <button
            className="secondary-button"
            onClick={exportToCSV}
            disabled={exporting || loading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Download size={17} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>

        {/* Requests Table */}
        {loading ? (
          <p className="muted">Loading service requests...</p>
        ) : requests.length === 0 ? (
          <p className="muted">No service requests found.</p>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  minWidth: "700px",
                }}
              >
                <thead>
                  <tr style={{ background: "#f8fafc" }}>
                    {[
                      "Client",
                      "Company",
                      "Service",
                      "Priority",
                      "Status",
                      "Due Date",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                          color: "#64748b",
                          fontWeight: "600",
                        }}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <strong>{request.client_name}</strong>

                        <p className="muted" style={{ marginTop: "4px" }}>
                          {request.email}
                        </p>
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {request.company_name}
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {request.service_type}
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <StatusBadge
                          value={request.priority}
                          type="priority"
                        />
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <StatusBadge value={request.status} />
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {new Date(request.due_date).toLocaleDateString()}
                      </td>

                      <td
                        style={{
                          padding: "14px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <Link
                          href={`/requests/${request.id}`}
                          style={{
                            color: "#4f46e5",
                            fontWeight: "600",
                          }}
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Server-side Pagination */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "20px",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <span className="muted">
                Showing {startRecord} - {endRecord} of {totalRecords} requests
              </span>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  alignItems: "center",
                }}
              >
                <button
                  className="secondary-button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                >
                  Previous
                </button>

                <span style={{ padding: "10px" }}>
                  {currentPage} / {Math.max(totalPages, 1)}
                </span>

                <button
                  className="secondary-button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
