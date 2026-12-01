# UmrohPas — Product Planning & Industry-Logic Journal

**Journal opened:** 2026-11-29 (UTC)
**Product owner / domain decision-maker:** User (UmrohPas project owner)
**Repository:** `adillahmedia/UmrohPas`
**Working branch:** `arena/d1dddb5d-umrohpas`
**Purpose:** Maintain a traceable record of product features, revisions, owner consultations about Umroh-market workflows, the risks of ignoring those requirements, implementation evidence, and open questions. This is a living source for a future white paper and LinkedIn portfolio summary.

> **Evidence and attribution note:** This journal was started from the conversation summary and current repository state, not a verbatim archive of every historical chat. Historical entries below are marked as reconstructed where appropriate. Industry premises are attributed to the owner unless an external source is explicitly linked; they are product/domain inputs, not independently verified market-wide claims. As of opening, no external operator/pilgrim interview or regulatory consultation is documented in the accessible record. Do not present owner input as third-party research without obtaining evidence.

## How this journal will be maintained

For each meaningful feature, update, or consultation, add an entry with:

1. **Owner input / decision** — what the owner asked, clarified, or corrected.
2. **Product or industry rationale** — the intended real-world workflow and who it serves.
3. **Risk if ignored** — UX confusion, incorrect matching, invalid assumptions, operational friction, or loss of trust.
4. **Implementation and state** — changed behavior, relevant files, and whether it is planned, in progress, tested, committed, or deployed.
5. **Evidence / provenance** — commit/PR, tests, preview, user-provided rationale, or external source. Separate observed evidence from assumptions.
6. **Open question** — ask the owner when a material business rule is unclear; do not silently invent domain rules.

Record small edits as sub-bullets under the relevant feature rather than creating one entry per code edit. Keep a separate **Superseded decisions** note when a later clarification changes earlier behavior. When publishing, anonymize personal or commercial information unless the owner explicitly approves disclosure.

## Product thesis (owner-provided)

UmrohPas is intended to help people compare Umroh packages without requiring them to search across many travel-provider pages. The product should serve both experienced Umroh buyers and newcomers in one application: newcomers get a less intimidating filter surface, while experienced users can reveal deeper package, route, cabin, price, hotel, and inclusion criteria. The product is meant to model Umroh package decisions rather than copy generic travel-OTA assumptions where those assumptions do not fit.

**Risk if ignored:** A feature-complete interface can become intimidating to first-time users; conversely, oversimplifying the interface can deprive experienced buyers of meaningful Umroh-specific distinctions. Applying generic OTA semantics without checking the Umroh package workflow can make a filter technically functional but conceptually wrong.

## Reconstructed decision and feature log

### 1. Filter foundations, required inputs, and flight/airport dependencies

**Owner inputs / decisions**
- Filter selections need predictable defaults and explicit parent/child behavior. Hierarchical controls use three-state semantics where specified: active green check, inactive-but-selected gray shadow, and unchecked; parent and child state must remain coherent.
- `Bandara Keberangkatan*` and `Rute di Arab Saudi*` are required. Saudi route choices default active; selecting none should warn, and search validation must block incomplete required input.
- Domestic hub direct and international transit choices sit at the same top level as direct flight; airport, flight-type, and airline filters affect one another.
- Airline locking must preserve searchable IATA codes, explain lock reasons, support additive multi-select locking and one-tap unlock, and derive warnings from structured airport/airline categories.

**Rationale and risk if ignored**
- These are not cosmetic defaults: departure airport, route through Saudi cities, and available flight patterns constrain which packages can actually match. Without visible required-field feedback, users can submit an underspecified search; without dependency messaging, apparently missing airlines or routes may look like data errors.
- If child and parent states drift, users cannot tell whether a package is required, excluded, or merely retained in a shadow state.

**Implementation evidence / state**
- Reconstructed from owner requirements and committed feature checkpoints `fe04485` and `0bb5c0c`; initial filter foundation also appears in `d296a08`.
- Required validation, three-state behavior, and compatibility logic were included in the merged PR #1 according to prior project context.

### 2. Umroh Plus tours and Saudi-local tours are different product concepts

**Owner-provided industry model**
The owner specified three destination tiers rather than one undifferentiated “tour” filter:
- **Tier 1 — Plus Utama / multi-day brochure focus:** a major trip component such as Turki, Aqsho, Mesir, and comparable destinations.
- **Tier 2 — Singgah Transit / Sorotan:** a stopover or highlighted destination, generally hours up to one night, including Dubai, Al-Ula, Singapore, Haikou, and comparable destinations.
- **Tier 3 — local Saudi tours:** inclusion-level visits such as Thoif, Makkah, Madinah, Jeddah, and Khaybar, handled under `Harga Termasuk` rather than as international Plus destinations.
- All program scopes are active by default. Al-Ula is Tier 2 and does not itself require international transit. Selecting a non-Saudi Plus destination should automatically enable `Transit Internasional (City Tour)` and explain the change.

**Rationale and risk if ignored**
- A single “Umroh Plus” bucket would mix the trip’s headline destination, a short stopover, and local Saudi inclusions. That can mislead users about trip duration and itinerary scope, distort package matching, and erase the distinction between brochure positioning and included excursion details.
- Treating Al-Ula as an international stopover would create a false transit requirement; failing to activate the needed international-city-tour flight category for other non-Saudi tours could produce zero results or confusing omissions.

**Implementation evidence / state**
- Implemented as a three-tier hierarchy in `DurationProgramFilter`, typed destination catalog, matching helpers, package cards/modals, and demo package data.
- Commit `7f523e6` records the three-tier Plus work and GitHub Pages deployment workflow. PR #1 was reported merged to `main` with merge commit `6dee45d`; deployment reported successful at `https://adillahmedia.github.io/UmrohPas/`.
- Automated TypeScript, production-build, runtime, and SSR checks were reported passing during implementation.

### 3. Newcomer and experienced-user modes in one filter experience

**Owner input / decision**
- Rename the first top-row section to **Pengalaman Umroh**.
- Replace its previous `Durasi` sub-menu with `Tampilan Menu`: a required single-choice control that cannot be empty.
- **Simpel** is the default, with subtitle “Belum pernah umroh atau belum banyak paham industri umroh”. Hide `Rute di Arab Saudi`, `First / Private Jet`, `Cakupan Rute Non-Economy`, and the whole `Harga Termasuk` section while retaining filter values.
- **Lengkap**, with subtitle “Sudah Umroh beberapa kali atau cukup paham industri umroh.”, shows the full filter surface.
- Do this in the same application rather than creating separate pages for the two audiences.

**Rationale and risk if ignored**
- A single progressive-disclosure interface avoids maintaining separate journeys while respecting users’ different levels of familiarity. If all advanced choices are always exposed, newcomers may abandon or misconfigure search; if there is no complete mode, experienced users lose the precision the product is designed to offer.
- Hidden criteria remain active by design. This preserves chosen/default filtering, but may surprise a newcomer if an advanced choice was previously changed in `Lengkap`; consider a subtle “advanced filters still active” indicator as a future UX improvement.

**Implementation evidence / state**
- Implemented in the current working tree through `Filters.menuView`, a default `simple` mode, radio options, and conditional rendering in both landing and sidebar variants.
- Changes remain uncommitted. TypeScript, production build, and SSR visibility checks passed at the time of implementation.

### 4. Departure window, duration, and return-date projection — Umroh-specific calendar semantics

**Owner-provided industry workflow and clarifications**
- The owner rejected the common OTA interpretation in which a calendar’s first click is departure and its second click is homecoming. In this Umroh package-search model, package duration determines homecoming; the user does not independently choose a return date.
- `Durasi` was moved into `Jadwal Berangkat`, beside the existing `Tanggal` sub-menu. Duration choices are multi-select; the date picker selects a single departure date or an inclusive range of departure dates.
- Either click order must work. If the second click is earlier than the first, sort the two chosen dates into the departure-window endpoints; do not erase the first choice or treat either as homecoming.
- The projected homecoming window follows: shortest selected duration + earliest departure through longest selected duration + latest departure. The agreed inclusive rule is an N-day package returns on departure date + N − 1 days.
- Keep the forecast visible under `× Hapus tanggal`, outside the calendar popup, and highlight the projected return window in the calendar.

**Rationale and risk if ignored**
- Generic OTA start/end semantics would label a departure-window boundary as a return date, reject/reinterpret earlier second clicks, and apply the wrong package-date logic. That can exclude valid Umroh packages and make the interface feel unlike how the owner expects Umroh schedules to be compared.
- If date selection is only active after a second click, a user cannot search for one departure date. If forecast bounds do not use selected duration bounds and the departure-window endpoints, the displayed return estimate will not match the user’s chosen criteria.

**Implementation evidence / state**
- `DateRangePicker` now treats both picks as departure-window endpoints; `filterPackages` treats a lone date as a one-day departure window. Active chips show a single date or a range.
- `dateProjection.ts` calculates the homecoming window from the selected duration buckets and departure endpoints, with inclusive day arithmetic. The calendar shades that range; the forecast is also rendered below `Hapus tanggal` when the popup is closed.
- A tested example: departure window 15–20 March and selected durations 9–11 plus 12–14 days yields 23 March through 2 April.
- Current code is uncommitted. TypeScript, production build, and range-formula/order-independence checks passed during the latest iterations.

### 5. `Harga Termasuk` taxonomy and package-level inclusion semantics

**Owner inputs / decisions**
- `Harga Termasuk` has `Umum`, `Khusus`, and `Trending` segments with cross-segment search. `Umum` is two-state; `Khusus` and `Trending` use split-action include/exclude states (`Wajib` / neutral / `Tanpa`) and a paid-upgrade inclusion switch. Exclusions use Rich Garnet `#962642`.
- Under `Khusus > Perlengkapan`, add `Seragam` with Batik, Gamis, Rompi, Jaket; `Utilitas Lain` with Bantal Leher, Syal, Tas Portabel, Buku Tuntunan Umroh, Mukenah (Akhwat); and `Tas Portabel` with Tas Multifungsi, Tas Sandal, Ransel Premium.
- Rename `Tas Selempang` to `Tas Multifungsi`, add its info “Jenis Selempang, Jinjing, dan/atau Pinggang”; rename `Tas Serut` to `Tas Sandal`, add its info “Jenis Pouch, Serut, dan/atau Tote”; remove `Tas Jinjing` as a separate option.
- The assistant implemented Seragam and Tas Portabel variants as OR groups for inclusion (a package may carry one variant), with AND behavior for exclusions; direct utility leaves and Koper children use AND. Preserve the parent/child three-state interaction.

**Rationale and risk if ignored**
- Generic labels can hide important differences in what a pilgrim receives. If variants are treated as unrelated mandatory requirements, selecting two variants could eliminate valid packages; if an exclusion behaves as OR, packages containing a prohibited variant could slip through. Removing the separate Jinjing option also avoids double-counting one real-world bag under multiple adjacent labels.
- Data must exercise every leaf; otherwise a filter can look complete but return no meaningful results.

**Implementation evidence / state**
- Types, labels, filter normalization/matching/chips, nested UI, and package demo data were updated. Package data was migrated off legacy generic `seragam`, `tas_selempang`, `tas_serut`, and `tas_jinjing` keys to current keys.
- Automated package-key coverage checks reported all twelve newly added inclusion leaf keys had base or upgrade examples. TypeScript/build and earlier matching smoke tests passed.
- These changes remain uncommitted in the working tree.

### 6. Travel figures: accompaniment is not the same as affiliation

**Owner-provided industry distinction**
- The owner explicitly distinguished **Mendampingi** from **Pemilik & Afiliasi**. A figure may be affiliated with a travel provider without accompanying a given package.
- The combined affiliation scope includes internal roles (such as travel owner/executive) and external associations (artist ambassador/influencer; adviser/mentor/preacher roles were also described by the owner).
- The parent label is `Pemilik & Afiliasi`; sub-options for `Pemilik` and `Ambasador` were subsequently removed because the parent scope is unified. Its info text explains that an affiliation supports searching based on the user's trust in a figure's association with a travel provider, even when that figure may not accompany the package.

**Rationale and risk if ignored**
- Collapsing affiliation into accompaniment can falsely imply that a figure will be physically present on a departure. Conversely, discarding affiliation because the figure does not accompany a trip would remove a separate trust/discovery signal that the owner considers useful.
- Ambiguous role labels can misrepresent a person’s relationship to a travel provider and undermine user trust; the UI therefore distinguishes the accompanying role from the unified affiliation scope.

**Implementation evidence / state**
- `TravelTokohFilter` displays Mendampingi and unified Pemilik & Afiliasi. Normalization and role matching include both owner and ambassador affiliation records when the combined scope is enabled. Package cards/modals still display role context.
- The owner edited the final info paragraph to remove “afiliasinya”; latest wording is tracked in the UI component.
- Current changes are uncommitted; TypeScript/build and role-matching smoke tests passed.

### 7. Price, currency, rooms, hotels, and duration signals

**Owner inputs / decisions (reconstructed from project context)**
- Room occupancy is a multi-select with Quad default and cannot be left empty; handle max-Triple and Quint+ anomalies.
- Price begins at IDR 21 million (with Kemenhaj RI context), uses tiered increments, and displays USD/SAR converted using the BSI exchange rate (`Kurs BSI`). A later Part 1C is reserved for baby/infant/child age categories and special-needs pricing nuances.
- Hotel search includes independent Bintang and Jarak controls and a one-way prerequisite relationship before Nama filtering. Distance ranges support 0–1000 m in 50 m increments, 1000–2000 m in 200 m increments, and open-ended `2 km+`.
- Landing layout preserves two-column horizontal row alignment rather than masonry; duration controls remain two columns on mobile.

**Rationale and risk if ignored**
- Room capacity, child pricing, currencies, and proximity to the Haram/Nabawi can materially change package suitability and total cost. Treating them as generic price/name fields can give misleading comparisons or filter out relevant hotels before a user can find them.
- Exact pricing and official rate claims require timestamped authoritative sources before publication; do not use this journal alone as proof of current exchange rates or official guidance.

**Implementation evidence / state**
- Hotel `2 km+`, room/price filters, currency helpers, and hotel search were included in the `4663bf1` checkpoint; these features were included in merged PR #1 per prior context.
- Part 1C remains deferred. The actual sources and date/rate snapshots used to validate Kemenhaj/BSI assumptions are not preserved in the available chat summary and need to be added before external publication.

### 8. Platform identity, package presentation, and deployment

**Owner decisions / product work**
- Use the product name **UmrohPas**, replacing the former `Umrohin` branding.
- Present package details in cards and a modal, including route, hotels, inclusions, cabin and Plus tour information relevant to the new filters.
- Deploy the Vite application through GitHub Pages.

**Risk if ignored**
- Inconsistent brand naming weakens recall and portfolio coherence. Filter behavior without clear package-level explanation makes result matching hard to trust. A deploy pipeline without a production check can leave the public experience broken or out of sync with the product story.

**Evidence / state**
- Branding, card/modal details, and deployment workflow are in commits `4663bf1` and `7f523e6`.
- Prior context reports PR #1 merged and deployment run `46391202089` succeeded; public URL: `https://adillahmedia.github.io/UmrohPas/`.
- Live Preview used during current iteration: `https://5173-i2atg3sjlnu01t6513dnd.e2b.app`.

## Current working-tree checkpoint

At journal creation, the branch has the following uncommitted work beyond `7f523e6`:

- `Pengalaman Umroh` with a default `Simpel` / optional `Lengkap` menu-visibility mode.
- `Durasi` moved into `Jadwal Berangkat` alongside `Tanggal`.
- Departure-date interval semantics, single-date filtering, return-window projection using selected duration bounds, two-click order-independent range selection, calendar highlighting, and persistent forecast below `Hapus tanggal`.
- Expanded `Perlengkapan` options and bag taxonomy changes.
- Unified `Pemilik & Afiliasi` UI and supporting role-filter logic.

Files currently modified/untracked include `AirlineCabinFilter.tsx`, `DateRangePicker.tsx`, `DurationProgramFilter.tsx`, `FilterFields.tsx`, `IncludedFilter.tsx`, `TravelTokohFilter.tsx`, `ui.tsx`, `constants.ts`, `packages.ts`, `Landing.tsx`, `types.ts`, `utils/filters.ts`, plus new `DepartureDateFilter.tsx` and `utils/dateProjection.ts`.

Latest reported verification: `npx tsc --noEmit`, Vite production build, `git diff --check`, and focused runtime tests passed. These changes have **not** been committed or pushed.

## Open validation and publication questions

1. **Industry validation:** Which owner inputs are based on direct work experience, interviews with Umroh operators/pilgrims, current regulations, or market observation? Record source, date, and permission to cite for the white paper.
2. **Official rates and policy:** Preserve dated source links/snapshots for BSI exchange-rate logic and Kemenhaj RI price references before stating them as factual in a public document.
3. **Hidden advanced filters:** In `Simpel`, retained advanced settings still affect matching. Consider a discreet notice or indicator so users are not surprised by fewer results.
4. **MVP scope:** Complete deferred Part 1C child/infant/baby and special-needs price logic, and record validation outcomes.
5. **Portfolio evidence:** Keep links to relevant PRs/commits, screenshots, build/runtime checks, and before/after behaviors. Separate shipped work from prototype behavior and owner requirements from independently validated outcomes.

## Superseded or clarified decisions

- `Durasi & Program` became **Pengalaman Umroh**. Duration moved to **Jadwal Berangkat**; the experience menu’s former duration slot became **Tampilan Menu**.
- Generic Seragam became specific uniform variants. Tas Selempang/Tas Serut/Tas Jinjing became the current bag taxonomy (`Tas Multifungsi`, `Tas Sandal`, `Ransel Premium`), with separate info explanations for the first two.
- `Afiliasi` became **Pemilik & Afiliasi** and its visible child options were removed; the filter still matches both underlying affiliation roles.
- Calendar date endpoints are departure-window endpoints in either click order, not an outbound/return pair. Return is an estimate derived from duration and departure boundaries.
