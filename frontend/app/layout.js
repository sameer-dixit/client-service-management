
import "./globals.css";

export const metadata = {
  title: "Client Service Management",
  description: "Manage clients and service requests efficiently.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
