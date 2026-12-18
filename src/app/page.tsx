import { LandingView } from "@/components/shell/landing-view";
import { districtStats, listDistricts, totalInstallations } from "@/lib/data/district-stats";

export default function Home() {
  const districts = listDistricts();
  const total = totalInstallations();
  const villages = Object.values(districtStats).reduce((s, d) => s + d.villages_covered, 0);
  const top = districts.slice(0, 6);

  return (
    <LandingView
      total={total}
      districtCount={districts.length}
      villages={villages}
      topDistricts={top}
    />
  );
}
