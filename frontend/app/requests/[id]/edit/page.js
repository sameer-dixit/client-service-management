
"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  getRequestById,
  updateRequest,
  getCurrentUser,
} from "@/services/requestApi";

import { ArrowLeft, Save } from "lucide-react";

function EditRequestContent() {
  const { id } = useParams();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [formData, setFormData] = useState({
    client_name: "",
    email: "",
    company_name: "",
    service_type: "",
    description: "",
    priority: "Medium",
    status: "Pending",
    due_date: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Check authentication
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

  // Load request after authentication
  useEffect(() => {
    if (!user || !id) return;

    async function loadRequest() {
      try {
        setLoading(true);
        setError("");

        const data = await getRequestById(id);

        setFormData({
          client_name: data.client_name || "",
          email: data.email || "",
          company_name: data.company_name || "",
          service_type: data.service_type || "",
          description: data.description || "",
          priority: data.priority || "Medium",
          status: data.status || "Pending",
          due_date: data.due_date
            ? new Date(data.due_date).toISOString().split("T")[0]
            : "",
        });
      } catch (err) {
        setError(err.message || "Failed to load request");
      } finally {
        setLoading(false);
      }
    }

    loadRequest();
  }, [id, user]);

  // Handle form changes
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Submit updated request
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (Object.values(formData).some((value) => !value.trim())) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);

      await updateRequest(id, formData);

      alert("Service request updated successfully!");

      router.push(`/requests/${id}`);
      router.refresh();
    } catch (err) {
      setError(err.message || "Failed to update request");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  };

  const labelStyle = {
    fontWeight: "600",
    color: "#334155",
  };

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

  // Request loading error
  if (error && !formData.client_name) {
    return (
      <main className="container">
        <p style={{ color: "#dc2626", marginBottom: "16px" }}>
          {error}
        </p>

        <Link href="/" className="primary-button">
          Back to Dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="container">
      {/* Back Navigation */}
      <Link
        href={`/requests/${id}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          color: "#64748b",
          marginBottom: "24px",
        }}
      >
        <ArrowLeft size={18} />
        Back to Request
      </Link>

      {/* Page Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "800" }}>
          Edit Service Request
        </h1>

        <p className="muted" style={{ marginTop: "8px" }}>
          Update the client and service request information.
        </p>

        <p className="muted" style={{ marginTop: "6px" }}>
          Logged in as: <strong>{user.name || user.email}</strong>
          {" "}({user.role})
        </p>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="card">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "22px",
          }}
        >
          {/* Client Name */}
          <div style={inputStyle}>
            <label style={labelStyle}>Client Name *</label>

            <input
              className="form-control"
              name="client_name"
              value={formData.client_name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div style={inputStyle}>
            <label style={labelStyle}>Email Address *</label>

            <input
              className="form-control"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Company */}
          <div style={inputStyle}>
            <label style={labelStyle}>Company Name *</label>

            <input
              className="form-control"
              name="company_name"
              value={formData.company_name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Service Type */}
          <div style={inputStyle}>
            <label style={labelStyle}>Service Type *</label>

            <select
              className="form-control"
              name="service_type"
              value={formData.service_type}
              onChange={handleChange}
              required
            >
              <option value="">Select service</option>
              <option value="Bookkeeping">Bookkeeping</option>
              <option value="Payroll">Payroll</option>
              <option value="Tax Filing">Tax Filing</option>
              <option value="CFO Advisory">CFO Advisory</option>
              <option value="Business Incorporation">
                Business Incorporation
              </option>
            </select>
          </div>

          {/* Priority */}
          <div style={inputStyle}>
            <label style={labelStyle}>Priority *</label>

            <select
              className="form-control"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Status */}
          <div style={inputStyle}>
            <label style={labelStyle}>Status *</label>

            <select
              className="form-control"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Due Date */}
          <div style={inputStyle}>
            <label style={labelStyle}>Due Date *</label>

            <input
              className="form-control"
              type="date"
              name="due_date"
              value={formData.due_date}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}
          <div style={{ ...inputStyle, gridColumn: "1 / -1" }}>
            <label style={labelStyle}>Description *</label>

            <textarea
              className="form-control"
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p style={{ color: "#dc2626", marginTop: "20px" }}>
            {error}
          </p>
        )}

        {/* Form Actions */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "28px",
          }}
        >
          <Link
            href={`/requests/${id}`}
            className="secondary-button"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Updating..." : "Save Changes"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default function EditRequestPage() {
  return (
    <Suspense
      fallback={
        <main className="container">
          Loading request...
        </main>
      }
    >
      <EditRequestContent />
    </Suspense>
  );
}
