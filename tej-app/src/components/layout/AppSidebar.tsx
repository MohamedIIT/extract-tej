import Link from "next/link";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Upload, 
  Settings,
  Download,
  Building2
} from "lucide-react";
import styles from "./AppSidebar.module.css";

import { getActiveCompanyId } from "@/app/companies/actions";

export async function AppSidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.logo}>TEJ</div>
        <span className={styles.title}>Export Pro</span>
      </div>

      <nav className={styles.nav}>
        <div className={styles.menuSection}>Menu Principal</div>
        
        <Link href="/" className={styles.navItem}>
          <LayoutDashboard size={20} />
          <span>Tableau de bord</span>
        </Link>
        
        <Link href="/invoices" className={styles.navItem}>
          <FileText size={20} />
          <span>Factures</span>
        </Link>
        
        <Link href="/ocr" className={styles.navItem}>
          <Upload size={20} />
          <span>Numérisation (OCR)</span>
        </Link>

        <Link href="/export" className={styles.navItem}>
          <Download size={20} />
          <span>Export TEJ</span>
        </Link>

        <div className={styles.menuSection}>Référentiels</div>
        
        <Link href="/suppliers" className={styles.navItem}>
          <Users size={20} />
          <span>Fournisseurs</span>
        </Link>
        
        <Link href="/settings" className={styles.navItem}>
          <Settings size={20} />
          <span>Paramètres</span>
        </Link>
      </nav>
      
      <div className={styles.footer}>
        <p>A2SOFT © 2026</p>
      </div>
    </aside>
  );
}
