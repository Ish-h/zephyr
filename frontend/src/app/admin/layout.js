import AdminShell from "@/components/admin/AdminShell";

// Metadata for every route under /admin.
// The protected app shell is a Client Component because it needs
// useRouter for logout; the layout stays a Server Component and
// passes `children` into it.
export const metadata = {
  title: "Lead inbox",
  description: "Review and manage incoming quote requests.",
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
