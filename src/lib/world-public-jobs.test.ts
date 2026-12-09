import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FR_REGIONS,
  US_REGIONS,
  daysUntil,
  frDepartementOf,
  frOfferUrl,
  parseFrCsp,
  parseSemicolonCsv,
  parseUsJoa,
  splitByRegion,
  usRegionOf,
} from "./world-public-jobs.ts";

const T = "2026-12-09";

test("미국 근무지 → 주 코드", () => {
  assert.equal(
    usRegionOf({ city: "Kelly AFB", state: "Texas", country: "United States" }),
    "tx",
  );
  assert.equal(
    usRegionOf({
      city: "Washington",
      state: "District of Columbia",
      country: "United States",
    }),
    "dc",
  );
  assert.equal(
    usRegionOf({
      city: "Anywhere in the U.S. (remote job)",
      state: "",
      country: "United States",
    }),
    "remote",
  );
  assert.equal(
    usRegionOf({ city: "Ramstein", state: "", country: "Germany" }),
    "abroad",
  );
  assert.equal(
    usRegionOf({ city: "Seattle, WA", state: "", country: "United States" }),
    "wa",
  );
  assert.equal(US_REGIONS.length, 58);
});

test("USAJOBS JOA 한 건 → 공고, 마감·취소는 빼요", () => {
  const r = {
    usajobsControlNumber: 826299600,
    hiringAgencyName: "Air National Guard Units",
    hiringDepartmentName: "Department of the Air Force",
    positionTitle: "AIRCRAFT ELECTRICIAN (Title 32)",
    positionOpenDate: "2026-12-07",
    positionCloseDate: "2027-08-31",
    positionOpeningStatus: "Accepting applications",
    appointmentType: "Permanent",
    workSchedule: "Full-time",
    minimumSalary: 33,
    maximumSalary: 39,
    salaryType: "Per Hour",
    teleworkEligible: "N",
    hiringpaths: [
      { hiringPath: "National Guard and reserves" },
      { hiringPath: "The public" },
    ],
    positionlocations: [
      {
        positionLocationCity: "Kelly AFB",
        positionLocationState: "Texas",
        positionLocationCountry: "United States",
      },
    ],
  };
  const j = parseUsJoa(r, T)!;
  assert.equal(j.url, "https://www.usajobs.gov/job/826299600");
  assert.deepEqual(j.regions, ["tx"]);
  assert.equal(j.place, "Kelly AFB, TX");
  assert.equal(j.close, "2027-08-31");
  assert.ok(j.publicOpen);
  assert.ok(j.tags.includes("$33–$39/hr"));
  assert.equal(
    parseUsJoa({ ...r, positionCloseDate: "2026-12-08" }, T),
    undefined,
  );
  assert.equal(
    parseUsJoa({ ...r, positionOpeningStatus: "Job canceled" }, T),
    undefined,
  );
  assert.equal(
    parseUsJoa({ ...r, positionOpenDate: "2026-12-20" }, T),
    undefined,
  );
  const many = parseUsJoa(
    {
      ...r,
      positionlocations: [1, 2, 3].map((i) => ({
        positionLocationCity: `C${i}`,
        positionLocationState: ["Ohio", "Utah", "Iowa"][i - 1],
        positionLocationCountry: "United States",
      })),
    },
    T,
  )!;
  assert.deepEqual(many.regions, ["oh", "ut", "ia"]);
  assert.match(many.place, /\+1 more$/);
});

test("프랑스 데파르트망 판정", () => {
  assert.equal(frDepartementOf("Bouches du Rhône (13)"), "13");
  assert.equal(frDepartementOf("Guyane (973)"), "973");
  assert.equal(
    frDepartementOf(
      "",
      "20 Avenue Saint Sordelin Plage - BP 70217 17640 VAUX SUR MER",
    ),
    "17",
  );
  assert.equal(
    frDepartementOf("", "ESI de Marseille - 13 010 Marseille"),
    "13",
  );
  assert.equal(frDepartementOf("", "20000 Ajaccio"), "2A");
  assert.equal(frDepartementOf("", "rue sans code"), undefined);
  assert.ok(FR_REGIONS.length >= 100);
});

test("CSP 공고 주소는 제목 슬러그 + reference", () => {
  assert.equal(
    frOfferUrl("Agent d'entretien (h/f) - Éducation", "O006260102000050"),
    "https://choisirleservicepublic.gouv.fr/offre-emploi/agent-d-entretien-h-f-education-reference-O006260102000050/",
  );
});

test("세미콜론 CSV: 따옴표 안 줄바꿈·세미콜론", () => {
  const rows = parseSemicolonCsv(
    '﻿a;b;c\n1;"x;y\nz";3\r\n4;"he said ""hi""";6\n',
  );
  assert.deepEqual(rows, [
    ["a", "b", "c"],
    ["1", "x;y\nz", "3"],
    ["4", 'he said "hi"', "6"],
  ]);
});

test("CSP 한 줄 → 공고, 게시 끝난 공고는 빼요", () => {
  const row = {
    "Organisme de rattachement": "Communes",
    Référence: "O006260102000050",
    Versant: "Fonction Publique Territoriale",
    "Nature de l'emploi": "Emploi ouvert aux titulaires et aux contractuels",
    "Intitulé du poste": "Agent d'entretien des écoles (h/f) - Commune de Nice",
    "Localisation du poste": "Alpes Maritimes (06)",
    "Lieu d'affectation": "Hôtel de Ville 5 RUE HOTEL DE VILLE : 06000 Nice",
    "Date de fin de publication par défaut": "01/03/2027",
    "Date de première publication": "02/12/2026",
    Employeur: "",
    Catégorie: "Catégorie C (employé)",
    Télétravail: "Non",
  };
  const j = parseFrCsp(row, T)!;
  assert.deepEqual(j.regions, ["06"]);
  assert.equal(j.close, "2027-03-01");
  assert.equal(j.open, "2026-12-02");
  assert.equal(j.org, "Communes");
  assert.equal(j.place, "Alpes Maritimes · Nice");
  assert.deepEqual(j.tags, [
    "FP Territoriale",
    "Catégorie C",
    "Titulaires et contractuels",
  ]);
  assert.equal(
    parseFrCsp(
      { ...row, "Date de fin de publication par défaut": "01/12/2026" },
      T,
    ),
    undefined,
  );
  assert.deepEqual(
    parseFrCsp(
      { ...row, "Localisation du poste": "", "Lieu d'affectation": "" },
      T,
    )!.regions,
    ["inconnu"],
  );
});

test("지역별로 나누고 마감순", () => {
  const mk = (id: string, regions: string[], close?: string) => ({
    id,
    url: "",
    org: "",
    title: id,
    place: "",
    regions,
    close,
    tags: [],
  });
  const m = splitByRegion([
    mk("a", ["tx", "oh"], "2027-01-10"),
    mk("b", ["tx"], "2026-12-20"),
    mk("c", ["tx"]),
  ]);
  assert.deepEqual(
    m.get("tx")!.map((j) => j.id),
    ["b", "a", "c"],
  );
  assert.deepEqual(
    m.get("oh")!.map((j) => j.id),
    ["a"],
  );
  assert.equal(daysUntil("2026-12-12", T), 3);
});
