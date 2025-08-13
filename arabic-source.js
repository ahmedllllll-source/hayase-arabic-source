// ====================
// إعدادات قابلة للتخصيص
// ====================
const FEED_URL = "https://example.com/arabic-torrents.rss"; // لاحقًا هنبدّلها برابط عربي فعلي (ويكون CORS شغال)

/**
 * مثال: دالة تساعدنا نقرا RSS بسيط ونحوّله لعناصر
 */
async function fetchRss(url) {
  const res = await fetch(url, { headers: { "accept": "application/xml,text/xml,*/*" } });
  if (!res.ok) throw new Error("Failed to fetch RSS");
  const xml = await res.text();
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const items = [...doc.querySelectorAll("item")].map((it) => {
    const title = it.querySelector("title")?.textContent?.trim() || "No title";
    const link = it.querySelector("link")?.textContent?.trim() || "";
    const enclosureMagnet = it.querySelector("enclosure[url^='magnet:']")?.getAttribute("url");
    const magnet = enclosureMagnet || (link.startsWith("magnet:") ? link : null);
    const size = it.querySelector("torrent\:contentLength, contentLength")?.textContent || null;
    const seeds = Number(it.querySelector("torrent\:seeds, seeds")?.textContent || 0);
    const peers = Number(it.querySelector("torrent\:peers, peers")?.textContent || 0);
    return { title, magnet: magnet || link, size, seeds, peers };
  });
  return items;
}

// ====================
// تعريف المصدر
// ====================
const Source = {
  id: "arabic-source",
  name: "Arabic Source (Demo)",

  async search(query, page = 1) {
    const all = await fetchRss(FEED_URL);
    const q = String(query || "").toLowerCase();
    const filtered = q ? all.filter((i) => i.title.toLowerCase().includes(q)) : all;

    return {
      items: filtered.map((i) => ({
        title: i.title,
        magnet: i.magnet,
        size: i.size,
        seeds: i.seeds,
        peers: i.peers
      })),
      nextPage: null
    };
  },

  async info(item) {
    return { ...item, description: "Arabic source demo" };
  }
};

try { if (typeof registerSource === "function") registerSource(Source); } catch (_) {}
export default Source;
