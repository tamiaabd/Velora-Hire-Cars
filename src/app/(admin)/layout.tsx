export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="admin-theme-root min-h-screen bg-backgroundLight text-slate-900">{children}</div>;
}
