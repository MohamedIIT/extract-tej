import { Bell, UserCircle, Settings } from "lucide-react";
import styles from "./AppHeader.module.css";
import { getActiveCompanyId } from "@/app/companies/actions";
import Link from "next/link";
import { CompanySwitcher } from "./CompanySwitcher";

export async function AppHeader() {
  const activeCompanyId = await getActiveCompanyId();
  
  let companies = [];
  try {
    const res = await fetch('http://localhost:8080/api/companies', { cache: 'no-store' });
    if (res.ok) {
      companies = await res.json();
    }
  } catch(e) {}

  return (
    <header className={styles.header}>
      <div className={styles.titleArea}>
        <h1>Télédéclaration TEJ</h1>
      </div>
      
      <div className={styles.actions}>
        
        {/* Organization Switcher */}
        {companies.length > 0 && (
          <CompanySwitcher companies={companies} activeCompanyId={activeCompanyId} />
        )}

        {activeCompanyId && (
          <Link href="/settings" style={{ color: 'var(--text-secondary)', padding: '0.4rem', marginRight: '0.5rem' }} title="Paramètres du dossier">
            <Settings size={20} />
          </Link>
        )}

        <button className={styles.iconBtn}>
          <Bell size={20} />
          <span className={styles.badge}>3</span>
        </button>
        
        <Link href="/companies" className={styles.profileBtn} style={{ textDecoration: 'none', color: 'inherit' }}>
          <UserCircle size={24} className={styles.profileIcon} />
          <div className={styles.userInfo}>
            <span className={styles.userName}>Expert Comptable</span>
            <span className={styles.userRole}>Mes Dossiers</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
