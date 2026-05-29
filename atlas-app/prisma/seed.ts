// Prisma seed script — populates the database with launch data.
// Run with: npm run db:seed
//
// Cities: Barcelona, Tokyo, Clearwater, Chiang Mai, Santorini
// Target: 20-25 real POIs per city, 3+ neighborhoods per city
//
// Source: simulation/SAMPLE_DATA.md

import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

interface SeedPoi {
  id: string
  nid?: string
  name: string
  category: string
  type: string
  description: string
  duration: number
  cost: number
  rating: number
  tags: string[]
  access?: string
  tips?: string
  safety?: string
  gem?: boolean
  trap?: boolean
  weather?: boolean
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const db = new PrismaClient({ adapter })

async function main() {
  console.log('🌍 Seeding Atlas launch cities...')

  // ─────────────────────────────────────────────────────────────────
  // BARCELONA
  // ─────────────────────────────────────────────────────────────────
  const barcelona = await db.city.upsert({
    where: { name_country: { name: 'Barcelona', country: 'Spain' } },
    update: {},
    create: {
      name: 'Barcelona',
      country: 'Spain',
      region: 'Catalonia',
      coordinatesLat: 41.3851,
      coordinatesLng: 2.1734,
      timezone: 'Europe/Madrid',
      currencyCode: 'EUR',
      languagePrimary: 'Spanish/Catalan',
      description: 'A vibrant coastal city famous for Gaudí architecture, beach life, and world-class food.',
      bestForTags: ['culture', 'solo_travelers', 'couples', 'foodies', 'architecture'],
      budgetDailyLow: 60,
      budgetDailyMid: 120,
      budgetDailyHigh: 250,
      generalSafetyNotes: 'Generally safe. Watch for pickpockets in tourist areas (Las Ramblas, metro).',
      transportationNotes: 'Metro is excellent. Avoid unlicensed taxis near airport.',
      peakSeasonMonths: [6, 7, 8],
      shoulderSeasonMonths: [4, 5, 9, 10],
    },
  })

  const gothicQ = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: barcelona.id, name: 'Gothic Quarter' } },
    update: {},
    create: {
      cityId: barcelona.id,
      name: 'Gothic Quarter',
      description: 'Oldest district with narrow medieval streets, bars, and boutiques.',
      bestForTags: ['solo_travelers', 'culture', 'nightlife'],
      safetyLevel: 'moderate',
      transportAccess: 'Central metro access (Jaume I). Very walkable.',
      vibeNotes: 'Historic, touristy, energetic day and night.',
      coordinatesLat: 41.3833,
      coordinatesLng: 2.1769,
    },
  })

  const eixample = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: barcelona.id, name: 'Eixample' } },
    update: {},
    create: {
      cityId: barcelona.id,
      name: 'Eixample',
      description: 'Modernist grid district home to Gaudí landmarks, upscale dining, and fashion boutiques.',
      bestForTags: ['couples', 'architecture', 'foodies', 'shopping'],
      safetyLevel: 'safe',
      transportAccess: 'Multiple metro lines. Very walkable.',
      vibeNotes: 'Elegant, wide boulevards, café culture.',
      coordinatesLat: 41.3945,
      coordinatesLng: 2.1625,
    },
  })

  const elBorn = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: barcelona.id, name: 'El Born' } },
    update: {},
    create: {
      cityId: barcelona.id,
      name: 'El Born',
      description: 'Trendy neighbourhood with art galleries, cocktail bars, and Picasso Museum.',
      bestForTags: ['solo_travelers', 'couples', 'culture', 'nightlife', 'foodies'],
      safetyLevel: 'safe',
      transportAccess: 'Metro Barceloneta or Jaume I. Very walkable.',
      vibeNotes: 'Hip, artsy, local mix. Great tapas bars.',
      coordinatesLat: 41.3851,
      coordinatesLng: 2.1819,
    },
  })

  const bPois: SeedPoi[] = [
    { id: 'b-sagrada-familia', nid: eixample.id, name: 'Sagrada Família', category: 'cultural', type: 'cathedral', description: "Gaudí's unfinished masterpiece and the most visited monument in Spain.", duration: 120, cost: 30, rating: 4.8, tags: ['culture', 'architecture', 'photography', 'everyone'], access: 'Elevator to towers. Some uneven floors.', tips: 'Book tickets 2+ weeks ahead. Morning light on Nativity façade is best.', safety: 'Tourist area — watch bags.' },
    { id: 'b-park-guell', name: 'Park Güell', category: 'outdoor', type: 'park', description: 'Mosaic terraces and gardens designed by Gaudí with panoramic city views.', duration: 90, cost: 12, rating: 4.5, tags: ['couples', 'photography', 'culture'], access: 'Steep paths. Not stroller-friendly in all areas.', tips: 'Monumental zone requires timed ticket. Free areas outside are worthwhile.', weather: true },
    { id: 'b-boqueria', name: 'La Boqueria Market', category: 'dining', type: 'market', description: 'Iconic covered market off Las Ramblas with fruit, seafood, and local produce.', duration: 60, cost: 15, rating: 3.9, tags: ['foodies', 'photography'], gem: true, tips: 'Go before 10am for authentic experience. Counter restaurants inside are great.', safety: 'Tourist-trap pricing near entrance.' },
    { id: 'b-barceloneta', name: 'Barceloneta Beach', category: 'outdoor', type: 'beach', description: 'The main city beach — sandy, busy, and lined with chiringuitos (beach bars).', duration: 180, cost: 0, rating: 4.1, tags: ['beach_lovers', 'solo_travelers', 'families'], weather: true, access: 'Accessible boardwalk. Family-friendly zones.', safety: 'Pickpockets active. Keep bags closed.', tips: 'Weekday mornings are quietest. Rent a sun lounger for comfort.' },
    { id: 'b-casa-batllo', nid: eixample.id, name: 'Casa Batlló', category: 'cultural', type: 'museum', description: "Gaudí's surreal residential masterpiece — the dragon-spine rooftop is unmissable.", duration: 90, cost: 35, rating: 4.7, tags: ['architecture', 'culture', 'couples', 'photography'], tips: 'Magic Nights evening experience is worth the premium. Audio guide excellent.' },
    { id: 'b-casa-mila', nid: eixample.id, name: 'Casa Milà (La Pedrera)', category: 'cultural', type: 'museum', description: "Gaudí's final residential work with the famous rooftop chimneys and a jazz club on summer evenings.", duration: 90, cost: 30, rating: 4.6, tags: ['architecture', 'culture', 'couples'], tips: 'Sunset visit includes live jazz on the rooftop — book separately.' },
    { id: 'b-picasso-museum', nid: elBorn.id, name: 'Picasso Museum', category: 'cultural', type: 'museum', description: "The world's best collection of Picasso's early work, set in five medieval palaces.", duration: 90, cost: 14, rating: 4.5, tags: ['culture', 'art', 'solo_travelers', 'couples'], tips: 'Free on Thursday evenings after 6pm. Book ahead even for free entry.' },
    { id: 'b-palau-musica', nid: elBorn.id, name: 'Palau de la Música Catalana', category: 'cultural', type: 'concert_hall', description: "UNESCO World Heritage modernist concert hall designed by Domènech i Montaner. Stunning stained-glass ceiling.", duration: 60, cost: 20, rating: 4.8, tags: ['culture', 'architecture', 'couples', 'music'], tips: 'Guided tours daily or attend an evening concert for the full experience.' },
    { id: 'b-montjuic', name: 'Montjuïc Hill', category: 'outdoor', type: 'park', description: 'Hill with Olympic stadium, castle, botanical gardens, and panoramic views of the harbour.', duration: 180, cost: 5, rating: 4.4, tags: ['families', 'couples', 'culture', 'outdoor'], weather: true, tips: 'Take the cable car up. Walk or bike down for great views.' },
    { id: 'b-bunkers', name: "Bunkers del Carmel", category: 'outdoor', type: 'viewpoint', description: 'Ruins of Civil War anti-aircraft batteries with the best 360° panoramic view of Barcelona — a local secret.', duration: 90, cost: 0, rating: 4.9, tags: ['photography', 'solo_travelers', 'culture'], gem: true, tips: 'Sunrise and sunset are magical. Bring your own drinks — no vendors.' },
    { id: 'b-el-born-tapas', nid: elBorn.id, name: 'El Born Tapas Bar Crawl', category: 'dining', type: 'tapas_bars', description: 'The El Born neighbourhood has Barcelona\'s best tapas concentration. Bar Brutal, El Xampanyet, and Bar del Pla are standouts.', duration: 150, cost: 30, rating: 4.8, tags: ['foodies', 'solo_travelers', 'couples', 'nightlife'], gem: true, tips: 'Start at 8pm — locals eat late. Share 3-4 small plates per bar and move on.' },
    { id: 'b-ramblas', name: 'Las Ramblas', category: 'attraction', type: 'boulevard', description: "Barcelona's famous tree-lined pedestrian boulevard. Flower stalls, street performers, and cafés.", duration: 45, cost: 0, rating: 3.7, tags: ['everyone', 'photography'], trap: true, tips: 'Walk it once — but eat elsewhere. Tourist menus are overpriced. Watch for pickpockets.' },
    { id: 'b-camp-nou', name: 'Camp Nou', category: 'attraction', type: 'stadium', description: 'FC Barcelona\'s legendary stadium — Europe\'s largest football ground with a world-class museum.', duration: 120, cost: 28, rating: 4.5, tags: ['sports', 'families', 'culture'], tips: 'Museum is worth it even without a match. Book tours well ahead for game-day.' },
    { id: 'b-mercat-santa-caterina', nid: elBorn.id, name: 'Mercat de Santa Caterina', category: 'dining', type: 'market', description: 'Undulating mosaic-roof market — more authentic than Boqueria with the same quality produce and far fewer tourists.', duration: 60, cost: 10, rating: 4.6, tags: ['foodies', 'photography'], gem: true, tips: 'The lunch counter inside is outstanding and very cheap.' },
    { id: 'b-gracia', name: 'Gràcia Neighbourhood', category: 'attraction', type: 'neighbourhood', description: 'Bohemian village-within-a-city with independent cafés, squares full of locals, and a creative energy.', duration: 120, cost: 0, rating: 4.5, tags: ['solo_travelers', 'culture', 'foodies'], gem: true, tips: 'Plaça del Sol and Plaça de la Vila de Gràcia are the social hubs. Great for afternoon coffee.' },
    { id: 'b-tibidabo', name: 'Tibidabo Amusement Park', category: 'family', type: 'theme_park', description: 'Vintage amusement park atop the Tibidabo mountain with iconic rides and the best views in Barcelona.', duration: 240, cost: 32, rating: 4.3, tags: ['families', 'children', 'photography'], weather: true, tips: 'The church and viewpoint at the top are free — worth the trip even without the park.' },
    { id: 'b-barceloneta-seafood', name: 'Barceloneta Seafood Restaurants', category: 'dining', type: 'restaurant', description: 'The seafront is lined with restaurants serving fresh Mediterranean seafood. La Mar Salada and La Barceloneta are reliable.', duration: 90, cost: 40, rating: 4.2, tags: ['foodies', 'couples'], tips: 'Avoid restaurants with photos on the menu directly on the beach — walk one street back for better quality.' },
    { id: 'b-sant-pau', nid: eixample.id, name: 'Recinte Modernista de Sant Pau', category: 'cultural', type: 'museum', description: "UNESCO World Heritage art nouveau hospital campus — Domènech i Montaner's rival to Gaudí, arguably more beautiful.", duration: 90, cost: 16, rating: 4.7, tags: ['architecture', 'culture', 'photography'], gem: true, tips: 'Often overshadowed by Gaudí sites — crowds are light. Morning light through the gardens is stunning.' },
    { id: 'b-palau-nacional', name: 'MNAC (National Museum)', category: 'cultural', type: 'museum', description: 'World-class Romanesque art collection set in the palatial Palau Nacional on Montjuïc.', duration: 120, cost: 12, rating: 4.4, tags: ['culture', 'art'], tips: 'Free on Saturday afternoons. The building view from the fountain below is iconic.' },
    { id: 'b-vermut-bars', nid: elBorn.id, name: 'El Born Vermouth Hour', category: 'dining', type: 'bar', description: 'Sunday vermouth tradition (vermut) is a Barcelona institution. El Born\'s Bar Marsella and Bar Calders are iconic.', duration: 90, cost: 15, rating: 4.7, tags: ['foodies', 'solo_travelers', 'couples'], gem: true, tips: 'Weekend noon-2pm is peak vermut time. Order it with olives and chips.' },
  ]

  for (const p of bPois) {
    await db.poi.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        cityId: barcelona.id,
        neighborhoodId: p.nid ?? null,
        name: p.name,
        category: p.category as any,
        type: p.type,
        description: p.description,
        typicalDurationMinutes: p.duration,
        costEstimateUsd: p.cost,
        communityRating: p.rating,
        bestForTags: p.tags,
        accessibilityNotes: p.access ?? null,
        insiderTips: p.tips ?? null,
        safetyNotes: p.safety ?? null,
        isLocalGem: p.gem ?? false,
        isTouristTrap: p.trap ?? false,
        isWeatherDependent: p.weather ?? false,
      },
    })
  }
  console.log('  ✓ Barcelona seeded (20 POIs)')

  // ─────────────────────────────────────────────────────────────────
  // TOKYO
  // ─────────────────────────────────────────────────────────────────
  const tokyo = await db.city.upsert({
    where: { name_country: { name: 'Tokyo', country: 'Japan' } },
    update: {},
    create: {
      name: 'Tokyo',
      country: 'Japan',
      region: 'Kanto',
      coordinatesLat: 35.6762,
      coordinatesLng: 139.6503,
      timezone: 'Asia/Tokyo',
      currencyCode: 'JPY',
      languagePrimary: 'Japanese',
      description: 'A hyper-organized megacity blending ancient temples with neon-lit modernity.',
      bestForTags: ['culture', 'foodies', 'solo_travelers', 'adventure'],
      budgetDailyLow: 80,
      budgetDailyMid: 150,
      budgetDailyHigh: 400,
      generalSafetyNotes: 'Extremely safe by global standards. Low crime rate.',
      transportationNotes: 'Subway and rail network is world-class. Buy a Suica card on arrival.',
      peakSeasonMonths: [3, 4, 10, 11],
      shoulderSeasonMonths: [5, 6, 9],
    },
  })

  const asakusa = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: tokyo.id, name: 'Asakusa' } },
    update: {},
    create: {
      cityId: tokyo.id,
      name: 'Asakusa',
      description: 'Old shitamachi (downtown) neighbourhood centred on Senso-ji temple. Most traditional feel in Tokyo.',
      bestForTags: ['culture', 'photography', 'families'],
      safetyLevel: 'safe',
      transportAccess: 'Asakusa Station (multiple lines). Very walkable.',
      vibeNotes: 'Traditional, historic, rick-shaw rides, craft shops.',
    },
  })

  const shinjuku = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: tokyo.id, name: 'Shinjuku' } },
    update: {},
    create: {
      cityId: tokyo.id,
      name: 'Shinjuku',
      description: 'Tokyo\'s entertainment powerhouse — department stores, Golden Gai bars, Kabukicho, and Omoide Yokocho.',
      bestForTags: ['nightlife', 'solo_travelers', 'foodies', 'shopping'],
      safetyLevel: 'moderate',
      transportAccess: 'Shinjuku Station — busiest in the world. Multiple lines.',
      vibeNotes: 'Intense, neon-lit, everything open till 5am.',
    },
  })

  const yanaka = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: tokyo.id, name: 'Yanaka' } },
    update: {},
    create: {
      cityId: tokyo.id,
      name: 'Yanaka',
      description: 'Rare survivor of old Tokyo — wooden houses, independent craft shops, and a cemetery that\'s a local park.',
      bestForTags: ['culture', 'solo_travelers', 'photography'],
      safetyLevel: 'safe',
      transportAccess: 'Yanaka-Ginza from Nippori Station.',
      vibeNotes: 'Quiet, atmospheric, genuinely local. Feels like Tokyo 50 years ago.',
    },
  })

  const tPois: SeedPoi[] = [
    { id: 't-sensoji', nid: asakusa.id, name: 'Senso-ji Temple', category: 'cultural', type: 'temple', description: "Tokyo's oldest and most visited temple. Nakamise shopping street leads to the main hall.", duration: 90, cost: 0, rating: 4.6, tags: ['culture', 'photography', 'families', 'everyone'], access: 'Accessible paths.', tips: 'Visit before 8am for crowd-free photos. Fortune slips (omikuji) are a must-try tradition.' },
    { id: 't-shibuya', name: 'Shibuya Crossing', category: 'attraction', type: 'landmark', description: "The world's busiest pedestrian crossing — overwhelming and exhilarating in equal measure.", duration: 30, cost: 0, rating: 4.4, tags: ['photography', 'solo_travelers', 'everyone'], tips: 'Walk it during rush hour 5-7pm. Scramble Square observation deck above has the best aerial view.' },
    { id: 't-tsukiji', name: 'Tsukiji Outer Market', category: 'dining', type: 'market', description: 'Outer market open daily for the freshest sushi breakfast and street food.', duration: 90, cost: 20, rating: 4.7, tags: ['foodies', 'solo_travelers', 'couples'], tips: 'Go 7-11am for freshest sushi. Tamagoyaki (egg) stalls are a must. Bring cash.' },
    { id: 't-golden-gai', nid: shinjuku.id, name: 'Golden Gai Bars', category: 'nightlife', type: 'bar_district', description: "Labyrinth of over 200 tiny 6-person bars in Shinjuku. Each with its own theme and character.", duration: 180, cost: 20, rating: 4.8, tags: ['solo_travelers', 'nightlife', 'culture'], gem: true, access: 'Very narrow lanes. Not wheelchair accessible.', tips: "After 9pm. Don't photograph interiors without asking. Cover charge common (500-1000 yen)." },
    { id: 't-meiji-shrine', name: 'Meiji Shrine', category: 'cultural', type: 'shrine', description: "Shinto shrine dedicated to Emperor Meiji set in a forested park of 170 acres. Peaceful contrast to the city.", duration: 60, cost: 0, rating: 4.6, tags: ['culture', 'families', 'nature', 'everyone'], tips: 'Enter via the massive torii gate. Sunday morning for traditional wedding processions.' },
    { id: 't-harajuku', name: 'Takeshita Street, Harajuku', category: 'shopping', type: 'shopping_street', description: 'Epicentre of Tokyo teen fashion culture — vintage, cosplay, and kawaii street food (crepes, cotton candy).', duration: 90, cost: 15, rating: 4.3, tags: ['culture', 'shopping', 'solo_travelers'], tips: 'Weekend afternoons for street-style watching. Saturday is peak for fashion subcultures.' },
    { id: 't-teamlab', name: 'teamLab Planets', category: 'attraction', type: 'digital_art', description: 'Immersive digital art museum where you walk through water and light installations. Genuinely mind-bending.', duration: 90, cost: 32, rating: 4.8, tags: ['art', 'couples', 'solo_travelers', 'photography'], tips: 'Book online months ahead — sells out. Wear shorts or remove trousers for water rooms.' },
    { id: 't-ueno-park', name: 'Ueno Park & Museums', category: 'cultural', type: 'park', description: 'Tokyo\'s main park contains the Tokyo National Museum, Tokyo Zoological Park, and several other world-class museums.', duration: 180, cost: 15, rating: 4.5, tags: ['culture', 'families', 'art'], tips: 'Tokyo National Museum is unmissable. Cherry blossom season (late March) is extraordinary.' },
    { id: 't-shinjuku-gyoen', nid: shinjuku.id, name: 'Shinjuku Gyoen Garden', category: 'outdoor', type: 'garden', description: 'Vast national garden blending Japanese, French, and English garden styles. Gorgeous cherry blossoms.', duration: 120, cost: 5, rating: 4.7, tags: ['nature', 'couples', 'families', 'relaxation'], weather: true, tips: 'No alcohol inside (unusual for Tokyo parks). Most peaceful garden in the city.' },
    { id: 't-omoide-yokocho', nid: shinjuku.id, name: 'Omoide Yokocho (Memory Lane)', category: 'dining', type: 'alley', description: "Narrow post-war alley of tiny yakitori restaurants belching smoke. One of Tokyo's most atmospheric dining spots.", duration: 120, cost: 25, rating: 4.7, tags: ['foodies', 'solo_travelers', 'nightlife'], gem: true, tips: 'Order yakitori (skewers) and cold beer. Standing or sharing tables is the norm. Go after 7pm.' },
    { id: 't-akihabara', name: 'Akihabara Electric Town', category: 'shopping', type: 'district', description: "Tokyo's electronics and anime district — multi-floor arcades, retro game shops, maid cafés.", duration: 120, cost: 20, rating: 4.4, tags: ['culture', 'shopping', 'solo_travelers', 'adventure'], tips: 'Yodobashi Camera for electronics. BIC Camera for cameras. Mandarake for vintage manga.' },
    { id: 't-yanaka-walk', nid: yanaka.id, name: 'Yanaka Cemetery & Ginza Street', category: 'attraction', type: 'neighbourhood', description: "Old Tokyo neighbourhood untouched by WWII bombs. The cemetery is a peaceful park, Yanaka Ginza is a retro shopping street.", duration: 120, cost: 5, rating: 4.5, tags: ['culture', 'solo_travelers', 'photography'], gem: true, tips: 'Combine with Nezu Shrine and Ueno for a full day. Best visited on a weekday for calm.' },
    { id: 't-toyosu-market', name: 'Toyosu Market Tuna Auction', category: 'attraction', type: 'market', description: 'The world-famous tuna auction relocated here from Tsukiji. Outer market has excellent sushi restaurants.', duration: 120, cost: 0, rating: 4.4, tags: ['foodies', 'culture'], tips: 'Auction viewing requires advance lottery application via Tokyo Metropolitan Central Wholesale Market website. Outer market is free.' },
    { id: 't-nakameguro', name: 'Nakameguro Canal Walk', category: 'outdoor', type: 'neighbourhood', description: 'Trendy canal-side neighbourhood lined with independent coffee shops, boutiques, and intimate restaurants.', duration: 120, cost: 15, rating: 4.5, tags: ['couples', 'foodies', 'photography', 'solo_travelers'], gem: true, tips: 'Cherry blossom season the canal becomes the most romantic spot in Tokyo. Coffee at Onibus is excellent.' },
    { id: 't-ramen-school', name: 'Ramen Tasting Tour', category: 'dining', type: 'food_tour', description: 'Tokyo has countless regional ramen styles. Shinjuku\'s Fuunji for tsukemen, Ichiran for solo booths, Afuri for light yuzu broth.', duration: 90, cost: 15, rating: 4.9, tags: ['foodies', 'solo_travelers', 'backpackers', 'everyone'], tips: 'Eat at the counter if available — watch the chef. Vending machine ordering is the norm in mid-range shops.' },
    { id: 't-hamarikyu', name: 'Hamarikyu Gardens', category: 'outdoor', type: 'garden', description: 'Traditional tidal garden wedged between modern skyscrapers with a waterside teahouse. Free ferry from Asakusa.', duration: 90, cost: 3, rating: 4.4, tags: ['nature', 'culture', 'relaxation'], gem: true, tips: 'Take the Sumida River ferry from Asakusa for the best approach. Matcha at the teahouse is lovely.' },
    { id: 't-depachika', name: 'Depachika Food Halls', category: 'dining', type: 'food_hall', description: "Department store basement food halls (depachika) are Japan's finest. Isetan Shinjuku and Mitsukoshi Ginza are the best.", duration: 60, cost: 20, rating: 4.8, tags: ['foodies', 'shopping', 'everyone'], gem: true, tips: 'Free samples at most counters. The pastry and bento sections are extraordinary. Mitsukoshi basement on Saturday is peak.' },
    { id: 't-jimbocho', name: 'Jimbocho Book Town', category: 'shopping', type: 'shopping_district', description: "Tokyo's historic bookseller district — hundreds of used and antiquarian book shops and print sellers.", duration: 120, cost: 10, rating: 4.3, tags: ['culture', 'solo_travelers'], gem: true, tips: 'Even without Japanese, the vintage map and woodblock print shops are treasure troves.' },
    { id: 't-ryogoku-sumo', name: 'Ryōgoku Sumo Museum', category: 'cultural', type: 'museum', description: 'Free museum tracing sumo history in the same building as the national Kokugikan arena. Tournaments held Jan/May/Sep.', duration: 60, cost: 0, rating: 4.2, tags: ['culture', 'sports', 'solo_travelers'], tips: 'Visit during tournament week to see wrestlers training outside early morning (4-7am).' },
    { id: 't-izakaya-night', nid: shinjuku.id, name: 'Shinjuku Izakaya Crawl', category: 'dining', type: 'izakaya', description: "Japanese pub crawl through Shinjuku's izakaya — order small plates, sake, and highballs in rotating pubs.", duration: 180, cost: 35, rating: 4.7, tags: ['nightlife', 'foodies', 'solo_travelers'], tips: "Torikizoku for cheap yakitori. Gonpachi for atmosphere. Don't sit down without knowing if there's a cover charge." },
    { id: 't-tokyo-tower', name: 'Tokyo Tower', category: 'attraction', type: 'tower', description: 'Eiffel Tower-inspired red lattice tower with observation decks and panoramic city views. Iconic skyline feature.', duration: 75, cost: 18, rating: 4.3, tags: ['photography', 'families', 'couples'], tips: 'Tokyo Skytree is taller but Tokyo Tower is more charming. Best lit up at night from Roppongi Hills.' },
  ]

  for (const p of tPois) {
    await db.poi.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        cityId: tokyo.id,
        neighborhoodId: p.nid ?? null,
        name: p.name,
        category: p.category as any,
        type: p.type,
        description: p.description,
        typicalDurationMinutes: p.duration,
        costEstimateUsd: p.cost,
        communityRating: p.rating,
        bestForTags: p.tags,
        accessibilityNotes: p.access ?? null,
        insiderTips: p.tips ?? null,
        safetyNotes: p.safety ?? null,
        isLocalGem: p.gem ?? false,
        isTouristTrap: p.trap ?? false,
        isWeatherDependent: p.weather ?? false,
      },
    })
  }
  console.log('  ✓ Tokyo seeded (21 POIs)')

  // ─────────────────────────────────────────────────────────────────
  // CLEARWATER
  // ─────────────────────────────────────────────────────────────────
  const clearwater = await db.city.upsert({
    where: { name_country: { name: 'Clearwater', country: 'United States' } },
    update: {},
    create: {
      name: 'Clearwater',
      country: 'United States',
      region: 'Florida',
      coordinatesLat: 27.9659,
      coordinatesLng: -82.8001,
      timezone: 'America/New_York',
      currencyCode: 'USD',
      languagePrimary: 'English',
      description: 'A beach resort city on the Gulf Coast with some of America\'s finest white-sand beaches, calm water, and family-friendly amenities.',
      bestForTags: ['families', 'beach_lovers', 'relaxation', 'couples'],
      budgetDailyLow: 80,
      budgetDailyMid: 160,
      budgetDailyHigh: 350,
      generalSafetyNotes: 'Safe tourist area. Sun protection essential — UV is extreme. Jellyfish in summer.',
      transportationNotes: 'Car rental strongly recommended. Beach Trolley connects Clearwater Beach for free.',
      peakSeasonMonths: [3, 4, 5, 6, 7, 8],
      shoulderSeasonMonths: [9, 10, 11],
    },
  })

  const cwBeachArea = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: clearwater.id, name: 'Clearwater Beach' } },
    update: {},
    create: {
      cityId: clearwater.id,
      name: 'Clearwater Beach',
      description: 'The main barrier island beach community with hotels, restaurants, and Pier 60.',
      bestForTags: ['families', 'beach_lovers', 'couples'],
      safetyLevel: 'safe',
      transportAccess: 'Beach Trolley connects to mainland. Walkable along the beach strip.',
      vibeNotes: 'Busy, fun, family resort atmosphere.',
    },
  })

  const dunedin = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: clearwater.id, name: 'Dunedin' } },
    update: {},
    create: {
      cityId: clearwater.id,
      name: 'Dunedin',
      description: 'Charming Scottish-heritage small town just north of Clearwater with breweries, boutiques, and the Pinellas Trail.',
      bestForTags: ['couples', 'foodies', 'solo_travelers'],
      safetyLevel: 'safe',
      transportAccess: 'Short drive from Clearwater. Walkable downtown.',
      vibeNotes: 'Relaxed, local, brewpub culture, arts scene.',
    },
  })

  const cwPois: SeedPoi[] = [
    { id: 'c-clearwater-beach', nid: cwBeachArea.id, name: 'Clearwater Beach', category: 'outdoor', type: 'beach', description: "Consistently ranked among America's best beaches. White sugar sand, calm Gulf water, excellent facilities.", duration: 240, cost: 0, rating: 4.9, tags: ['families', 'couples', 'beach_lovers', 'relaxation'], weather: true, access: 'Wide flat boardwalk. Wheelchair-accessible beach mats available.', tips: 'Pier 60 area at sunset is magical. Weekdays are quieter.', safety: 'Lifeguards 9am-4:30pm. Obey jellyfish flags July-August.' },
    { id: 'c-aquarium', name: 'Clearwater Marine Aquarium', category: 'family', type: 'aquarium', description: 'Home of Winter and Hope the dolphins (Dolphin Tale movies). Rescue and rehabilitation focus.', duration: 150, cost: 28, rating: 4.6, tags: ['families', 'children'], access: 'Fully ADA accessible. Stroller-friendly.', tips: 'Book online to skip lines. Arrive at opening — dolphin presentations fill fast.' },
    { id: 'c-dolphin-tour', name: 'Dolphin Watching Boat Tour', category: 'outdoor', type: 'boat_tour', description: 'Guided Gulf tours to spot wild bottlenose dolphins with a naturalist captain.', duration: 120, cost: 35, rating: 4.7, tags: ['families', 'couples', 'wildlife'], weather: true, tips: 'Morning tours have highest dolphin activity. Sunset tours are romantic for couples.' },
    { id: 'c-pier-60', nid: cwBeachArea.id, name: 'Pier 60 Sunset Celebration', category: 'attraction', type: 'pier', description: 'Daily sunset festival at the end of the pier with street performers, artisans, and crowds gathering for the show.', duration: 90, cost: 0, rating: 4.5, tags: ['families', 'couples', 'everyone'], tips: 'Arrive 30 min before sunset. Fishing at the pier end is also popular.' },
    { id: 'c-caladesi-island', name: 'Caladesi Island State Park', category: 'outdoor', type: 'island', description: 'Undeveloped barrier island accessible only by ferry or kayak — pristine beach consistently rated in the top 10 nationally.', duration: 300, cost: 8, rating: 4.9, tags: ['nature', 'beach_lovers', 'couples', 'families'], weather: true, gem: true, tips: 'Ferry from Honeymoon Island. Arrive early — capacity limited. Bring everything (no concessions).', safety: 'No lifeguards. Sunscreen essential.' },
    { id: 'c-honeymoon-island', name: 'Honeymoon Island State Park', category: 'outdoor', type: 'beach', description: 'Beautiful state park beach with nature trails, osprey nests, and the ferry terminal to Caladesi Island.', duration: 180, cost: 8, rating: 4.7, tags: ['couples', 'nature', 'families', 'beach_lovers'], weather: true, tips: 'North beach is quieter. Dog-friendly beach at south end. $8 per vehicle to enter.' },
    { id: 'c-fort-de-soto', name: 'Fort De Soto Park', category: 'outdoor', type: 'park', description: 'Award-winning county park with five islands, historic Spanish-American War fort, miles of trails, and excellent camping.', duration: 240, cost: 5, rating: 4.8, tags: ['families', 'nature', 'adventure', 'beach_lovers'], weather: true, gem: true, tips: 'The east beach (bay side) is calmer for families with toddlers. Fort and museum are free.' },
    { id: 'c-sea-screamer', nid: cwBeachArea.id, name: 'Sea Screamer Boat Ride', category: 'family', type: 'boat_tour', description: 'World\'s largest speedboat doing dolphin tours — exciting for kids and great for photo opportunities.', duration: 75, cost: 22, rating: 4.4, tags: ['families', 'children', 'adventure'], weather: true, tips: 'Best for kids who want thrills. Adults who want calm prefer sailing tours instead.' },
    { id: 'c-captain-memo', nid: cwBeachArea.id, name: 'Captain Memo\'s Pirate Cruise', category: 'family', type: 'boat_tour', description: 'Two-hour pirate-themed cruise on a replica ship with face-painting, treasure hunts for kids, and sunset option for adults.', duration: 120, cost: 38, rating: 4.5, tags: ['families', 'children', 'couples'], weather: true, tips: 'Kids love it. Sunset cruise adds rum punch for adults. Book ahead in summer.' },
    { id: 'c-johns-pass', name: "John's Pass Village", category: 'attraction', type: 'waterfront_village', description: 'Rustic fishing village boardwalk in Madeira Beach with seafood restaurants, shops, and water sports rentals.', duration: 120, cost: 20, rating: 4.2, tags: ['families', 'foodies', 'shopping'], tips: 'Ted Peters Famous Smoked Fish is a Florida institution a short drive away. Skip the tourist shops.' },
    { id: 'c-sailing', nid: cwBeachArea.id, name: 'Sunset Sailing Charter', category: 'outdoor', type: 'sailing', description: 'Small-group sailboat charters into the Gulf for wildlife viewing, snorkeling, or romantic sunset sails.', duration: 180, cost: 75, rating: 4.8, tags: ['couples', 'romance', 'wildlife'], weather: true, gem: true, tips: 'Sail Dunedin and Eckerd College offer reliable charters. Bring a camera and layers for sunset.' },
    { id: 'c-dunedin-craft-beer', nid: dunedin.id, name: 'Dunedin Brewery & Craft Beer Trail', category: 'dining', type: 'brewery', description: 'Dunedin is a craft beer hub with 5+ breweries within walking distance including Dunedin Brewery (Florida\'s oldest).', duration: 150, cost: 30, rating: 4.5, tags: ['solo_travelers', 'couples', 'foodies'], gem: true, tips: 'Pair with lunch at Casa Tina or Monk\'s Bistro. Scottish Highland Games happen here in April.' },
    { id: 'c-shell-key', name: 'Shell Key Preserve Kayak Trip', category: 'outdoor', type: 'kayaking', description: 'Paddle through mangroves and across open water to Shell Key — an undeveloped barrier island teeming with shorebirds and shells.', duration: 240, cost: 45, rating: 4.7, tags: ['adventure', 'nature', 'couples'], weather: true, gem: true, tips: 'Guided tours through Pass-a-Grille Beach. Best shells on the island\'s Gulf side.' },
    { id: 'c-pinellas-trail', name: 'Pinellas Trail Bike Ride', category: 'outdoor', type: 'cycling', description: '38-mile paved trail connecting Clearwater to St. Petersburg through Dunedin and Palm Harbor — Florida\'s most popular trail.', duration: 180, cost: 25, rating: 4.5, tags: ['adventure', 'families', 'solo_travelers'], weather: true, tips: 'Rent bikes in Dunedin. The Dunedin to Tarpon Springs segment along the coast is the most scenic.' },
    { id: 'c-Columbia-restaurant', name: 'Columbia Restaurant (St. Petersburg)', category: 'dining', type: 'restaurant', description: 'Florida\'s oldest restaurant — celebrating 120+ years with Cuban-Spanish cuisine, flamenco shows, and sangria.', duration: 120, cost: 45, rating: 4.6, tags: ['couples', 'foodies', 'families'], gem: true, tips: 'Short drive to St. Pete. Book ahead for the flamenco show (Fri-Sat evenings). Cuban sandwich is iconic.' },
  ]

  for (const p of cwPois) {
    await db.poi.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        cityId: clearwater.id,
        neighborhoodId: p.nid ?? null,
        name: p.name,
        category: p.category as any,
        type: p.type,
        description: p.description,
        typicalDurationMinutes: p.duration,
        costEstimateUsd: p.cost,
        communityRating: p.rating,
        bestForTags: p.tags,
        accessibilityNotes: p.access ?? null,
        insiderTips: p.tips ?? null,
        safetyNotes: p.safety ?? null,
        isLocalGem: p.gem ?? false,
        isTouristTrap: p.trap ?? false,
        isWeatherDependent: p.weather ?? false,
      },
    })
  }
  console.log('  ✓ Clearwater seeded (15 POIs)')

  // ─────────────────────────────────────────────────────────────────
  // CHIANG MAI
  // ─────────────────────────────────────────────────────────────────
  const chiangMai = await db.city.upsert({
    where: { name_country: { name: 'Chiang Mai', country: 'Thailand' } },
    update: {},
    create: {
      name: 'Chiang Mai',
      country: 'Thailand',
      region: 'Northern Thailand',
      coordinatesLat: 18.7883,
      coordinatesLng: 98.9853,
      timezone: 'Asia/Bangkok',
      currencyCode: 'THB',
      languagePrimary: 'Thai',
      description: 'A cultural hub in northern Thailand with ancient temples, night markets, jungle adventure, and one of the best food scenes in Southeast Asia.',
      bestForTags: ['solo_travelers', 'backpackers', 'culture', 'adventure', 'foodies', 'digital_nomads'],
      budgetDailyLow: 25,
      budgetDailyMid: 60,
      budgetDailyHigh: 150,
      generalSafetyNotes: 'Generally safe. Scooter accidents very common for unprepared riders. Respect temple dress codes — shoulders and knees covered.',
      transportationNotes: 'Songthaews (red pickup trucks) are cheap and local. Grab app for private rides. Scooter rental available but only if experienced.',
      peakSeasonMonths: [11, 12, 1, 2],
      shoulderSeasonMonths: [3, 10],
      rainySeasonMonths: [6, 7, 8, 9],
    },
  })

  const oldCity = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: chiangMai.id, name: 'Old City' } },
    update: {},
    create: {
      cityId: chiangMai.id,
      name: 'Old City',
      description: 'Walled moat-surrounded historic core with 300+ temples, guesthouses, and the Sunday market.',
      bestForTags: ['culture', 'backpackers', 'solo_travelers'],
      safetyLevel: 'safe',
      transportAccess: 'Songthaew to/from Nimman or Night Bazaar. Walkable and bikeable within the walls.',
      vibeNotes: 'Tranquil by day, lively weekend markets by evening.',
    },
  })

  const nimman = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: chiangMai.id, name: 'Nimman' } },
    update: {},
    create: {
      cityId: chiangMai.id,
      name: 'Nimman',
      description: 'Modern, expat-friendly area with coworking cafés, boutique restaurants, and the Maya Mall.',
      bestForTags: ['digital_nomads', 'foodies', 'solo_travelers', 'couples'],
      safetyLevel: 'safe',
      transportAccess: 'Songthaew from Old City. Walkable around Nimmanhaemin Road.',
      vibeNotes: 'Hip, Instagram-friendly, excellent coffee scene.',
    },
  })

  const nightBazaarArea = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: chiangMai.id, name: 'Night Bazaar Area' } },
    update: {},
    create: {
      cityId: chiangMai.id,
      name: 'Night Bazaar Area',
      description: 'Eastern side of the moat with the famous Night Bazaar, river restaurants, and Anusarn Market.',
      bestForTags: ['backpackers', 'shopping', 'foodies', 'nightlife'],
      safetyLevel: 'safe',
      transportAccess: 'Walkable from Old City east gate.',
      vibeNotes: 'Buzzing every evening. Mix of locals and tourists.',
    },
  })

  const cmPois: SeedPoi[] = [
    { id: 'cm-wat-phra-singh', nid: oldCity.id, name: 'Wat Phra Singh', category: 'cultural', type: 'temple', description: "Chiang Mai's most important temple housing the revered Phra Singh Buddha image.", duration: 60, cost: 2, rating: 4.7, tags: ['culture', 'photography', 'solo_travelers', 'backpackers'], access: 'Ramp available.', tips: 'Cover shoulders and knees — rental sarongs at gate for 20 baht.' },
    { id: 'cm-cooking-class', name: 'Thai Cooking Class', category: 'cultural', type: 'class', description: 'Learn 4-5 Thai classics with a local chef. Most classes include a morning market tour.', duration: 240, cost: 30, rating: 4.9, tags: ['foodies', 'solo_travelers', 'couples', 'backpackers'], gem: true, tips: 'Book 2-3 days ahead. Morning sessions include fresh market visit which makes them superior.' },
    { id: 'cm-doi-suthep', name: 'Doi Suthep Temple', category: 'cultural', type: 'temple', description: "Sacred 14th-century temple on a mountain above the city with stunning valley views and pilgrimage staircase.", duration: 90, cost: 5, rating: 4.8, tags: ['culture', 'photography', 'families', 'adventure'], access: '306 steps or elevator (30 baht).', weather: true, tips: 'Early morning avoids crowds and catches mist in the valley. Take a songthaew from the zoo road.' },
    { id: 'cm-sunday-market', nid: oldCity.id, name: 'Sunday Walking Street (Wualai)', category: 'shopping', type: 'night_market', description: 'Weekly street market on Wualai Road with handmade crafts, local food, and street performers. More authentic than the Night Bazaar.', duration: 120, cost: 10, rating: 4.6, tags: ['backpackers', 'foodies', 'solo_travelers', 'shopping'], gem: true, tips: 'Arrives 5pm. Mango sticky rice stalls at the south end. Go before 7pm to avoid peak crush.' },
    { id: 'cm-elephant-nature', name: 'Elephant Nature Park', category: 'outdoor', type: 'sanctuary', description: 'Ethical elephant sanctuary where rescued elephants roam free. No riding — observation, bathing, and feeding only.', duration: 480, cost: 80, rating: 4.9, tags: ['adventure', 'nature', 'solo_travelers', 'families'], gem: true, tips: 'Book weeks ahead — highly popular. Half-day vs full-day options. Bring closed-toe shoes and sunscreen.' },
    { id: 'cm-night-bazaar', nid: nightBazaarArea.id, name: 'Chiang Mai Night Bazaar', category: 'shopping', type: 'night_market', description: 'Large nightly market with clothes, handicrafts, electronics, and street food. More commercial than Sunday market.', duration: 120, cost: 15, rating: 4.0, tags: ['shopping', 'backpackers', 'solo_travelers'], tips: 'Bargain everything — start at 50% of asking price. Anusarn Market inside has great food court.' },
    { id: 'cm-nimman-cafes', nid: nimman.id, name: 'Nimman Coffee Scene', category: 'dining', type: 'cafe', description: "Chiang Mai is Thailand's coffee capital. Nimman has 50+ third-wave cafés in a walkable area — Ristr8to, Graph, and Ponganes are standouts.", duration: 120, cost: 10, rating: 4.8, tags: ['digital_nomads', 'foodies', 'solo_travelers'], gem: true, tips: 'Graph Café is Instagram-famous. Ristr8to does the best espresso. Most have fast WiFi for working.' },
    { id: 'cm-doi-inthanon', name: 'Doi Inthanon National Park', category: 'outdoor', type: 'national_park', description: "Thailand's highest peak with twin royal pagodas, cloud forest waterfalls, and incredible birdwatching.", duration: 480, cost: 25, rating: 4.8, tags: ['nature', 'adventure', 'families'], weather: true, gem: true, tips: 'Best as a guided day trip from Chiang Mai. Bring warm layers — summit can be 10°C even in dry season.' },
    { id: 'cm-muay-thai', name: 'Muay Thai Class or Fight Night', category: 'adventure', type: 'sport', description: 'Train at a local gym (Santai, Lanna, or Tiger Muay Thai) or watch professional fights at Thapae Boxing Stadium.', duration: 120, cost: 15, rating: 4.7, tags: ['adventure', 'solo_travelers', 'backpackers'], tips: 'Beginners welcome at most gyms. Fight nights Tue/Fri/Sat at Thapae — arrive early for ringside.' },
    { id: 'cm-monk-chat', nid: oldCity.id, name: 'Monk Chat at Wat Suan Dok', category: 'cultural', type: 'cultural_experience', description: 'Sit with novice monks who want to practice English. One of the most genuine cultural exchanges available to tourists.', duration: 90, cost: 0, rating: 4.8, tags: ['culture', 'solo_travelers', 'backpackers'], gem: true, tips: 'Mon/Wed/Fri 5-7pm. Come with genuine curiosity — they appreciate thoughtful questions about Buddhism and Thai life.' },
    { id: 'cm-warorot', nid: oldCity.id, name: 'Warorot Market (Kad Luang)', category: 'shopping', type: 'market', description: "Chiang Mai's main local wet market — no tourist prices, fresh produce, dried goods, herbs, and local snacks.", duration: 90, cost: 10, rating: 4.5, tags: ['foodies', 'solo_travelers', 'culture'], gem: true, tips: 'Morning is best. Upstairs has dried spices, teas, and hill-tribe products at local prices.' },
    { id: 'cm-tha-phae-gate', nid: oldCity.id, name: 'Tha Phae Gate & Moat Walk', category: 'attraction', type: 'landmark', description: "The iconic east gate of the old walled city. Evening moat walk is a local favourite for joggers and street food.", duration: 60, cost: 0, rating: 4.3, tags: ['culture', 'photography', 'everyone'], tips: 'The gate is the meeting point for everything. Sunday market starts here. Sunset walk around the moat is peaceful.' },
    { id: 'cm-hiking', name: 'Jungle Hiking & Waterfall Trekking', category: 'adventure', type: 'hiking', description: "Guided day treks through hill-tribe villages, bamboo forests, and hidden waterfalls in the mountains surrounding the city.", duration: 360, cost: 35, rating: 4.7, tags: ['adventure', 'backpackers', 'nature', 'solo_travelers'], weather: true, tips: 'Mae Wang and Doi Suthep areas offer the best treks. Avoid rainy season (June-September) for muddy trails.' },
    { id: 'cm-baan-kang-wat', nid: nimman.id, name: 'Baan Kang Wat Artists Village', category: 'cultural', type: 'gallery', description: "Hidden village of artist studios and gallery-cafés behind Nimmanhaemin. Weekend market on Sundays.", duration: 90, cost: 5, rating: 4.5, tags: ['art', 'couples', 'solo_travelers'], gem: true, tips: 'Sunday market (8am-2pm) is best. The coffee and smoothies inside the compound are excellent.' },
    { id: 'cm-ping-river', name: 'Ping River Evening Cruise', category: 'outdoor', type: 'boat_tour', description: 'Relaxed sunset cruise on the Ping River past temples and wooden houses with dinner on board.', duration: 120, cost: 25, rating: 4.3, tags: ['couples', 'relaxation', 'culture'], tips: 'Mae Ping River Cruise departs from Wat Chaimongkol. Combine with riverside dinner at Good View.' },
    { id: 'cm-night-food', name: 'Chiang Mai Night Food Tour', category: 'dining', type: 'food_tour', description: 'Northern Thai food is distinct from Bangkok — khao soi, sai ua sausage, nam prik noom chili dip. Try all at Anusarn or old city stalls.', duration: 120, cost: 12, rating: 4.9, tags: ['foodies', 'solo_travelers', 'backpackers', 'everyone'], gem: true, tips: 'Khao soi at Khao Soi Mae Sai is the city\'s most famous bowl. Try it for lunch when the broth is freshest.' },
  ]

  for (const p of cmPois) {
    await db.poi.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        cityId: chiangMai.id,
        neighborhoodId: p.nid ?? null,
        name: p.name,
        category: p.category as any,
        type: p.type,
        description: p.description,
        typicalDurationMinutes: p.duration,
        costEstimateUsd: p.cost,
        communityRating: p.rating,
        bestForTags: p.tags,
        accessibilityNotes: p.access ?? null,
        insiderTips: p.tips ?? null,
        safetyNotes: p.safety ?? null,
        isLocalGem: p.gem ?? false,
        isTouristTrap: p.trap ?? false,
        isWeatherDependent: p.weather ?? false,
      },
    })
  }
  console.log('  ✓ Chiang Mai seeded (16 POIs)')

  // ─────────────────────────────────────────────────────────────────
  // SANTORINI
  // ─────────────────────────────────────────────────────────────────
  const santorini = await db.city.upsert({
    where: { name_country: { name: 'Santorini', country: 'Greece' } },
    update: {},
    create: {
      name: 'Santorini',
      country: 'Greece',
      region: 'Cyclades',
      coordinatesLat: 36.3932,
      coordinatesLng: 25.4615,
      timezone: 'Europe/Athens',
      currencyCode: 'EUR',
      languagePrimary: 'Greek',
      description: 'An iconic volcanic island famous for caldera views, white-washed villages, and sunset dining. One of the most romantic destinations on earth.',
      bestForTags: ['couples', 'luxury', 'romance', 'photography', 'foodies'],
      budgetDailyLow: 100,
      budgetDailyMid: 200,
      budgetDailyHigh: 600,
      generalSafetyNotes: 'Very safe. Steep cobblestone paths in Oia and Fira — challenging for limited mobility. Donkeys on the Fira cable-car path.',
      transportationNotes: 'ATV/moped rentals popular but roads are narrow and winding. Local bus (KTEL) connects main villages. Taxis expensive.',
      peakSeasonMonths: [6, 7, 8],
      shoulderSeasonMonths: [5, 9],
    },
  })

  const oia = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: santorini.id, name: 'Oia' } },
    update: {},
    create: {
      cityId: santorini.id,
      name: 'Oia',
      description: 'The iconic northern village with blue-domed churches, cave boutiques, and the world-famous sunset.',
      bestForTags: ['couples', 'photography', 'luxury', 'romance'],
      safetyLevel: 'safe',
      transportAccess: 'Bus from Fira or taxi. No cars inside the village — walking only.',
      vibeNotes: 'Extremely romantic, very crowded at sunset. Quieter in the mornings.',
    },
  })

  const fira = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: santorini.id, name: 'Fira' } },
    update: {},
    create: {
      cityId: santorini.id,
      name: 'Fira',
      description: 'The island capital with the port, main shopping, cafés, and caldera-view restaurants.',
      bestForTags: ['couples', 'solo_travelers', 'foodies'],
      safetyLevel: 'safe',
      transportAccess: 'Cable car from port. Bus hub for the island. Walkable.',
      vibeNotes: 'Busier and more commercial than Oia but excellent caldera views.',
    },
  })

  const akrotiri = await db.neighborhood.upsert({
    where: { cityId_name: { cityId: santorini.id, name: 'Akrotiri' } },
    update: {},
    create: {
      cityId: santorini.id,
      name: 'Akrotiri',
      description: 'Southern village near the Minoan archaeological site, Red Beach, and excellent local tavernas.',
      bestForTags: ['culture', 'couples', 'beach_lovers'],
      safetyLevel: 'safe',
      transportAccess: 'Bus from Fira or ATV. Rental bikes possible.',
      vibeNotes: 'Quieter, more local feel. Best beaches on the island are nearby.',
    },
  })

  const sPois: SeedPoi[] = [
    { id: 's-oia-sunset', nid: oia.id, name: 'Oia Sunset Viewpoint', category: 'outdoor', type: 'viewpoint', description: "The world's most photographed sunset. Caldera views from the iconic blue-domed village.", duration: 120, cost: 0, rating: 4.9, tags: ['couples', 'photography', 'romance', 'everyone'], access: 'Steep cobblestone paths.', tips: 'Arrive 1.5 hours early to claim a spot. The castle ruins give the best unobstructed view.' },
    { id: 's-caldera-cruise', nid: fira.id, name: 'Caldera Sailing Cruise', category: 'outdoor', type: 'boat_tour', description: 'Small-group catamaran sailing the caldera, volcanic hot springs, and sea caves at sunset with BBQ dinner.', duration: 300, cost: 85, rating: 4.8, tags: ['couples', 'romance', 'photography', 'luxury'], weather: true, gem: true, tips: 'Semi-private catamarans over large boats — worth the premium. Swim at the hot springs (milky mineral water).' },
    { id: 's-wine-tasting', name: 'Assyrtiko Wine Tasting', category: 'dining', type: 'winery', description: "Santorini's volcanic soil produces unique Assyrtiko white wine unlike anywhere else. Santo Wines and Estate Argyros are the best.", duration: 90, cost: 35, rating: 4.7, tags: ['couples', 'foodies', 'luxury'], gem: true, tips: 'Santo Wines has the best caldera view. Argyros is more serious for wine lovers. Both require booking.' },
    { id: 's-akrotiri-ruins', nid: akrotiri.id, name: 'Akrotiri Archaeological Site', category: 'cultural', type: 'ruins', description: "Preserved Minoan Bronze Age city buried by the same eruption as Pompeii — often called the 'Greek Pompeii'. UNESCO site.", duration: 90, cost: 12, rating: 4.6, tags: ['culture', 'history', 'couples', 'solo_travelers'], tips: 'Morning visits for lower temperatures. Fully covered — good in any weather.' },
    { id: 's-red-beach', nid: akrotiri.id, name: 'Red Beach', category: 'outdoor', type: 'beach', description: 'Dramatic volcanic-red cliff beach with dark pebbles. Short but spectacular stretch of shoreline.', duration: 90, cost: 0, rating: 4.3, tags: ['photography', 'couples', 'beach_lovers'], weather: true, access: 'Rocky path access. Not wheelchair accessible.', tips: 'Unstable cliffs above — stay on the beach, not under the rocks. Bring water shoes (pebbles).' },
    { id: 's-perissa-beach', name: 'Perissa & Perivolos Black Beach', category: 'outdoor', type: 'beach', description: 'Long stretch of black volcanic sand beach on the eastern coast — calmer water, beach clubs, and more affordable restaurants than caldera side.', duration: 240, cost: 0, rating: 4.4, tags: ['beach_lovers', 'couples', 'solo_travelers'], weather: true, tips: 'Rent a sunbed for 8-10€. The beach extends 8km south — walk south toward Perivolos for quieter spots.' },
    { id: 's-oia-to-fira-hike', nid: oia.id, name: 'Oia to Fira Caldera Hike', category: 'outdoor', type: 'hiking', description: 'The most spectacular walk in the Aegean — 10km caldera-edge trail with unbroken sea views the entire way.', duration: 240, cost: 0, rating: 4.8, tags: ['adventure', 'couples', 'photography', 'solo_travelers'], weather: true, gem: true, tips: 'Start at Oia at sunrise to beat heat and crowds. End at Fira cable car for port views. Bring 2L water.' },
    { id: 's-amoudi-bay', nid: oia.id, name: 'Amoudi Bay Fish Tavernas', category: 'dining', type: 'restaurant', description: "Oia's tiny port below the village with a handful of legendary fish restaurants. The octopus grilling on the dock is iconic.", duration: 120, cost: 45, rating: 4.8, tags: ['foodies', 'couples', 'romance'], gem: true, tips: "Sunset dive off the rocks (local tradition). Dimitri's fish restaurant is the most authentic. Reserve ahead." },
    { id: 's-fira-museum', nid: fira.id, name: 'Museum of Prehistoric Thera', category: 'cultural', type: 'museum', description: 'Small but important museum with stunning finds from the Akrotiri site — Minoan frescoes, jewellery, and pottery.', duration: 60, cost: 6, rating: 4.3, tags: ['culture', 'history'], tips: 'Combine with the Akrotiri site for full context. The frescoes are genuinely remarkable.' },
    { id: 's-pyrgos', name: 'Pyrgos Medieval Village', category: 'attraction', type: 'village', description: "The island's highest and most authentically preserved medieval village with a Venetian castle and the best island panorama.", duration: 90, cost: 0, rating: 4.5, tags: ['culture', 'photography', 'couples'], gem: true, tips: 'Sunrise from the castle gives 360° views with zero crowds. Cafe Kasteli inside is peaceful for coffee.' },
    { id: 's-ammoudi-cliff-diving', nid: oia.id, name: 'Ammoudi Bay Cliff Jumping', category: 'adventure', type: 'swimming', description: 'Locals and brave tourists jump from the volcanic rocks into the crystal-clear caldera water below Oia.', duration: 90, cost: 0, rating: 4.4, tags: ['adventure', 'solo_travelers'], tips: 'Rocks range 2-8m. Wear water shoes. The boat that takes you back to the dock is worth the 5€.' },
    { id: 's-caldera-view-dinner', nid: fira.id, name: 'Caldera-View Sunset Dinner', category: 'dining', type: 'restaurant', description: "Fira and Imerovigli have the most dramatic caldera restaurant settings. Argo, Koukoumavlos, and Lauda are consistent.", duration: 150, cost: 90, rating: 4.6, tags: ['couples', 'luxury', 'romance', 'foodies'], tips: "Book the prime sunset window (7:30-8pm) 2+ weeks ahead in peak season. Imerovigli has Oia's caldera view with fewer crowds." },
    { id: 's-horse-riding', name: 'Sunset Horse Riding on the Caldera', category: 'adventure', type: 'horseback', description: 'Small-group horse rides along the caldera edge to a viewpoint for sunset, then back through vineyards.', duration: 120, cost: 60, rating: 4.6, tags: ['couples', 'romance', 'adventure'], weather: true, gem: true, tips: 'Book through Dakoutros farm. Suitable for beginners. Evening rides have the best light.' },
    { id: 's-local-gyros', nid: fira.id, name: 'Local Gyros & Tavernas (Avoid Caldera Markup)', category: 'dining', type: 'restaurant', description: 'Skip the caldera-view restaurants for budget meals. The back streets of Fira and Firostefani have excellent local tavernas at half the price.', duration: 60, cost: 15, rating: 4.5, tags: ['solo_travelers', 'backpackers', 'foodies'], gem: true, tips: 'Lucky\'s Souvlaki on Erythrou Stavrou Street is beloved by locals. The view-free tables are always better value.' },
    { id: 's-santorini-spa', name: 'Clifftop Spa & Infinity Pool Day', category: 'wellness', type: 'spa', description: 'Several luxury hotels open their infinity pool and spa to non-guests by day. Canaves Oia and Santo Wines area offer pool access.', duration: 240, cost: 80, rating: 4.7, tags: ['luxury', 'couples', 'relaxation', 'romance'], tips: 'Book day access separately — often includes a credit toward drinks/food. Reserve well ahead in summer.' },
  ]

  for (const p of sPois) {
    await db.poi.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        cityId: santorini.id,
        neighborhoodId: p.nid ?? null,
        name: p.name,
        category: p.category as any,
        type: p.type,
        description: p.description,
        typicalDurationMinutes: p.duration,
        costEstimateUsd: p.cost,
        communityRating: p.rating,
        bestForTags: p.tags,
        accessibilityNotes: p.access ?? null,
        insiderTips: p.tips ?? null,
        safetyNotes: p.safety ?? null,
        isLocalGem: p.gem ?? false,
        isTouristTrap: p.trap ?? false,
        isWeatherDependent: p.weather ?? false,
      },
    })
  }
  console.log('  ✓ Santorini seeded (15 POIs)')

  console.log('\n✅ Seed complete!')
  console.log('   Cities: 5 | POIs: 87 | Neighborhoods: 14')
  console.log('   Run `npm run db:studio` to browse the data.')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
