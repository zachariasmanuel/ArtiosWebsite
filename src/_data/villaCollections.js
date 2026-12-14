import { readFileSync } from "node:fs";
const villas = JSON.parse(readFileSync(new URL("./villas.json", import.meta.url)));

// A collection is only published when real inventory backs it (min 3 villas).
const defs = [
  {
    slug: "private-pool-villas",
    name: "Private Pool Villas",
    blurb: "A pool that's yours alone, from first swim to midnight dip.",
    test: v => v.features.privatePool,
    cover: "villa-casa-by-artios",
    query: "features=privatePool",
  },
  {
    slug: "group-villas",
    name: "Villas for Groups of 8+",
    blurb: "Room for the whole crew: celebrations, reunions, family getaways.",
    test: v => v.guestsMax >= 8,
    cover: "villa-lake-mountain-by-artios",
    query: "guests=8",
  },
  {
    slug: "pet-friendly-villas",
    name: "Pet-Friendly Villas",
    blurb: "Bring the whole family, four-legged members included.",
    test: v => v.features.petFriendly,
    cover: "mandre-house-by-artios",
    query: "features=petFriendly",
  },
  {
    slug: "near-the-beach",
    name: "Near the Beach",
    blurb: "Sand, surf and sundowners, minutes from your door.",
    test: v => v.features.nearBeach,
    cover: "oruwa-by-artios",
    query: "features=nearBeach",
  },
];

export default defs
  .map(d => {
    const members = villas.filter(d.test);
    // Distinct cover per collection: preferred villa if it qualifies, else first member.
    const coverVilla = members.find(v => v.slug === d.cover) || members[0];
    return { ...d, villas: members.map(v => v.slug), image: coverVilla?.images[0] };
  })
  .filter(d => d.villas.length >= 3)
  .map(({ test, cover, ...rest }) => rest);
