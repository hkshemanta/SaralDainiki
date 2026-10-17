import { MapPin, Mail, Wrench } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { StaticFooter } from "@/components/common/StaticFooter";
import logo from "@/assets/logo.png";

export default function About() {
  const { t } = useApp();

  return (
    <div className="px-4 py-6 animate-page-enter">
      {/* Logo Section */}
      <div className="flex flex-col items-center mb-8">
        <img
          src={logo}
          alt="Saral Dainiki Logo"
          className="w-28 h-28 object-contain mb-0"
        />
        <span className="text-sm font-medium text-muted-foreground text-center">
          One App for Everyday Life
        </span>
      </div>

      {/* About Section */}
      <section className="mb-8">
        <h2 className="text-base font-bold mb-3 text-foreground">{t("about.title")}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t("about.description")}
        </p>
      </section>

      {/* Developer Info */}
      <section className="bg-card rounded-2xl p-5 space-y-5 shadow-sm">
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">
            {t("about.developer")}
          </p>
          <p className="font-bold text-xl text-foreground">{t("about.name")}</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("about.location")}
            </p>
            <p className="font-semibold text-foreground">{t("about.address")}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center">
            <Mail className="w-6 h-6 text-accent" />
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("about.email")}
            </p>
            <a
              href="mailto:hello@hemantaphuyal.com"
              className="font-semibold text-primary"
            >
              app@hemantaphuyal.com
            </a>
          </div>
        </div>
      </section>

      {/* Version */}
      <div className="mt-8 text-center">
        <p className="text-xs text-muted-foreground">Version 1.0.0</p>
      </div>
      
      {/* Static Footer 
      <StaticFooter /> */}
    </div>
  );
}
