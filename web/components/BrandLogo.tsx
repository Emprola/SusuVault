import Link from "next/link";

interface BrandLogoProps {
  variant?: "hero" | "inline";
  theme?: "dark" | "light";
  href?: string;
}

export function BrandLogo({
  variant = "inline",
  theme = "dark",
  href,
}: BrandLogoProps) {
  const isLight = theme === "light";
  const logoSrc = isLight ? "/logo-light.png" : "/logo-dark.png";

  if (variant === "hero") {
    return (
      <div className="flex flex-col items-center">
        <div
          className={`w-48 h-48 rounded-3xl overflow-hidden shadow-lg ${
            isLight
              ? "bg-[#F7F9FC] shadow-slate-900/10"
              : "bg-[#0E1525] shadow-black/30"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt="SusuVault"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`w-8 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center ${
          isLight
            ? "bg-[#F7F9FC] ring-1 ring-slate-200/80"
            : "bg-[#0E1525]"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt="SusuVault mark"
          className="w-full h-full object-cover object-[50%_38%] scale-[2.05]"
        />
      </span>
      <span
        className={`text-[21px] font-bold tracking-tight ${
          isLight ? "text-[#0B1120]" : "text-white"
        }`}
      >
        {isLight ? (
          <>
            Susu<span className="text-[#0B4DFF]">Vault</span>
          </>
        ) : (
          "SusuVault"
        )}
      </span>
    </span>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
