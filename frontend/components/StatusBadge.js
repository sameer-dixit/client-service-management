
export default function StatusBadge({ value, type = "status" }) {
  const styles = {
    Pending: {
      background: "#fef3c7",
      color: "#92400e",
    },
    "In Progress": {
      background: "#dbeafe",
      color: "#1e40af",
    },
    Completed: {
      background: "#dcfce7",
      color: "#166534",
    },
    Low: {
      background: "#f1f5f9",
      color: "#475569",
    },
    Medium: {
      background: "#fef3c7",
      color: "#92400e",
    },
    High: {
      background: "#fee2e2",
      color: "#991b1b",
    },
  };

  const style = styles[value] || {
    background: "#f1f5f9",
    color: "#475569",
  };

  return (
    <span
      style={{
        display: "inline-block",
        padding: "5px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "600",
        background: style.background,
        color: style.color,
        whiteSpace: "nowrap",
      }}
    >
      {value}
    </span>
  );
}
