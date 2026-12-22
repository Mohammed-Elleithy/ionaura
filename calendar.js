/* School calendar for house points.
   House points add up through each term and pause during holidays.
   Dates are inclusive (from = first day off, to = last day off).
   midTerm: true = a short holiday inside a term (house points pause, but the term carries on). */
window.IONAURA_CALENDAR = {
  yearStart: "2026-09-01",
  breaks: [
    { name: "Half-term holiday", from: "2026-10-26", to: "2026-10-30", midTerm: true },
    { name: "Christmas holiday", from: "2026-12-19", to: "2027-01-04" },
    { name: "Carnival holiday", from: "2027-02-08", to: "2027-02-12", midTerm: true },
    { name: "Easter holiday", from: "2027-03-20", to: "2027-04-06" },
    { name: "School holiday", from: "2027-05-27", to: "2027-05-28", midTerm: true },
    { name: "National holiday", from: "2027-06-10", to: "2027-06-10", midTerm: true },
    { name: "Summer holiday", from: "2027-07-03", to: "2027-08-31" }
  ]
};
