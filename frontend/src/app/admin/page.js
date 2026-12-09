import AdminDashboard from "@/components/admin/AdminDashboard";

// A small Server Component wrapper. Keeping the page a server file
// means metadata and future server-side data loading stay possible;
// all interactive behaviour lives in AdminDashboard.
export default function AdminPage() {
  return <AdminDashboard />;
}
