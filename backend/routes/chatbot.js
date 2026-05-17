/**
 * AI Chatbot Routes
 * Handles travel clothing, food, and place queries with OpenAI + rule-based fallback
 */

const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');

// ─── Detect query type ────────────────────────────────────────────────────────
const detectQueryType = (message) => {
  const lower = message.toLowerCase();
  const foodKeywords = ['food', 'eat', 'restaurant', 'cuisine', 'dish', 'meal', 'snack', 'drink', 'taste', 'local food', 'street food', 'famous food', 'must eat', 'best food'];
  const placeKeywords = ['place', 'visit', 'tourist', 'attraction', 'sightseeing', 'where to go', 'things to do', 'must see', 'famous place', 'landmark', 'temple', 'beach', 'fort', 'museum', 'park'];
  const clothingKeywords = ['wear', 'outfit', 'dress', 'cloth', 'jacket', 'pack', 'packing', 'fashion', 'style', 'shoes', 'boots', 'accessories'];

  if (foodKeywords.some((k) => lower.includes(k))) return 'food';
  if (placeKeywords.some((k) => lower.includes(k))) return 'places';
  if (clothingKeywords.some((k) => lower.includes(k))) return 'clothing';
  return 'general';
};

// ─── Rule-based food suggestions ─────────────────────────────────────────────
const getFoodResponse = (message) => {
  const lower = message.toLowerCase();

  if (lower.includes('goa')) return `🍽️ **Must-Try Food in Goa:**\n\n• **Seafood** – Fresh fish curry, prawn balchão, crab xec xec\n• **Bebinca** – Traditional Goan layered dessert\n• **Vindaloo** – Spicy pork or chicken curry\n• **Feni** – Local cashew or coconut spirit\n• **Pão** – Goan bread, best with butter or bhaji\n• **Cafreal** – Grilled chicken with green masala\n\n🏪 **Best spots:** Fisherman's Wharf, Britto's (Baga), Gunpowder (Assagao)`;

  if (lower.includes('manali') || lower.includes('himachal')) return `🍽️ **Must-Try Food in Manali:**\n\n• **Siddu** – Steamed wheat bread stuffed with poppy seeds\n• **Dham** – Traditional Himachali thali (rice, dal, rajma, curd)\n• **Trout Fish** – Fresh river trout, grilled or fried\n• **Chha Gosht** – Marinated lamb in yogurt gravy\n• **Aktori** – Buckwheat pancakes\n• **Babru** – Kachori stuffed with black gram\n\n🏪 **Best spots:** Johnson's Café, Drifter's Inn, Café 1947`;

  if (lower.includes('kerala') || lower.includes('kochi') || lower.includes('munnar')) return `🍽️ **Must-Try Food in Kerala:**\n\n• **Kerala Sadya** – Grand vegetarian feast on banana leaf\n• **Appam with Stew** – Lacy rice pancakes with coconut milk stew\n• **Karimeen Pollichathu** – Pearl spot fish wrapped in banana leaf\n• **Puttu & Kadala Curry** – Steamed rice cake with black chickpea curry\n• **Kerala Prawn Curry** – Coconut-based prawn curry\n• **Payasam** – Sweet rice pudding\n\n🏪 **Best spots:** Dhe Puttu, Paragon Restaurant, Grand Hotel`;

  if (lower.includes('rajasthan') || lower.includes('jaipur') || lower.includes('jodhpur') || lower.includes('udaipur')) return `🍽️ **Must-Try Food in Rajasthan:**\n\n• **Dal Baati Churma** – Baked wheat balls with lentil curry & sweet crumble\n• **Laal Maas** – Fiery red mutton curry\n• **Ghevar** – Disc-shaped sweet soaked in sugar syrup\n• **Pyaaz Kachori** – Crispy pastry stuffed with spiced onions\n• **Ker Sangri** – Desert beans & berries curry\n• **Mawa Kachori** – Sweet kachori filled with khoya\n\n🏪 **Best spots:** Laxmi Misthan Bhandar (Jaipur), Gypsy Restaurant, Spice Court`;

  if (lower.includes('mumbai') || lower.includes('bombay')) return `🍽️ **Must-Try Food in Mumbai:**\n\n• **Vada Pav** – Mumbai's iconic spicy potato burger\n• **Pav Bhaji** – Buttery vegetable mash with soft bread rolls\n• **Bhel Puri** – Puffed rice chaat with tamarind chutney\n• **Bombay Sandwich** – Layered veggie sandwich with green chutney\n• **Keema Pav** – Spiced minced meat with bread\n• **Modak** – Sweet steamed dumplings\n\n🏪 **Best spots:** Juhu Beach stalls, Sardar Pav Bhaji, Bademiya`;

  if (lower.includes('delhi')) return `🍽️ **Must-Try Food in Delhi:**\n\n• **Butter Chicken** – Creamy tomato-based chicken curry (invented here!)\n• **Chole Bhature** – Spiced chickpeas with fried bread\n• **Paranthe Wali Gali** – Famous stuffed parathas in Old Delhi\n• **Dahi Bhalla** – Lentil dumplings in yogurt with chutneys\n• **Nihari** – Slow-cooked meat stew\n• **Jalebi** – Crispy spiral sweets soaked in syrup\n\n🏪 **Best spots:** Karim's (Old Delhi), Paranthe Wali Gali, Khan Chacha`;

  if (lower.includes('ooty') || lower.includes('kodaikanal')) return `🍽️ **Must-Try Food in Ooty/Kodaikanal:**\n\n• **Homemade Chocolate** – Ooty is famous for fresh handmade chocolates\n• **Varkey** – Local sweet biscuit\n• **Nilgiri Tea** – Fresh aromatic tea from the hills\n• **Carrot Halwa** – Made from locally grown carrots\n• **Eucalyptus Oil Products** – Unique to the Nilgiris\n• **Toda Tribal Cuisine** – Millet-based dishes\n\n🏪 **Best spots:** Shinkow's Chinese Restaurant, Hotel Nahar, local tea shops`;

  if (lower.includes('dubai')) return `🍽️ **Must-Try Food in Dubai:**\n\n• **Shawarma** – Grilled meat wrap, best from street stalls\n• **Al Harees** – Slow-cooked wheat and meat porridge\n• **Machboos** – Spiced rice with meat or fish\n• **Luqaimat** – Sweet fried dumplings with date syrup\n• **Camel Milk** – Unique local dairy product\n• **Mezze Platter** – Hummus, falafel, tabbouleh spread\n\n🏪 **Best spots:** Al Ustad Special Kabab, Bu Qtair, Ravi Restaurant`;

  if (lower.includes('bali')) return `🍽️ **Must-Try Food in Bali:**\n\n• **Nasi Goreng** – Indonesian fried rice with egg and vegetables\n• **Babi Guling** – Balinese suckling pig (ceremonial dish)\n• **Satay** – Grilled meat skewers with peanut sauce\n• **Gado-Gado** – Vegetable salad with peanut dressing\n• **Lawar** – Minced meat with coconut and spices\n• **Es Campur** – Mixed ice dessert with fruits and syrup\n\n🏪 **Best spots:** Warung Babi Guling Ibu Oka, Locavore, Merah Putih`;

  // Generic food response
  return `🍽️ **Travel Food Guide:**\n\nFor the best local food experience:\n\n• **Ask locals** – They know the best hidden gems\n• **Visit local markets** – Fresh, authentic, and affordable\n• **Try street food** – Often the most authentic flavors\n• **Look for crowded restaurants** – Locals know where to eat\n• **Try the regional specialty** – Every place has a signature dish\n\nTell me a specific destination and I'll give you detailed food recommendations! 😊`;
};

// ─── Rule-based places to visit ──────────────────────────────────────────────
const getPlacesResponse = (message) => {
  const lower = message.toLowerCase();

  if (lower.includes('goa')) return `📍 **Top Places to Visit in Goa:**\n\n🏖️ **Beaches:**\n• Baga Beach – Nightlife & water sports\n• Palolem Beach – Serene, crescent-shaped\n• Anjuna Beach – Flea market & hippie vibe\n• Vagator Beach – Dramatic red cliffs\n\n🏛️ **Heritage:**\n• Basilica of Bom Jesus – UNESCO World Heritage\n• Fort Aguada – 17th century Portuguese fort\n• Old Goa Churches – Historic colonial architecture\n\n🌿 **Nature:**\n• Dudhsagar Waterfalls – Stunning 4-tier waterfall\n• Bhagwan Mahavir Wildlife Sanctuary\n\n🎉 **Nightlife:** Tito's Lane, Club Cubana, SinQ`;

  if (lower.includes('manali')) return `📍 **Top Places to Visit in Manali:**\n\n🏔️ **Adventure:**\n• Rohtang Pass – Snow-covered mountain pass (3978m)\n• Solang Valley – Skiing, paragliding, zorbing\n• Beas Kund Trek – Beautiful alpine lake trek\n• Hampta Pass – Dramatic landscape change\n\n🛕 **Culture:**\n• Hadimba Temple – Ancient wooden temple in cedar forest\n• Manu Temple – Dedicated to sage Manu\n• Old Manali – Hippie cafes & local culture\n\n🌊 **Nature:**\n• Beas River – Rafting & riverside walks\n• Jogini Waterfall – 160ft waterfall trek\n• Naggar Castle – Medieval castle with valley views`;

  if (lower.includes('kerala')) return `📍 **Top Places to Visit in Kerala:**\n\n🌊 **Backwaters:**\n• Alleppey (Alappuzha) – Houseboat capital of India\n• Kumarakom – Bird sanctuary & backwater resort\n• Kollam – Starting point of backwater cruises\n\n🌿 **Hill Stations:**\n• Munnar – Tea gardens & Eravikulam National Park\n• Wayanad – Waterfalls, caves & tribal culture\n• Thekkady – Periyar Wildlife Sanctuary\n\n🏖️ **Beaches:**\n• Kovalam – Lighthouse beach & Hawah beach\n• Varkala – Cliff-top beach with mineral springs\n\n🛕 **Culture:**\n• Padmanabhaswamy Temple (Thiruvananthapuram)\n• Fort Kochi – Dutch & Portuguese heritage`;

  if (lower.includes('rajasthan') || lower.includes('jaipur')) return `📍 **Top Places to Visit in Rajasthan:**\n\n🏰 **Jaipur (Pink City):**\n• Amber Fort – Magnificent hilltop fort\n• Hawa Mahal – Palace of Winds\n• City Palace – Royal residence & museum\n• Jantar Mantar – UNESCO astronomical observatory\n\n🏜️ **Jodhpur (Blue City):**\n• Mehrangarh Fort – One of India's largest forts\n• Jaswant Thada – White marble cenotaph\n\n🌅 **Jaisalmer (Golden City):**\n• Jaisalmer Fort – Living fort in the desert\n• Sam Sand Dunes – Camel safari & sunset views\n\n💙 **Udaipur (City of Lakes):**\n• Lake Pichola – Boat rides & island palaces\n• City Palace – Stunning lakeside palace`;

  if (lower.includes('mumbai')) return `📍 **Top Places to Visit in Mumbai:**\n\n🏛️ **Heritage:**\n• Gateway of India – Iconic colonial arch\n• Chhatrapati Shivaji Terminus – UNESCO railway station\n• Elephanta Caves – Ancient rock-cut temples\n\n🌊 **Beaches:**\n• Marine Drive – Queen's Necklace promenade\n• Juhu Beach – Sunset & street food\n• Versova Beach – Fishing village vibes\n\n🎭 **Culture:**\n• Dharavi – Asia's largest slum (guided tours)\n• Colaba Causeway – Shopping & cafes\n• Bollywood Studios Tour\n\n🌿 **Nature:**\n• Sanjay Gandhi National Park – Leopards in the city!\n• Hanging Gardens – Hilltop park with sea views`;

  if (lower.includes('delhi')) return `📍 **Top Places to Visit in Delhi:**\n\n🏛️ **Heritage:**\n• Red Fort – Mughal masterpiece (UNESCO)\n• Qutub Minar – World's tallest brick minaret (UNESCO)\n• Humayun's Tomb – Precursor to Taj Mahal (UNESCO)\n• India Gate – War memorial & evening picnic spot\n\n🕌 **Spiritual:**\n• Lotus Temple – Stunning Bahá'í House of Worship\n• Akshardham Temple – Largest Hindu temple complex\n• Jama Masjid – India's largest mosque\n\n🛍️ **Shopping:**\n• Chandni Chowk – Old Delhi's bustling bazaar\n• Connaught Place – Modern shopping hub\n• Dilli Haat – Handicrafts from across India`;

  if (lower.includes('ooty')) return `📍 **Top Places to Visit in Ooty:**\n\n🌿 **Nature:**\n• Ooty Lake – Boating in a scenic lake\n• Botanical Gardens – 55 acres of exotic plants\n• Doddabetta Peak – Highest peak in Nilgiris (2637m)\n• Pykara Lake & Waterfalls – Serene forest setting\n\n🚂 **Iconic:**\n• Nilgiri Mountain Railway – UNESCO toy train\n• Rose Garden – 20,000+ varieties of roses\n\n🏔️ **Nearby:**\n• Coonoor – Tea estates & Sim's Park\n• Mudumalai National Park – Tigers & elephants\n• Avalanche Lake – Hidden gem for trekkers`;

  if (lower.includes('dubai')) return `📍 **Top Places to Visit in Dubai:**\n\n🏙️ **Modern Marvels:**\n• Burj Khalifa – World's tallest building (828m)\n• Dubai Mall – World's largest shopping mall\n• Palm Jumeirah – Artificial island with luxury hotels\n• Dubai Frame – Giant picture frame structure\n\n🏜️ **Desert:**\n• Desert Safari – Dune bashing, camel riding, BBQ dinner\n• Al Marmoom Desert – Authentic desert experience\n\n🛍️ **Shopping & Culture:**\n• Gold Souk – Dazzling gold jewelry market\n• Spice Souk – Aromatic traditional market\n• Al Fahidi Historic District – Old Dubai heritage\n\n🌊 **Beaches:**\n• Jumeirah Beach – Free public beach\n• Kite Beach – Water sports & skyline views`;

  return `📍 **Travel Places Guide:**\n\nFor the best travel experience:\n\n• **UNESCO Sites** – Always worth visiting for history & culture\n• **Local neighborhoods** – Skip tourist traps, explore like a local\n• **Morning visits** – Popular sites are less crowded early\n• **Guided tours** – Great for historical context\n• **Day trips** – Explore nearby towns & villages\n\nTell me a specific destination and I'll give you a detailed places guide! 🗺️`;
};

// ─── Rule-based clothing responses ───────────────────────────────────────────
const getClothingResponse = (message) => {
  const lower = message.toLowerCase();

  if (lower.includes('manali') || lower.includes('shimla') || lower.includes('darjeeling')) {
    return `🧥 **What to Wear in Mountain Destinations:**\n\n• Heavy winter coat or parka\n• Thermal inner wear (base layer)\n• Woolen sweater or fleece\n• Waterproof boots with grip\n• Woolen gloves, scarf & beanie\n• Layering is key – wear 3 layers!\n\n💡 Tip: Temperatures drop below 5°C at night. Always carry a windproof outer layer.`;
  }
  if (lower.includes('goa') || lower.includes('beach') || lower.includes('maldives') || lower.includes('bali')) {
    return `👗 **What to Wear at Beach Destinations:**\n\n• Light cotton or linen clothes\n• Swimwear & beach cover-up\n• Flip-flops or sandals\n• Wide-brim hat & UV sunglasses\n• SPF 50+ sunscreen\n• Light cardigan for evenings\n\n💡 Tip: Evenings can be breezy. Carry a light shawl or cardigan.`;
  }
  if (lower.includes('dubai') || lower.includes('desert') || lower.includes('rajasthan')) {
    return `🌵 **What to Wear in Desert Destinations:**\n\n• Loose, light-colored full-sleeve clothing\n• Linen shirts & loose trousers\n• Keffiyeh or neck gaiter for sun/sand\n• Sturdy closed-toe shoes\n• Wide-brim hat & UV sunglasses\n• Extra water & electrolytes\n\n💡 Tip: Cover up to protect from sun AND sand. Light colors reflect heat.`;
  }
  if (lower.includes('rain') || lower.includes('monsoon') || lower.includes('kerala')) {
    return `🌧️ **What to Wear in Rainy Weather:**\n\n• Waterproof raincoat or poncho\n• Waterproof boots or shoes\n• Quick-dry clothing (nylon/polyester)\n• Compact travel umbrella\n• Waterproof bag cover\n\n💡 Tip: Avoid light-colored clothes that become see-through when wet.`;
  }
  if (lower.includes('ooty') || lower.includes('kodaikanal') || lower.includes('munnar')) {
    return `🌿 **What to Wear in Hill Stations:**\n\n• Light to medium jackets\n• Sweaters & warm trousers\n• Closed-toe shoes or boots\n• Light raincoat (it can drizzle anytime)\n• Layering recommended\n\n💡 Tip: Mornings and evenings are cooler than afternoons. Always carry a jacket.`;
  }

  return `👗 **General Travel Clothing Tips:**\n\n• Check weather forecast before packing\n• Layer your clothing for temperature changes\n• Choose breathable, quick-dry fabrics\n• Pack comfortable walking shoes\n• Carry a light jacket for evenings\n\nTell me your specific destination for detailed outfit recommendations! ✈️`;
};

// ─── Main rule-based response router ─────────────────────────────────────────
const getRuleBasedResponse = (message) => {
  const queryType = detectQueryType(message);

  if (queryType === 'food') return getFoodResponse(message);
  if (queryType === 'places') return getPlacesResponse(message);
  if (queryType === 'clothing') return getClothingResponse(message);

  // General travel query
  const lower = message.toLowerCase();
  if (lower.includes('pack') || lower.includes('checklist')) {
    return `🎒 **General Packing Essentials:**\n\n✓ Weather-appropriate clothing\n✓ Comfortable walking shoes\n✓ Toiletries & medications\n✓ Travel documents & copies\n✓ Universal power adapter\n✓ Portable charger/power bank\n✓ First aid kit\n✓ Reusable water bottle\n\nUse our **Packing Assistant** for a destination-specific checklist! 📋`;
  }

  return `✈️ **I can help you with:**\n\n👗 **Clothing** – "What should I wear in Manali?"\n🍽️ **Food** – "What food to try in Goa?"\n📍 **Places** – "Best places to visit in Kerala?"\n🎒 **Packing** – "What to pack for a beach trip?"\n\nJust ask me anything about your travel destination! 😊`;
};

// ─── POST /api/chatbot/message ─────────────────────────────────────────────────
router.post('/message', optionalAuth, async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: 'Message is required' });

    let reply = '';

    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes('your_openai')) {
      try {
        const OpenAI = require('openai');
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        const systemPrompt = `You are TravelWear AI, a friendly and knowledgeable travel assistant. 
        You help travelers with THREE main areas:
        
        1. 👗 CLOTHING & OUTFITS – What to wear based on weather, destination, and travel type
        2. 🍽️ FOOD & RESTAURANTS – Local cuisine, must-try dishes, famous restaurants, street food
        3. 📍 PLACES TO VISIT – Tourist attractions, hidden gems, sightseeing, activities
        
        Keep responses concise (under 200 words), practical, and friendly.
        Use emojis and bullet points for readability.
        Always mention specific items, dishes, or places by name.
        If asked about a specific destination, tailor your response to that location.`;

        const messages = [
          { role: 'system', content: systemPrompt },
          ...conversationHistory.slice(-6),
          { role: 'user', content: message },
        ];

        const completion = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages,
          max_tokens: 300,
          temperature: 0.7,
        });
        reply = completion.choices[0].message.content;
      } catch (aiError) {
        console.error('OpenAI error, using fallback:', aiError.message);
        reply = getRuleBasedResponse(message);
      }
    } else {
      reply = getRuleBasedResponse(message);
    }

    res.json({ reply, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Chatbot error:', error.message);
    res.status(500).json({ error: 'Chatbot service unavailable' });
  }
});

// ─── GET /api/chatbot/suggestions ─────────────────────────────────────────────
router.get('/suggestions', (req, res) => {
  res.json({
    suggestions: [
      'What should I wear in Manali next week?',
      'Best food to try in Goa?',
      'Top places to visit in Kerala?',
      'What clothes for a rainy trip?',
      'Famous dishes in Rajasthan?',
      'Best tourist spots in Dubai?',
      'What to pack for a beach trip?',
      'Must-visit places in Ooty?',
    ],
    categories: [
      { label: '👗 Clothing', queries: ['What to wear in Manali?', 'Outfit for Goa beach?', 'Clothes for cold weather?'] },
      { label: '🍽️ Food', queries: ['Best food in Goa?', 'Famous dishes in Kerala?', 'Street food in Delhi?'] },
      { label: '📍 Places', queries: ['Top places in Rajasthan?', 'Must visit in Mumbai?', 'Tourist spots in Ooty?'] },
    ],
  });
});

module.exports = router;
