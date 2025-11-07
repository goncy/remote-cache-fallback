import {Suspense} from "react";
import {notFound} from "next/navigation";

import {getCachedDataFromDrupal, getDataFromDrupal} from "@/api";

// Generate a placeholder for the page, all dynamic pages have to have at least one param exported in generateStaticParams
export function generateStaticParams() {
  return [{id: "__"}];
}

async function DynamicData({id}: {id: string}) {
  let data;

  try {
    data = await getDataFromDrupal(id);
  } catch (_error) {
    // If it fails, use the cached data snapshot that the shell used
    data = await getCachedDataFromDrupal(id);
  }

  return <div>Dynamic data: {data.date}</div>;
}

export default async function IdPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;

  // Handle placeholder case
  if (id === "__") {
    return notFound();
  }

  // Fetch information for the shell, which will be ISRd while mantaining dynamic data
  const data = await getCachedDataFromDrupal(id);

  return (
    <main>
      <h1>Shell data: {data.date}</h1>
      {/* Everything outside of this suspense boundary will be part of the shell which will be ISRd for each page once it was generated */}
      <Suspense fallback={<div>Loading...</div>}>
        <DynamicData id={id} />
      </Suspense>
    </main>
  );
}
