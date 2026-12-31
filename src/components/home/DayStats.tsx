import { HexGrid } from '@/components/fx/HexGrid';
import { OrbitMeter } from '@/components/fx/OrbitMeter';
import { useSession } from '@/store/session';

export function DayStats({ showNexus }: { showNexus: boolean }) {
  const stats = useSession((state) => state.stats);

  return (
    <>
      <OrbitMeter day={stats.day} habits={stats.habits} water={stats.water} />
      {showNexus ? <HexGrid /> : null}
    </>
  );
}
