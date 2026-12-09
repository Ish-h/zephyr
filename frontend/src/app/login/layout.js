// Metadata-only layout for /login.
// The page itself is a Client Component, and Client Components cannot
// export `metadata`, so the layout owns the <title> and description.
export const metadata = {
  title: "Staff login",
  description: "Sign in to the Zephyr lead inbox.",
};

export default function LoginLayout({ children }) {
  return children;
}
