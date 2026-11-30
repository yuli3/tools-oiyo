// 내 달리기 히트맵 (2026-11-30). GPX·TCX 파일을 브라우저 안에서만 읽어 경로를 겹쳐 그려요.
// 파일은 서버로 보내지 않아요. FIT(바이너리)는 읽지 않아요 — 가민·스트라바에서 GPX로 내보내면 돼요.

export type LatLon = [number, number];
export interface Track { name: string; points: LatLon[]; start?: string; km: number }

const num = (s: string | undefined) => (s == null ? NaN : Number(s));

/** GPX(trkpt·rtept) 또는 TCX(Trackpoint의 LatitudeDegrees·LongitudeDegrees)를 읽어요. */
export function parseTrack(text: string, name = "track"): Track | null {
  const pts: LatLon[] = [];
  if (/<gpx[\s>]/i.test(text)) {
    const re = /<(?:trkpt|rtept)\b([^>]*)>/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const lat = num(/\blat\s*=\s*["']([^"']+)["']/i.exec(m[1])?.[1]);
      const lon = num(/\blon\s*=\s*["']([^"']+)["']/i.exec(m[1])?.[1]);
      if (Number.isFinite(lat) && Number.isFinite(lon)) pts.push([lat, lon]);
    }
  } else if (/<TrainingCenterDatabase[\s>]/i.test(text)) {
    const re = /<LatitudeDegrees>([^<]+)<\/LatitudeDegrees>\s*<LongitudeDegrees>([^<]+)<\/LongitudeDegrees>/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const lat = num(m[1]), lon = num(m[2]);
      if (Number.isFinite(lat) && Number.isFinite(lon)) pts.push([lat, lon]);
    }
  } else return null;
  const valid = pts.filter(([a, b]) => Math.abs(a) <= 90 && Math.abs(b) <= 180 && !(a === 0 && b === 0));
  if (valid.length < 2) return null;
  const start = /<time>([^<]+)<\/time>/i.exec(text)?.[1] ?? /<Id>([^<]+)<\/Id>/i.exec(text)?.[1];
  return { name, points: valid, start: start?.slice(0, 10), km: pathKm(valid) };
}

export function haversineM([la1, lo1]: LatLon, [la2, lo2]: LatLon): number {
  const R = 6371008.8, r = Math.PI / 180;
  const dLa = (la2 - la1) * r, dLo = (lo2 - lo1) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pathKm(p: LatLon[]): number {
  let m = 0;
  for (let i = 1; i < p.length; i++) m += haversineM(p[i - 1], p[i]);
  return m / 1000;
}

/** 집 위치가 드러나지 않게 시작·끝에서 각각 meters만큼 잘라요(스트라바의 개인정보 구역과 같은 생각). */
export function trimEnds(p: LatLon[], meters: number): LatLon[] {
  if (meters <= 0) return p;
  const cut = (arr: LatLon[]) => {
    let d = 0, i = 1;
    for (; i < arr.length; i++) { d += haversineM(arr[i - 1], arr[i]); if (d >= meters) break; }
    return i;
  };
  const a = cut(p);
  const b = p.length - 1 - cut([...p].reverse());
  return a <= b ? p.slice(a, b + 1) : [];
}

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

/** 모든 경로를 한 상자에 맞춰 화면 좌표로 바꿔요(웹 메르카토르, 가로세로 비율 유지, 여백 pad). */
export function projector(tracks: LatLon[][], w: number, h: number, pad = 40) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const t of tracks) for (const [la, lo] of t) {
    const y = mercY(la);
    if (lo < x0) x0 = lo; if (lo > x1) x1 = lo; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const sx = ((x1 - x0) * Math.PI) / 180 || 1e-9, sy = y1 - y0 || 1e-9;
  const s = Math.min((w - 2 * pad) / sx, (h - 2 * pad) / sy);
  const ox = (w - sx * s) / 2, oy = (h - sy * s) / 2;
  return ([la, lo]: LatLon): [number, number] => [ox + (((lo - x0) * Math.PI) / 180) * s, oy + (y1 - mercY(la)) * s];
}

export function summarize(tracks: Track[]) {
  const km = tracks.reduce((a, t) => a + t.km, 0);
  const dates = tracks.map((t) => t.start).filter(Boolean).sort() as string[];
  return { count: tracks.length, km, from: dates[0], to: dates[dates.length - 1], longest: tracks.reduce((a, t) => Math.max(a, t.km), 0) };
}

/** 다른 도시에서 한 번 뛴 기록 때문에 그림이 작아지지 않게, 시작점이 가장 많이 모인 곳 반경 km 안의 기록만 남겨요. */
export function focusTracks<T extends { points: LatLon[] }>(tracks: T[], km: number): T[] {
  if (tracks.length < 3) return tracks;
  const starts = tracks.map((t) => t.points[0]);
  let best = starts[0], bestN = -1;
  for (const s of starts) {
    const n = starts.filter((o) => haversineM(s, o) <= km * 1000).length;
    if (n > bestN) { bestN = n; best = s; }
  }
  return tracks.filter((t) => haversineM(t.points[0], best) <= km * 1000);
}
