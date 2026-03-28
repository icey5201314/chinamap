import ChinaMap from "@/components/ChinaMap";
import { Map, Activity } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function Home() {
  // Fetch from Prisma ORM directly inside Server Component
  const citiesRaw = await prisma.city.findMany();
  
  // Serialize data before sending to Client Component
  const cities = citiesRaw.map((city) => ({
    ...city,
    coordinates: [city.lng, city.lat],
    attractions: JSON.parse(city.attractions), // Parse the serialized JSON array
  }));

  return (
    <div className="min-h-screen bg-slate-50 font-[family-name:var(--font-geist-sans)] text-slate-800 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-50/80 to-slate-50 opacity-80 pointer-events-none -z-10 blur-3xl" />
      <div className="absolute top-20 right-20 w-72 h-72 bg-blue-100/50 rounded-full blur-3xl pointer-events-none -z-10 mix-blend-multiply" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-cyan-50/50 rounded-full blur-3xl pointer-events-none -z-10 mix-blend-multiply" />

      <main className="max-w-[1400px] mx-auto p-6 lg:p-12 z-10 relative">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 flex items-center gap-3">
              <Map className="w-10 h-10 text-blue-500" />
              中国城市信息汇总
            </h1>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-slate-400">数据最后更新: <span className="text-slate-700">{new Date().toISOString().slice(0, 7)}</span></p>
            <p className="text-sm font-medium text-slate-400">数据来源: <span className="text-blue-600 hover:underline cursor-pointer">SQLite Database</span></p>
          </div>
        </header>

        <section className="relative w-full rounded-2xl shadow-xl shadow-slate-200/50 ring-1 ring-slate-200/50 bg-white/60 backdrop-blur-xl p-2 md:p-4 overflow-hidden">
          <ChinaMap initialData={cities} />
        </section>

      </main>
    </div>
  );
}
