"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock3, LayoutGrid, LogOut, Menu, Home, X } from "lucide-react";
import { AuthService } from "@/services/api";
import styles from "./CourtFlowShell.module.css";

type User = { nombres?: string; apellido_paterno?: string; correo?: string; rol?: string };
type NavItem = { label: string; href: string; icon: typeof Home };

const nav: NavItem[] = [
  { label: "Inicio", href: "/gestion-canchas", icon: Home },
  { label: "Canchas", href: "/gestion-canchas/canchas", icon: LayoutGrid },
  { label: "Horarios", href: "/gestion-canchas/horarios", icon: Clock3 },
  { label: "Disponibilidad", href: "/gestion-canchas/disponibilidad", icon: CalendarClock },
];

const publicPaths = new Set(["/login"]);
const rolesPermitidos = new Set(["ADMINISTRADOR", "EMPLEADO"]);

export default function CourtFlowShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [listo, setListo] = useState(false);
  const [open, setOpen] = useState(false);
  const esPublica = publicPaths.has(pathname);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("usuario");
      setUser(raw ? (JSON.parse(raw) as User) : null);
    } catch {
      setUser(null);
    }
    setListo(true);
  }, [pathname]);
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (listo && !esPublica && !user) router.replace("/login");
  }, [listo, esPublica, user, router]);

  const role = user?.rol?.toUpperCase() || "";
  const current = useMemo(
    () => nav.find((item) => pathname === item.href) ?? nav.find((item) => item.href !== "/gestion-canchas" && pathname.startsWith(`${item.href}/`)),
    [pathname],
  );

  if (esPublica) return children;
  if (!listo || !user) return null;
  if (!rolesPermitidos.has(role)) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f6f8fc", padding: 24 }}>
        <section style={{ maxWidth: 440, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 28, textAlign: "center" }}>
          <h1 style={{ fontSize: 22 }}>Sin permisos</h1>
          <p style={{ color: "#64748b" }}>Tu rol no tiene acceso a la gestión de canchas. Ingresa con una cuenta de administrador o empleado.</p>
          <button onClick={() => { AuthService.cerrarSesion(); router.push("/login"); }} style={{ background: "#1a7a4c", color: "#fff", border: 0, padding: "10px 18px", fontWeight: 700 }}>Volver a iniciar sesión</button>
        </section>
      </main>
    );
  }

  const name = [user.nombres, user.apellido_paterno].filter(Boolean).join(" ") || user.correo || "Usuario";
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <div className={`${styles.shell} courtflow-shell`}>
    {open && <button className={styles.overlay} aria-label="Cerrar menú" onClick={() => setOpen(false)} />}
    <aside className={`${styles.sidebar} ${open ? styles.open : ""}`}>
      <Link href="/gestion-canchas" className={styles.brand}><span className={styles.mark}>CF</span><span><strong>CourtFlow</strong><small>Canchas deportivas</small></span></Link>
      <nav className={styles.nav} aria-label="Navegación principal"><div className={styles.navLabel}>{role === "EMPLEADO" ? "Portal de empleado" : "Administración"}</div>
        {nav.map(({ label, href, icon: Icon }) => <Link key={href} href={href} className={`${styles.link} ${current?.href === href ? styles.active : ""}`}><Icon size={19} strokeWidth={1.8}/><span>{label}</span></Link>)}
      </nav>
      <div className={styles.sidebarFooter}><button className={styles.logout} onClick={() => { AuthService.cerrarSesion(); router.push("/login"); }}><LogOut size={19}/>Cerrar sesión</button></div>
    </aside>
    <div className={styles.workspace}>
      <header className={styles.topbar}>
        <button className={styles.menuButton} aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
        <div className={styles.topTitle}><strong>{current?.label || "Gestión de canchas"}</strong><span>Gestiona tus canchas y horarios desde un solo lugar</span></div>
        <div className={styles.topActions}><span className={styles.profile}><span className={styles.avatar}>{initials || "U"}</span><span className={styles.profileText}><strong>{name}</strong><small>{role.toLowerCase()}</small></span></span></div>
      </header>
      <div className={`${styles.content} courtflow-content`}>{children}</div>
    </div>
  </div>;
}
