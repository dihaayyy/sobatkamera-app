import Image from "next/image";

export default function LogoMark({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={323}
      height={240}
      priority
      className={className}
    />
  );
}
