import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTrack, haversineM, trimEnds, projector, summarize } from "./run-heatmap.ts";

const gpx = `<?xml version="1.0"?><gpx version="1.1" creator="x"><trk><trkseg>
<trkpt lat="37.5665" lon="126.9780"><time>2026-11-01T06:00:00Z</time></trkpt>
<trkpt lat='37.5755' lon='126.9780'/>
<trkpt lat="37.5845" lon="126.9780"></trkpt>
</trkseg></trk></gpx>`;

const tcx = `<TrainingCenterDatabase><Activities><Activity Sport="Running"><Id>2026-10-05T07:00:00Z</Id><Lap><Track>
<Trackpoint><Position><LatitudeDegrees>35.1796</LatitudeDegrees><LongitudeDegrees>129.0756</LongitudeDegrees></Position></Trackpoint>
<Trackpoint><Position><LatitudeDegrees>35.1796</LatitudeDegrees><LongitudeDegrees>129.0866</LongitudeDegrees></Position></Trackpoint>
</Track></Lap></Activity></Activities></TrainingCenterDatabase>`;

test("GPX 점과 거리·날짜를 읽어요", () => {
  const t = parseTrack(gpx, "a.gpx")!;
  assert.equal(t.points.length, 3);
  assert.equal(t.start, "2026-11-01");
  assert.ok(Math.abs(t.km - 2.0) < 0.01, String(t.km)); // 위도 0.018도 ≈ 2.0km
});

test("TCX 점을 읽어요", () => {
  const t = parseTrack(tcx, "b.tcx")!;
  assert.equal(t.points.length, 2);
  assert.equal(t.start, "2026-10-05");
  assert.ok(t.km > 0.9 && t.km < 1.1, String(t.km));
});

test("GPX·TCX가 아니거나 점이 모자라면 null", () => {
  assert.equal(parseTrack("<html></html>"), null);
  assert.equal(parseTrack(`<gpx><trkpt lat="1" lon="2"/></gpx>`), null);
});

test("하버사인: 서울-부산 약 325km", () => {
  const d = haversineM([37.5665, 126.978], [35.1796, 129.0756]) / 1000;
  assert.ok(d > 320 && d < 330, String(d));
});

test("시작·끝 자르기", () => {
  const p = parseTrack(gpx)!.points; // 1km 간격 3점
  assert.equal(trimEnds(p, 0).length, 3);
  assert.deepEqual(trimEnds(p, 500), [p[1]]);
  assert.equal(trimEnds(p, 1500).length, 0);
});

test("투영은 상자 안에 들어오고 북쪽이 위", () => {
  const t = parseTrack(gpx)!.points;
  const pr = projector([t], 1000, 1000, 40);
  for (const pt of t) { const [x, y] = pr(pt); assert.ok(x >= 39 && x <= 961 && y >= 39 && y <= 961); }
  assert.ok(pr(t[2])[1] < pr(t[0])[1]);
});

test("요약", () => {
  const s = summarize([parseTrack(gpx)!, parseTrack(tcx)!]);
  assert.equal(s.count, 2);
  assert.equal(s.from, "2026-10-05");
  assert.equal(s.to, "2026-11-01");
  assert.ok(s.km > 2.9 && s.km < 3.1);
});

test("가장 많이 달린 동네만 남기기", async () => {
  const { focusTracks } = await import("./run-heatmap.ts");
  const seoul = parseTrack(gpx)!, busan = parseTrack(tcx)!;
  const kept = focusTracks([seoul, seoul, seoul, busan], 15);
  assert.equal(kept.length, 3);
  assert.equal(focusTracks([seoul, busan], 15).length, 2);
});
