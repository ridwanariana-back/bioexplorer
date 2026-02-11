import React from 'react';
import SearchBar from '@/components/SearchBar';
import MapWrapper from '@/components/MapWrapper';

interface SpeciesData {
  key: number;
  scientificName: string;
  canonicalName: string;
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  taxonKey: number;
}

// API Match untuk mendukung Common Name (English)
async function getSpeciesData(query: string): Promise<SpeciesData | null> {
  try {
    const res = await fetch(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(query)}&strict=false`);
    const data = await res.json();
    if (data.matchType !== "NONE" && data.usageKey) {
      return {
        key: data.usageKey,
        scientificName: data.scientificName,
        canonicalName: data.canonicalName || data.scientificName,
        kingdom: data.kingdom || "—",
        phylum: data.phylum || "—",
        class: data.class || "—",
        order: data.order || "—",
        family: data.family || "—",
        genus: data.genus || "—",
        taxonKey: data.usageKey
      };
    }
    return null;
  } catch { return null; }
}

async function getINaturalistData(scientificName: string, canonicalName: string) {
  try {
    let res = await fetch(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(scientificName)}&is_active=true&per_page=1`);
    let data = await res.json();
    if (data.results.length === 0) {
      res = await fetch(`https://api.inaturalist.org/v1/taxa?q=${encodeURIComponent(canonicalName)}&is_active=true&per_page=1`);
      data = await res.json();
    }
    const taxon = data.results[0];
    return { photo: taxon?.default_photo?.medium_url || null, id: taxon?.id || null };
  } catch { return null; }
}

async function getWikiData(name: string) {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name.replace(/ /g, '_'))}`);
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

async function getLocations(taxonKey: number) {
  try {
    const res = await fetch(`https://api.gbif.org/v1/occurrence/search?taxonKey=${taxonKey}&limit=50&hasCoordinate=true`);
    const data = await res.json();
    return data.results.map((r: any) => ({ decimalLatitude: r.decimalLatitude, decimalLongitude: r.decimalLongitude }));
  } catch { return []; }
}

export default async function EncyclopediaPage(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const query = searchParams.q || "";
  
  let species: SpeciesData | null = null;
  let description: string | null = null;
  let imageUrl: string | null = null;
  let iNatId: number | null = null;
  let locations: any[] = [];

  if (query) {
    species = await getSpeciesData(query);
    if (species) {
      const [iNat, wiki, locs] = await Promise.all([
        getINaturalistData(species.scientificName, species.canonicalName),
        getWikiData(species.canonicalName),
        getLocations(species.taxonKey)
      ]);
      imageUrl = iNat?.photo || wiki?.thumbnail?.source || null;
      iNatId = iNat?.id || null;
      description = wiki?.extract || "Description not available.";
      locations = locs;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <header className="bg-green-700 text-white pt-16 pb-24 px-6 text-center shadow-lg">
        <h1 className="text-4xl md:text-5xl font-black mb-4 drop-shadow-md cursor-default">
          Bio<span className="text-green-300">Explorer</span> 🌿
        </h1>
        <SearchBar initialQuery={query} />
      </header>

      <main className="max-w-6xl mx-auto px-6 -mt-12">
        {query && !species ? (
          <div className="py-20 bg-white rounded-3xl shadow-xl border border-red-100 text-center animate-in zoom-in duration-300">
             <div className="text-6xl mb-4">😵‍💫</div>
             <h3 className="text-xl font-bold text-slate-800">Not Found</h3>
             <p className="text-slate-500 mt-2 px-4 italic">"{query}" Not in our database.</p>
          </div>
        ) : species ? (
          <div className="grid md:grid-cols-3 gap-8 text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="md:col-span-1">
              <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 sticky top-8">
                <div className="h-72 bg-slate-200 relative group overflow-hidden">
                  {imageUrl ? (
                    <img src={imageUrl} alt={species.scientificName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-400 font-bold text-[10px]">NO PHOTO</div>
                  )}
                </div>
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-slate-800">{species.canonicalName}</h2>
                  <p className="text-sm italic text-slate-500 mb-4">{species.scientificName}</p>
                  <p className="text-sm text-slate-600 leading-relaxed italic mb-6">"{description}"</p>
                  {iNatId && (
                    <a href={`https://www.inaturalist.org/taxa/${iNatId}`} target="_blank" className="block text-center bg-green-50 text-green-700 font-bold py-3 rounded-xl hover:bg-green-600 hover:text-white transition-all text-sm border border-green-200">
                      Open iNaturalist ↗
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="md:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100">
                <h3 className="text-lg font-bold mb-4 flex justify-between items-center">
                   <div className="flex items-center gap-2"><span className="w-2 h-6 bg-blue-500 rounded-full"></span> Map Location</div>
                   <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">{locations.length} Location</span>
                </h3>
                <div className="h-80 rounded-2xl overflow-hidden border bg-slate-50">
                  <MapWrapper points={locations} />
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                   <span className="w-2 h-6 bg-green-500 rounded-full"></span> Taxonomy
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <TaxonomyItem label="Kingdom" value={species.kingdom} />
                  <TaxonomyItem label="Phylum" value={species.phylum} />
                  <TaxonomyItem label="Class" value={species.class} />
                  <TaxonomyItem label="Order" value={species.order} />
                  <TaxonomyItem label="Family" value={species.family} />
                  <TaxonomyItem label="Genus" value={species.genus} />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-24 bg-white/50 rounded-3xl border-2 border-dashed border-slate-300 text-center animate-in fade-in">
             <div className="text-6xl mb-4 grayscale opacity-50">🌍</div>
             <p className="text-slate-500 font-medium">Explore the world by typing the species name.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function TaxonomyItem({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="border-b border-slate-100 pb-2 group">
      <p className="text-slate-400 uppercase text-[9px] font-black tracking-widest group-hover:text-green-500 transition-colors">{label}</p>
      <p className="text-lg font-semibold text-slate-700">{value || "—"}</p>
    </div>
  );
}