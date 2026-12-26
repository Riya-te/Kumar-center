/**
 * Local fallback mirroring verified backend seed data so the homepage
 * loads instantly even before/without the Express backend running.
 * Live updates from /api/site-data override this automatically.
 */
export const FALLBACK_SITE_DATA = {
  "settings": {
    "businessName": "Kumar Center",
    "hindiName": "कुमार सेंटर",
    "ownerName": "Birendra Kumar",
    "established": "2000",
    "tagline": "Serving Getalsud Since 2000",
    "heroHeadline": "Everything Your Home & Project Needs.",
    "heroSubtext": "Your trusted local destination for hardware, electrical, plumbing, paints, agricultural and everyday essentials.",
    "hindiBanner": "वर्षों का विश्वास, आपकी सेवा में।",
    "phone": "6206772179",
    "whatsappNumber": "916206772179",
    "email": "kumarcenter0103@gmail.com",
    "address": "Getalsud Bazar, Angara, Ranchi, Jharkhand, India – 835103",
    "pinCode": "835103",
    "openingHoursLabel": "Every day: 7:00 AM – 8:00 PM",
    "openHour": 7,
    "closeHour": 20,
    "mapsQuery": "Getalsud Bazar, Angara, Ranchi, Jharkhand 835103",
    "ownerBio": "Born in Bihar and later settling in Getalsud, Ranchi, Birendra Kumar built his entrepreneurial journey through dedication, hard work and a strong commitment to serving his community.\n\nAfter completing his graduation in Ranchi and pursuing a Diploma in Agriculture, he began building a business of his own. In 2000, he established Kumar Center at Getalsud Bazar with a vision of bringing everyday essentials and practical solutions closer to local customers.\n\nWhat started as a small business gradually developed into a multi-category store serving a wide range of household, hardware, construction, electrical, plumbing, painting and agricultural needs. Today, Kumar Center offers products across hardware, electrical supplies, plumbing, paints, household essentials, seeds, pesticides and more.\n\nHis journey reflects a simple belief: a business grows through consistent effort, customer relationships and trust built over time.",
    "ownerTimeline": [
      {
        "id": "tl-roots",
        "year": "Early Life",
        "title": "Roots in Bihar",
        "description": "Born in Bihar and later settled in Getalsud, Ranchi, laying the foundation through hard work and determination.",
        "isPlaceholder": false
      },
      {
        "id": "tl-education",
        "year": "Education",
        "title": "Graduation in Ranchi",
        "description": "Completed graduation in Ranchi before stepping into his entrepreneurial path.",
        "isPlaceholder": false
      },
      {
        "id": "tl-agri-edu",
        "year": "Agriculture",
        "title": "Diploma in Agriculture",
        "description": "Pursued a Diploma in Agriculture, building practical knowledge that supports local farming needs.",
        "isPlaceholder": false
      },
      {
        "id": "tl-2000",
        "year": "2000",
        "title": "Establishment of Kumar Center",
        "description": "Founded Kumar Center at Getalsud Bazar to bring everyday essentials and practical solutions closer to local customers.",
        "isPlaceholder": false
      },
      {
        "id": "tl-growth",
        "year": "Growth",
        "title": "Multi-Category Local Store",
        "description": "Developed the shop into a multi-category store serving household, hardware, construction, electrical, plumbing, painting, seeds, pesticides, and agricultural requirements.",
        "isPlaceholder": false
      }
    ]
  },
  "categories": [
    {
      "id": "cat-hardware-tools",
      "slug": "hardware-hand-tools",
      "name": "Hardware & Hand Tools",
      "hindiName": "हार्डवेयर और औज़ार",
      "description": "Shovels, trowels, cutters, screwdrivers, and everyday hardware essentials.",
      "imageKey": "handTools",
      "isIllustrative": false,
      "order": 1,
      "visible": true
    },
    {
      "id": "cat-electrical-supplies",
      "slug": "electrical-supplies",
      "name": "Electrical Supplies",
      "hindiName": "इलेक्ट्रिकल सामान",
      "description": "Wires, coils, switches, sockets, holders, and electrical fittings.",
      "imageKey": "electricalShowcase",
      "isIllustrative": false,
      "order": 2,
      "visible": true
    },
    {
      "id": "cat-plumbing-pipes",
      "slug": "plumbing-pipes-fittings",
      "name": "Plumbing Pipes & Fittings",
      "hindiName": "प्लंबिंग पाइप और फिटिंग",
      "description": "PVC, UPVC pipes, elbows, tees, couplers, taps, and valves.",
      "imageKey": "plumbingPipes",
      "isIllustrative": false,
      "order": 3,
      "visible": true
    },
    {
      "id": "cat-paints",
      "slug": "paints-painting-accessories",
      "name": "Paints & Painting Accessories",
      "hindiName": "पेंट और पेंटिंग सामान",
      "description": "Enamels, emulsions, primers, wood sealers, brushes, rollers, and putty.",
      "imageKey": "paintShowcase",
      "isIllustrative": false,
      "order": 4,
      "visible": true
    },
    {
      "id": "cat-door-locks",
      "slug": "door-locks-security",
      "name": "Door Locks & Security Fittings",
      "hindiName": "ताले और डोर फिटिंग",
      "description": "Padlocks, door handles, hinges, tower bolts, and safety fittings.",
      "imageKey": "illus-locks",
      "isIllustrative": true,
      "order": 5,
      "visible": true
    },
    {
      "id": "cat-bathroom",
      "slug": "bathroom-accessories",
      "name": "Bathroom Accessories",
      "hindiName": "बाथरूम एक्सेसरीज़",
      "description": "Everyday bath utility items, holders, racks, taps, and fixtures.",
      "imageKey": "illus-bathroom",
      "isIllustrative": true,
      "order": 6,
      "visible": true
    },
    {
      "id": "cat-household",
      "slug": "household-utility-products",
      "name": "Household Products",
      "hindiName": "घरेलू उत्पाद",
      "description": "Ropes, buckets, mops, brooms, batteries, and everyday home utilities.",
      "imageKey": "interiorShop",
      "isIllustrative": false,
      "order": 7,
      "visible": true
    },
    {
      "id": "cat-fans-appliances",
      "slug": "fans-electrical-appliances",
      "name": "Electrical Appliances",
      "hindiName": "विद्युत उपकरण",
      "description": "Ceiling fans, infrared cooktops, and everyday household appliances.",
      "imageKey": "fans",
      "isIllustrative": false,
      "order": 8,
      "visible": true
    },
    {
      "id": "cat-seeds",
      "slug": "seeds-agricultural-products",
      "name": "Seeds & Agricultural Products",
      "hindiName": "बीज और कृषि उत्पाद",
      "description": "Seasonal seeds and practical farming supplies for local agriculture.",
      "imageKey": "illus-seeds",
      "isIllustrative": true,
      "order": 9,
      "visible": true
    },
    {
      "id": "cat-pesticides",
      "slug": "pesticides-agricultural-supplies",
      "name": "Pesticides & Agricultural Supplies",
      "hindiName": "कीटनाशक और कृषि सामग्री",
      "description": "Crop-care essentials and agricultural utility supplies. Confirm stock at counter.",
      "imageKey": "illus-pesticides",
      "isIllustrative": true,
      "order": 10,
      "visible": true
    },
    {
      "id": "cat-welding",
      "slug": "welding-products",
      "name": "Welding Products",
      "hindiName": "वेल्डिंग उत्पाद",
      "description": "Welding rods, electrodes, holders, and workshop fabrication supplies.",
      "imageKey": "illus-welding",
      "isIllustrative": true,
      "order": 11,
      "visible": true
    },
    {
      "id": "cat-construction",
      "slug": "construction-repair-essentials",
      "name": "Construction & Repair Essentials",
      "hindiName": "निर्माण और मरम्मत सामग्री",
      "description": "Wall putty, cement bags, conduit pipes, adhesives, and site supplies.",
      "imageKey": "puttyCement",
      "isIllustrative": false,
      "order": 12,
      "visible": true
    },
    {
      "id": "cat-switches-sockets",
      "slug": "switches-sockets-accessories",
      "name": "Switches, Sockets & Accessories",
      "hindiName": "स्विच और सॉकेट",
      "description": "Modular switches, twin sockets, regulators, and electrical boards.",
      "imageKey": "electricalShowcase",
      "isIllustrative": false,
      "order": 13,
      "visible": true
    },
    {
      "id": "cat-lighting-led",
      "slug": "lighting-led-products",
      "name": "Lighting & LED Products",
      "hindiName": "लाइटिंग और एलईडी",
      "description": "LED bulbs, battens, holders, and home lighting accessories.",
      "imageKey": "illus-lighting",
      "isIllustrative": true,
      "order": 14,
      "visible": true
    },
    {
      "id": "cat-fasteners",
      "slug": "nuts-bolts-screws-fasteners",
      "name": "Nuts, Bolts, Screws & Fasteners",
      "hindiName": "नट, बोल्ट और स्क्रू",
      "description": "Organised sizes of hex bolts, nuts, washers, nails, and wood screws.",
      "imageKey": "fastenersTrays",
      "isIllustrative": false,
      "order": 15,
      "visible": true
    },
    {
      "id": "cat-taps-valves",
      "slug": "taps-valves-sanitary",
      "name": "Taps, Valves & Sanitary Fittings",
      "hindiName": "नल और सैनिटरी फिटिंग",
      "description": "Water taps, gate valves, bib cocks, and sanitary connections.",
      "imageKey": "illus-taps",
      "isIllustrative": true,
      "order": 16,
      "visible": true
    },
    {
      "id": "cat-brushes-rollers",
      "slug": "paint-brushes-rollers",
      "name": "Paint Brushes & Rollers",
      "hindiName": "ब्रश और रोलर",
      "description": "Paint brushes, rollers, trays, and surface preparation tools.",
      "imageKey": "illus-brushes",
      "isIllustrative": true,
      "order": 17,
      "visible": true
    }
  ],
  "brands": [
    {
      "id": "brand-asian-paints",
      "name": "Asian Paints",
      "categories": [
        "Paints & Painting Accessories"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-bosch",
      "name": "Bosch",
      "categories": [
        "Hardware & Hand Tools",
        "Construction & Repair Essentials"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-berger",
      "name": "Berger",
      "categories": [
        "Paints & Painting Accessories"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-shiva-rod",
      "name": "Shiva Rod",
      "categories": [
        "Welding Products"
      ],
      "accentColor": "#172033",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-goldmedal",
      "name": "Goldmedal",
      "categories": [
        "Switches, Sockets & Accessories",
        "Electrical Appliances",
        "Lighting & LED Products"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-anchor",
      "name": "Anchor",
      "categories": [
        "Switches, Sockets & Accessories",
        "Electrical Supplies"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-pharox-led",
      "name": "Pharox LED",
      "categories": [
        "Lighting & LED Products"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-bajaj",
      "name": "Bajaj",
      "categories": [
        "Electrical Appliances",
        "Electrical Supplies"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-roxy",
      "name": "Roxy",
      "categories": [
        "Electrical Appliances"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-vmarch",
      "name": "V-March",
      "categories": [
        "Electrical Supplies"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-link-locks",
      "name": "Link Locks",
      "categories": [
        "Door Locks & Security Fittings"
      ],
      "accentColor": "#172033",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-godrej",
      "name": "Godrej",
      "categories": [
        "Door Locks & Security Fittings",
        "Household Products"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-prestige",
      "name": "Prestige",
      "categories": [
        "Household Products",
        "Electrical Appliances"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-usha",
      "name": "Usha",
      "categories": [
        "Electrical Appliances"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-orient",
      "name": "Orient",
      "categories": [
        "Electrical Appliances",
        "Lighting & LED Products"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-havells",
      "name": "Havells",
      "categories": [
        "Electrical Supplies",
        "Electrical Appliances",
        "Lighting & LED Products"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-surya",
      "name": "Surya",
      "categories": [
        "Lighting & LED Products",
        "Electrical Appliances"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Confirm availability at counter"
    },
    {
      "id": "brand-birla-white",
      "name": "Birla White",
      "categories": [
        "Paints & Painting Accessories",
        "Construction & Repair Essentials"
      ],
      "accentColor": "#172033",
      "visible": true,
      "note": "Seen on WallCare putty bags"
    },
    {
      "id": "brand-agro-prince",
      "name": "Agro Prince",
      "categories": [
        "Plumbing Pipes & Fittings"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Seen on PVC pipes"
    },
    {
      "id": "brand-pigeon",
      "name": "Pigeon",
      "categories": [
        "Electrical Appliances",
        "Household Products"
      ],
      "accentColor": "#102F68",
      "visible": true,
      "note": "Seen on infrared cooktop box"
    },
    {
      "id": "brand-racheta",
      "name": "Racheta",
      "categories": [
        "Electrical Appliances"
      ],
      "accentColor": "#1A428A",
      "visible": true,
      "note": "Seen on ceiling fan boxes"
    },
    {
      "id": "brand-duracell",
      "name": "Duracell",
      "categories": [
        "Household Products",
        "Electrical Supplies"
      ],
      "accentColor": "#172033",
      "visible": true,
      "note": "Seen on interior rack"
    }
  ],
  "products": [
    {
      "id": "prod-electrical-switches",
      "name": "Modular Switches & Sockets",
      "categorySlug": "switches-sockets-accessories",
      "brand": "Anchor / Goldmedal",
      "description": "1-way switches, twin sockets, 3-pin sockets, and bell push modules stocked in multiple sizes.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "electricalShowcase",
      "isIllustrative": false
    },
    {
      "id": "prod-wires-spools",
      "name": "Electrical Wires & Cable Spools",
      "categorySlug": "electrical-supplies",
      "brand": "V-March / Havells",
      "description": "Household and project wiring cables available in multiple colour-coded rolls and gauges.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "electricalShowcase",
      "isIllustrative": false
    },
    {
      "id": "prod-ceiling-fans",
      "name": "High-Speed Ceiling Fans",
      "categorySlug": "fans-electrical-appliances",
      "brand": "Bajaj / Goldmedal / Roxy / Racheta",
      "description": "Ceiling fan range photographed in-store across multiple everyday colours and finishes.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "fans",
      "isIllustrative": false
    },
    {
      "id": "prod-asian-paints",
      "name": "Enamels, Emulsions & Wood Sealer",
      "categorySlug": "paints-painting-accessories",
      "brand": "Asian Paints / Berger",
      "description": "Apcolite aluminium paint, premium enamel, Tractor emulsion, Ace exterior emulsion, and NC sanding sealer.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "paintShowcase",
      "isIllustrative": false
    },
    {
      "id": "prod-wall-putty",
      "name": "WallCare Putty & Cement Bags",
      "categorySlug": "construction-repair-essentials",
      "brand": "Birla White",
      "description": "Stacked white cement-based wall putty bags and surface preparation materials for home projects.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "puttyCement",
      "isIllustrative": false
    },
    {
      "id": "prod-pvc-pipes",
      "name": "PVC & UPVC Plumbing Pipes",
      "categorySlug": "plumbing-pipes-fittings",
      "brand": "Agro Prince",
      "description": "Plumbing pipe lengths for household water supply, drainage, and general construction use.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "plumbingPipes",
      "isIllustrative": false
    },
    {
      "id": "prod-cooktops",
      "name": "Infrared & Induction Cooktops",
      "categorySlug": "fans-electrical-appliances",
      "brand": "Pigeon / Prestige",
      "description": "Compact countertop infrared cooktops and everyday kitchen electrical appliances.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "appliances",
      "isIllustrative": false
    },
    {
      "id": "prod-fasteners-trays",
      "name": "Assorted Nuts, Screws & Washers",
      "categorySlug": "nuts-bolts-screws-fasteners",
      "brand": "",
      "description": "Organised compartment trays of screws, machine bolts, nuts, and washers for repair work.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "fastenersTrays",
      "isIllustrative": false
    },
    {
      "id": "prod-heavy-bolts",
      "name": "Heavy Hex Bolts & Hardware Rack",
      "categorySlug": "nuts-bolts-screws-fasteners",
      "brand": "",
      "description": "Sorted structural bolts and fasteners across various lengths and diameters.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "boltsRack",
      "isIllustrative": false
    },
    {
      "id": "prod-hand-tools",
      "name": "Shovels, Phawda & Hand Tools",
      "categorySlug": "hardware-hand-tools",
      "brand": "Bosch",
      "description": "Agricultural and masonry hand tools including shovels, fork heads, trowels, screwdrivers, and cutters.",
      "specifications": "",
      "availability": "confirm",
      "featured": true,
      "imageKey": "handTools",
      "isIllustrative": false
    },
    {
      "id": "prod-led-lighting",
      "name": "LED Bulbs & Everyday Lighting",
      "categorySlug": "lighting-led-products",
      "brand": "Pharox LED / Goldmedal / Surya",
      "description": "Illustrative listing — contact Kumar Center to confirm available wattages and models.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-lighting",
      "isIllustrative": true
    },
    {
      "id": "prod-door-locks",
      "name": "Door Locks, Hinges & Handles",
      "categorySlug": "door-locks-security",
      "brand": "Link Locks / Godrej",
      "description": "Illustrative listing — enquire for padlocks, latches, tower bolts, and door hardware options.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-locks",
      "isIllustrative": true
    },
    {
      "id": "prod-bathroom",
      "name": "Bathroom Utility Accessories",
      "categorySlug": "bathroom-accessories",
      "brand": "",
      "description": "Illustrative listing — contact the counter for available holders, racks, and bath fittings.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-bathroom",
      "isIllustrative": true
    },
    {
      "id": "prod-taps-valves",
      "name": "Water Taps & Sanitary Valves",
      "categorySlug": "taps-valves-sanitary",
      "brand": "",
      "description": "Illustrative listing — check with our counter for current tap and valve designs.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-taps",
      "isIllustrative": true
    },
    {
      "id": "prod-paint-brushes",
      "name": "Paint Brushes, Rollers & Trays",
      "categorySlug": "paint-brushes-rollers",
      "brand": "",
      "description": "Illustrative listing — brushes and painting accessories available for interior and exterior work.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-brushes",
      "isIllustrative": true
    },
    {
      "id": "prod-welding-rods",
      "name": "Welding Electrodes & Workshop Gear",
      "categorySlug": "welding-products",
      "brand": "Shiva Rod",
      "description": "Illustrative listing — enquire on WhatsApp for welding rods and accessory availability.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-welding",
      "isIllustrative": true
    },
    {
      "id": "prod-seeds",
      "name": "Seasonal Seeds & Farming Products",
      "categorySlug": "seeds-agricultural-products",
      "brand": "",
      "description": "Illustrative listing — seasonal seeds and practical agricultural inputs. Confirm stock at the shop.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-seeds",
      "isIllustrative": true
    },
    {
      "id": "prod-pesticides",
      "name": "Pesticides & Crop-Care Supplies",
      "categorySlug": "pesticides-agricultural-supplies",
      "brand": "",
      "description": "Illustrative listing — contact Kumar Center for current agricultural crop-care product availability.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "illus-pesticides",
      "isIllustrative": true
    },
    {
      "id": "prod-household-utility",
      "name": "Household Ropes, Mops & Essentials",
      "categorySlug": "household-utility-products",
      "brand": "Duracell",
      "description": "Everyday ropes, mops, brooms, buckets, batteries, and home utility goods seen at the storefront.",
      "specifications": "",
      "availability": "confirm",
      "featured": false,
      "imageKey": "interiorShop",
      "isIllustrative": false
    }
  ],
  "gallery": [
    {
      "id": "gal-exterior",
      "title": "Kumar Center Storefront",
      "caption": "Our physical shop at Getalsud Bazar, Angara, Ranchi – 835103.",
      "group": "Shop Views",
      "imageKey": "exteriorHero",
      "order": 1,
      "visible": true
    },
    {
      "id": "gal-interior",
      "title": "Inside the Store",
      "caption": "Packed shelves carrying hardware, electrical, household, and utility essentials.",
      "group": "Shop Views",
      "imageKey": "interiorShop",
      "order": 2,
      "visible": true
    },
    {
      "id": "gal-counter",
      "title": "View from the Counter",
      "caption": "Looking out onto Getalsud Bazar from behind the Kumar Center service desk.",
      "group": "Shop Views",
      "imageKey": "counterView",
      "order": 3,
      "visible": true
    },
    {
      "id": "gal-electrical",
      "title": "Electrical Switches & Wires",
      "caption": "Wire spools, modular switch boxes, sockets, and LED bulbs.",
      "group": "Electrical",
      "imageKey": "electricalShowcase",
      "order": 4,
      "visible": true
    },
    {
      "id": "gal-fans",
      "title": "Ceiling Fan Display",
      "caption": "Multiple high-speed ceiling fan brands stocked for local homes.",
      "group": "Electrical",
      "imageKey": "fans",
      "order": 5,
      "visible": true
    },
    {
      "id": "gal-appliances",
      "title": "Kitchen Electrical Appliances",
      "caption": "Infrared and induction cooktop boxes stocked in-store.",
      "group": "Electrical",
      "imageKey": "appliances",
      "order": 6,
      "visible": true
    },
    {
      "id": "gal-paints",
      "title": "Paints & Enamels Rack",
      "caption": "Aluminium paint, enamels, emulsions, and wood sanding sealers.",
      "group": "Paints",
      "imageKey": "paintShowcase",
      "order": 7,
      "visible": true
    },
    {
      "id": "gal-putty",
      "title": "Wall Putty & Surface Prep",
      "caption": "Stacked bags of wall putty and flexible conduit pipes.",
      "group": "Paints",
      "imageKey": "puttyCement",
      "order": 8,
      "visible": true
    },
    {
      "id": "gal-plumbing",
      "title": "Plumbing PVC Pipes",
      "caption": "Standing stock of PVC and UPVC pipes for plumbing projects.",
      "group": "Plumbing",
      "imageKey": "plumbingPipes",
      "order": 9,
      "visible": true
    },
    {
      "id": "gal-fasteners",
      "title": "Fasteners & Screw Trays",
      "caption": "Organised compartment boxes for nuts, bolts, screws, and washers.",
      "group": "Hardware",
      "imageKey": "fastenersTrays",
      "order": 10,
      "visible": true
    },
    {
      "id": "gal-bolts",
      "title": "Hex Bolts Rack",
      "caption": "Wooden rack sorted by bolt sizes and lengths.",
      "group": "Hardware",
      "imageKey": "boltsRack",
      "order": 11,
      "visible": true
    },
    {
      "id": "gal-tools",
      "title": "Shovels & Hand Tools",
      "caption": "Phawda blades, garden forks, trowels, screwdrivers, and cutters.",
      "group": "Hardware",
      "imageKey": "handTools",
      "order": 12,
      "visible": true
    }
  ]
}