import Link from "next/link";

interface BrandLogoProps {
  variant?: "hero" | "inline";
  href?: string;
}

export function BrandLogo({ variant = "inline", href }: BrandLogoProps) {
  if (variant === "hero") {
    return (
      <div className="flex flex-col items-center">
        <div className="w-48 h-48 rounded-3xl overflow-hidden bg-[#0E1525] shadow-lg shadow-black/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-dark.png"
            alt="SusuVault"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="w-8 h-8 rounded-lg overflow-hidden bg-[#0E1525] shrink-0 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-dark.png"
          alt="SusuVault mark"
          className="w-full h-full object-cover object-[50%_38%] scale-[2.05]"
        />
      </span>
      <span className="text-[22px] font-bold tracking-tight text-white">
        SusuVault
      </span>
    </span>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
