
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createRequest,
  getCurrentUser,
} from "@/services/requestApi";
import { ArrowLeft, Save } from "lucide-react";

export default function NewRequestPage() {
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

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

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

    if (formData.due_date < new Date().toLocaleDateString("en-CA")) {
      setError("Due date cannot be in the past.");
      return;
    }

    try {
      setLoading(true);

      await createRequest(formData);

      alert("Service request created successfully!");

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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

  if (authChecking) {
    return (
      <main className="container">
        <p className="muted">Checking authentication...</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="container">
      <div style={{ marginBottom: "28px" }}>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#64748b",
            marginBottom: "20px",
          }}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <h1 style={{ fontSize: "28px", fontWeight: "800" }}>
          Create Service Request
        </h1>

        <p className="muted" style={{ marginTop: "8px" }}>
          Enter the client and service request details below.
        </p>

        <p className="muted" style={{ marginTop: "8px" }}>
          Logged in as: {user.name} ({user.role})
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "22px",
          }}
        >
          <div style={inputStyle}>
            <label style={labelStyle}>Client Name *</label>
            <input
              className="form-control"
              name="client_name"
              value={formData.client_name}
              onChange={handleChange}
              placeholder="Enter client name"
              required
            />
          </div>

          <div style={inputStyle}>
            <label style={labelStyle}>Email Address *</label>
            <input
              className="form-control"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="client@example.com"
              required
            />
          </div>

          <div style={inputStyle}>
            <label style={labelStyle}>Company Name *</label>
            <input
              className="form-control"
              name="company_name"
              value={formData.company_name}
              onChange={handleChange}
              placeholder="Enter company name"
              required
            />
          </div>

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

          <div style={inputStyle}>
            <label style={labelStyle}>Due Date *</label>
            <input
              className="form-control"
              type="date"
              name="due_date"
              min={new Date().toLocaleDateString("en-CA")}
              value={formData.due_date}
              onChange={handleChange}
              required
            />
          </div>

          <div
            style={{
              ...inputStyle,
              gridColumn: "1 / -1",
            }}
          >
            <label style={labelStyle}>Description *</label>
            <textarea
              className="form-control"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the service required..."
              rows={5}
              required
            />
          </div>
        </div>

        {error && (
          <p
            style={{
              color: "#dc2626",
              marginTop: "20px",
              fontWeight: "500",
            }}
          >
            {error}
          </p>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "28px",
          }}
        >
          <Link href="/" className="secondary-button">
            Cancel
          </Link>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            <Save size={17} />
            {loading ? "Saving..." : "Create Request"}
          </button>
        </div>
      </form>
    </main>
  );
}
