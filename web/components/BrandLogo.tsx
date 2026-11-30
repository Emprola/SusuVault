import Link from "next/link";

interface BrandLogoProps {
  variant?: "hero" | "inline";
  theme?: "dark" | "light";
  size?: "sm" | "md";
  href?: string;
}

export function BrandLogo({
  variant = "inline",
  theme = "dark",
  size = "md",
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

  const iconSize = size === "sm" ? "w-7 h-7 rounded-md" : "w-8 h-8 rounded-lg";
  const textSize = size === "sm" ? "text-[15px]" : "text-[21px]";

  const content = (
    <span className="inline-flex items-center gap-2 select-none">
      <span
        className={`${iconSize} overflow-hidden shrink-0 flex items-center justify-center ${
          isLight ? "bg-[#F7F9FC]" : "bg-[#0E1525]"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt="SusuVault mark"
          className="w-full h-full object-cover translate-y-[20%] scale-[2.25]"
        />
      </span>
      <span
        className={`${textSize} font-bold tracking-tight ${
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
