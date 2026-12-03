
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  getRequestById,
  deleteRequest,
  getCurrentUser,
} from "@/services/requestApi";

import {
  ArrowLeft,
  Pencil,
  Trash2,
} from "lucide-react";

function RequestDetailsContent() {
  const { id } = useParams();
  const router = useRouter();

  const [request, setRequest] = useState(null);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check authentication and load current user
  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await getCurrentUser();
        setUser(response.user || response);
      } catch (err) {
        router.replace("/login");
      } finally {
        setAuthChecking(false);
      }
    }

    checkAuth();
  }, [router]);

  // Load request details after authentication
  useEffect(() => {
    if (!user || !id) return;

    async function loadRequest() {
      try {
        setLoading(true);
        setError("");

        const data = await getRequestById(id);
        setRequest(data);
      } catch (err) {
        setError(err.message || "Failed to load request");
      } finally {
        setLoading(false);
      }
    }

    loadRequest();
  }, [id, user]);

  // Delete request (Admin only)
  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service request?"
    );

    if (!confirmed) return;

    try {
      await deleteRequest(id);

      alert("Service request deleted successfully!");

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message || "Failed to delete request");
    }
  }

  // Authentication loading
  if (authChecking) {
    return (
      <main className="container">
        Checking authentication...
      </main>
    );
  }

  if (!user) {
    return null;
  }

  // Request loading
  if (loading) {
    return (
      <main className="container">
        Loading request...
      </main>
    );
  }

  // Request error
  if (error || !request) {
    return (
      <main className="container">
        <p style={{ color: "#dc2626", marginBottom: "16px" }}>
          {error || "Service request not found"}
        </p>

        <Link href="/" className="primary-button">
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const isAdmin = user.role === "Admin";

  const details = [
    ["Client Name", request.client_name],
    ["Email Address", request.email],
    ["Company Name", request.company_name],
    ["Service Type", request.service_type],
    ["Priority", request.priority],
    ["Status", request.status],
    [
      "Due Date",
      new Date(request.due_date).toLocaleDateString(),
    ],
    ["Description", request.description],
  ];

  return (
    <main className="container">
      {/* Back to Dashboard */}
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          color: "#64748b",
          marginBottom: "24px",
        }}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      {/* Request Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "28px", fontWeight: "800" }}>
            Request Details
          </h1>

          <p className="muted" style={{ marginTop: "8px" }}>
            Request ID: #{request.id}
          </p>

          <p className="muted" style={{ marginTop: "5px" }}>
            Logged in as: <strong>{user.name || user.email}</strong>
            {" "}({user.role})
          </p>
        </div>

        {/* Role-based actions */}
        <div style={{ display: "flex", gap: "12px" }}>
          <Link
            href={`/requests/${id}/edit`}
            className="primary-button"
          >
            <Pencil size={16} />
            Edit
          </Link>

          {isAdmin && (
            <button
              onClick={handleDelete}
              className="secondary-button"
              style={{ color: "#dc2626" }}
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Request Information */}
      <section className="card">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "28px",
          }}
        >
          {details.map(([label, value]) => (
            <div
              key={label}
              style={{
                gridColumn:
                  label === "Description" ? "1 / -1" : "auto",
              }}
            >
              <p className="muted" style={{ marginBottom: "9px" }}>
                {label}
              </p>

              <p
                style={{
                  fontWeight: "600",
                  fontSize: "15px",
                  lineHeight: "1.6",
                  whiteSpace: "pre-wrap",
                }}
              >
                {value || "-"}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function RequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="container">
          Loading request...
        </main>
      }
    >
      <RequestDetailsContent />
    </Suspense>
  );
}
