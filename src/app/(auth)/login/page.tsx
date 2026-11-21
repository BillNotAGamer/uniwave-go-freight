import { redirect } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { WaveLoginScene } from "@/components/auth/wave-login-scene";
import styles from "@/components/auth/login-experience.module.css";
import { getCurrentSession } from "@/lib/auth/session";

export default async function LoginPage() {
  const currentSession = await getCurrentSession();

  if (currentSession) {
    redirect("/dashboard");
  }

  return (
    <main className={styles.experience}>
      <section className={styles.visual} aria-label="Uniwave Go Freight">
        <WaveLoginScene />
        <div className={styles.brand}>
          <svg className={styles.brandMark} viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
            <path d="M5 18C12 7 17 29 25 18S37 7 43 18M5 26C12 15 17 37 25 26S37 15 43 26M5 34C12 23 17 45 25 34S37 23 43 34" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <div>
            <p className={styles.brandName}>Uniwave Go Freight</p>
            <p className={styles.brandCaption}>Wave of flow</p>
          </div>
        </div>
        <div className={styles.hero}>
          <p className={styles.eyebrow}>Precision in every movement</p>
          <h2 className={styles.headline}>One flow.<span>Every shipment.</span></h2>
          <p className={styles.heroCopy}>A connected workspace for modern freight operations.</p>
        </div>
        <div className={styles.visualFooter}>
          <span className={styles.flowCaption}>Ocean. Air. Onward.</span>
          <label className={styles.motionControl}>
            <input type="checkbox" />
            Pause motion
          </label>
        </div>
      </section>
      <section className={styles.authPanel} aria-labelledby="login-heading">
        <div className={styles.authContent}>
          <div className={styles.card}>
            <p className={styles.accessLabel}><LockKeyhole aria-hidden="true" /> Your workspace awaits</p>
            <h1 className={styles.welcome} id="login-heading">Welcome back</h1>
            <p className={styles.intro}>Sign in to continue your operations.</p>
            <LoginForm />
          </div>
          <p className={styles.internalNotice}><ShieldCheck aria-hidden="true" /><span>Internal access only. Self-registration is disabled.<br />For account access, contact your administrator.</span></p>
          <p className={styles.panelFooter}>Uniwave &middot; Go with the flow.</p>
        </div>
      </section>
    </main>
  );
}
