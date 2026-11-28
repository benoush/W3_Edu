import Link from "next/link";

export function Footer() {
  return (
    <footer className="no-print mt-14 border-t border-stone lg:mt-24">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-5 py-6 text-[13px] md:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <p>Plateforme éducative</p>
        <nav className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Pied de page">
          <a href="mailto:contact@3wunbitcoin.com">Contact</a>
          <Link href="/entreprises">Entreprises</Link>
          <Link href="/ecole">École</Link>
          <span>Éducatif, pas un conseil en investissement</span>
        </nav>
      </div>
    </footer>
  );
}
