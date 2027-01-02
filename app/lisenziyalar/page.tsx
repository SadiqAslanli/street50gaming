import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = { title: "Lisenziyalar, Street50" };

export default function Licences() {
  return (
    <main className="plain">
      <a href="/"><Image src="/img/logo.png" alt="Street50, ana səhifə" width={2000} height={559} /></a>
      <h1>Lisenziyalar</h1>
      <p>© 2026-2027 Street50. Bütün hüquqlar qorunur. Oyunu, onun kodunu, modellərini və şəkillərini icazəsiz köçürmək, dəyişdirmək və ya yaymaq qadağandır. Aşağıdakı məlumat və şəkillər öz sahiblərinin lisenziyası ilə işlədilir.</p>
      <p>Küçələrin və binaların yerləşməsi haqqında məlumat: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> iştirakçıları, ODbL lisenziyası. OpenStreetMap-da olmayan evlərin yeri: © <a href="https://github.com/microsoft/GlobalMLBuildingFootprints">Microsoft</a>, ODbL lisenziyası.</p>
      <p>Müqayisə bölməsindəki fotoşəkillər Wikimedia Commons saytındandır. Müəllif və lisenziya hər şəklin altında göstərilib.</p>
      <p>Maşın markaları sahiblərinə məxsusdur, oyunun onlarla əlaqəsi yoxdur.</p>
    </main>
  );
}
