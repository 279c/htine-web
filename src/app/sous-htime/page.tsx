import Link from "next/link";

export default function SouHtimePage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="bg-black px-6 py-24 text-center text-white">
        <p className="mb-4 text-sm font-bold tracking-[0.3em] text-red-500">
          KONEKTE AK AYITI
        </p>

        <h1 className="text-4xl font-black md:text-6xl">
          SOU HTIME
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-300">
          Yon platfòm dijital ki la pou fòme, enfòme epi enspire.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-6 text-3xl font-bold">
          Ki sa HTIME ye?
        </h2>

        <p className="text-lg leading-8 text-gray-600">
          HTIME se yon platfòm medya dijital ki mete Ayiti ak dyaspora
          a an koneksyon atravè enfòmasyon, edikasyon, kilti ak
          divètisman. Nou angaje nou pou pote kontni ki itil,
          enteresan epi ki gen valè pou sosyete a.
        </p>
      </section>

      <section className="bg-gray-100 px-6 py-16">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
          <div>
            <h2 className="mb-4 text-2xl font-bold text-red-600">
              Misyon nou
            </h2>
            <p className="leading-8 text-gray-600">
              Fòme, Enfòme epi Enspire. Nou vle bay piblik la aksè ak
              enfòmasyon, konesans ak kontni ki kapab kontribye nan
              devlopman pèsonèl ak kolektif.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-2xl font-bold text-red-600">
              Vizyon nou
            </h2>
            <p className="leading-8 text-gray-600">
              Vin yon platfòm medya dijital referans ki konekte Ayiti
              ak rès mond lan, pandan n ap valorize reyalite,
              talan ak kilti ayisyen.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-6 text-3xl font-bold">
          Objektif nou
        </h2>

        <ul className="space-y-4 text-lg leading-8 text-gray-600">
          <li>• Enfòme piblik la sou aktyalite ann Ayiti ak nan mond lan.</li>
          <li>• Bay jèn yo aksè ak fòmasyon ak opòtinite.</li>
          <li>• Mete kilti, espò ak touris ayisyen an valè.</li>
          <li>• Bay moun ki gen talan yon espas pou fè tande vwa yo.</li>
          <li>• Ranfòse koneksyon ant Ayiti ak dyaspora a.</li>
        </ul>
      </section>

      <section className="bg-red-600 px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-black">
          HTIME — Konekte Ak Ayiti
        </h2>

        <p className="mt-4 text-lg">
          Fòme, Enfòme epi Enspire.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-md bg-white px-8 py-3 font-bold text-red-600 transition hover:bg-gray-100"
        >
          Retounen sou Akèy
        </Link>
      </section>
    </main>
  );
}