# One line per place: name | kind | address | why, in our words | source key | opened (new places only, YYYY-MM)
SRC={
'mich':['Michelin Guide 2026','https://www.michelin.com/en/publications/products-and-services/the-michelin-guide-california-2026'],
'stars':['Michelin Guide 2026','https://guide.michelin.com/en/us/california/san-francisco/restaurants/all-starred'],
'b50':["North America's 50 Best Bars 2026",'https://www.the50.com/stories/News/north-americas-50-best-bars-2026-the-list.html'],
'b100':["North America's 50 Best Bars 2026",'https://www.the50.com/stories/News/north-americas-50-best-bars-2026-51-100-list.html'],
'bmag':['Bar Magazine best of SF 2026','https://barmagazine.com/best-bars/san-francisco'],
'ice':['The Infatuation best ice cream 2026','https://www.theinfatuation.com/san-francisco/guides/best-ice-cream-san-francisco'],
'bake':['The Infatuation best bakeries 2026','https://www.theinfatuation.com/san-francisco/guides/best-bakeries-sf'],
'cof':['SF Times best coffee 2026','https://www.sftimes.com/best-of/coffee/san-francisco/'],
'icof':['The Infatuation best coffee','https://www.theinfatuation.com/san-francisco/guides/best-coffee-shops-san-francisco'],
'eater':['Eater Awards 2026','https://www.yahoo.com/lifestyle/articles/every-san-francisco-2026-eater-150000105.html'],
'jbf':["James Beard America's Classic",'https://www.jamesbeard.org/awards/americas-classics'],
'open':['The Infatuation new openings','https://www.theinfatuation.com/san-francisco/guides/new-san-francisco-restaurant-openings']}
PICKS='''
A16|food|2355 Chestnut St|Bib Gourmand. Neapolitan pizza and southern Italian wine|mich
Anchor Oyster Bar|food|579 Castro St|Bib Gourmand. Tiny seafood counter in the Castro|mich
Bansang|food|1560 Fillmore St|Bib Gourmand. Modern Korean small plates|mich
Dumpling Home|food|298 Gough St|Bib Gourmand. Juicy pan-fried buns and soup dumplings|mich
Good Good Culture Club|food|3560 18th St|Bib Gourmand. Southeast Asian plates and a roof deck|mich
Izakaya Rintaro|food|82 14th St|Bib Gourmand. Charcoal skewers in a cedar-lined room|mich
Kitchen Istanbul|food|349 Clement St|New Bib Gourmand. Turkish cooking on Clement|mich
Okane|food|669 Townsend St|Bib Gourmand. Casual Japanese and sushi in SoMa|mich
Outerlands|food|4001 Judah St|Bib Gourmand. Driftwood walls, great bread, ocean air|mich
Trestle|food|531 Jackson St|Bib Gourmand. A set menu that keeps the bill sane|mich
Yank Sing|food|49 Stevenson St|America's Classic. The dim sum carts everyone argues about|jbf
Z & Y|food|655 Jackson St|Bib Gourmand. Sichuan with real heat|mich
Californios|food|355 11th St|Three Michelin stars. Mexican fine dining|mich
Quince|food|470 Pacific Ave|Michelin-starred. A special-occasion tasting menu|stars
Atelier Crenn|food|3127 Fillmore St|Michelin-starred. Dinner written like poetry|stars
State Bird Provisions|food|1529 Fillmore St|One Michelin star. Small plates on roving carts|stars
The Progress|food|1525 Fillmore St|One Michelin star. State Bird's family-style sibling|stars
Nari|food|1625 Post St|One Michelin star. Modern Thai in Japantown|stars
Kin Khao|food|55 Cyril Magnin St|One Michelin star. Thai cooking that doesn't hold back|stars
Mister Jiu's|food|28 Waverly Pl|One Michelin star. Chinese American in old Chinatown|stars
Hilda and Jesse|food|701 Union St|One Michelin star. Brunch as fine dining|stars
Swan Oyster Depot|food|1517 Polk St|America's Classic. Eighteen stools of cracked crab|jbf
La Taqueria|food|2889 Mission St|America's Classic. The burrito with no rice|jbf
True Laurel|bar|753 Alabama St|Number 14 in North America. Seasonal cocktails|b50
Pacific Cocktail Haven|bar|550 Sutter St|Number 41 in North America. Asian-Pacific flavors|b50
Trick Dog|bar|3010 20th St|Number 100 in North America. The menu is always a gag|b100
Smuggler's Cove|bar|650 Gough St|Tiki, three floors, 500-plus rums|bmag
ABV|bar|3174 16th St|Neighborhood cocktails with proper food|bmag
The Buena Vista|bar|2765 Hyde St|Irish coffee, poured by the dozen|bmag
Wildhawk|bar|3464 19th St|A dark little room for martinis|bmag
Bourbon & Branch|bar|501 Jones St|Speakeasy with a password and a past|bmag
Valley Club|bar|398 Geary St|Seventies glamour on a hidden mezzanine|bmag
Starlite|bar|450 Powell St|Twenty-one floors up, with vinyl|bmag
Tommy's Mexican Restaurant|bar|5929 Geary Blvd|The margarita that bartenders fly in for|bmag
Humphry Slocombe|sweet|1 Ferry Building|Bourbon and corn flakes, in ice cream form|ice
Mitchell's Ice Cream|sweet|688 San Jose Ave|Ube, buko and cantaloupe since 1953|ice
Bi-Rite Creamery|sweet|3692 18th St|Salted caramel, then straight to Dolores Park|ice
Polly Ann Ice Cream|sweet|3138 Noriega St|Too many flavors? Spin the wheel|ice
Hometown Creamery|sweet|1290 9th Ave|Small batches a block from the park|ice
Garden Creamery|sweet|3566 20th St|Black sesame, pandan and mochi waffles|ice
Nieves Cinco de Mayo|sweet|3052 16th St|Oaxacan-style ices in the Mission|ice
Toy Boat by Jane|sweet|401 Clement St|Ice cream among the vintage toys|ice
Swensen's|sweet|1999 Hyde St|The original, right on the cable car line|ice
The Ice Cream Bar|sweet|815 Cole St|A 1930s soda fountain in Cole Valley|ice
Arsicault Bakery|sweet|397 Arguello Blvd|The croissant people line up for|bake
Breadbelly|sweet|1408 Clement St|Kaya toast, bright green and worth it|bake
Parachute Bakery|sweet|1 Ferry Building|Eater's best new bakery. Cube croissants|eater
Turquaz|sweet|1198 Mission St|Turkish pastries, rated 8.5|bake
The Coffee Movement|coffee|1737 Balboa St|Tasting flights from serious coffee people|icof
Linea Caffe|coffee|3417 18th St|A corner espresso bar with a cult following|cof
Ritual Coffee Roasters|coffee|1026 Valencia St|Kicked off the city's coffee wave in 2005|cof
Four Barrel Coffee|coffee|375 Valencia St|Big roastery, no nonsense|cof
Grand Coffee|coffee|2663 Mission St|Small, warm, very Mission|cof
Abanico Coffee Roasters|coffee|2121 Mission St|Latin American coffee, women producers first|cof
Java Beach|coffee|1396 La Playa St|Where the N Judah meets the ocean|cof
Farley's|coffee|1315 18th St|Potrero Hill's living room|cof
Home Coffee Roasters|coffee|1222 Noriega St|The latte in the birthday-cake cup|cof
En|food|115 Sansome St|New. Sushi omakase downtown|open|2026-12
Pasta Supply Co|food|919 Cole St|New. Fresh pasta, now in Cole Valley|open|2026-12
Cafe Reveille|coffee|324 Clement St|New. Their Clement Street cafe|open|2026-12
Sutro Hall|food|140 New Montgomery St|New. Eastern Mediterranean and cocktails|open|2026-12
Al Carajo Breakfast Burrito|food|683 Geary St|New. Breakfast burritos, fully loaded|open|2026-12
Celamis Cafe|sweet|201 Fell St|New. An Algerian all-day bakery|open|2026-12
Dawn|coffee|777 Divisadero St|New. Vietnamese coffee and matcha|open|2026-11
Tadaima|food|113 Sacramento St|New. Japanese sandwiches and onigiri|open|2026-11
Lion Kitchen|food|696 Monterey Blvd|New. Cantonese wok cooking|open|2026-11
Nippon Curry|food|1824 Irving St|New. Japanese curry plates|open|2026-11
Lucania|food|1 Ferry Building|New. Southern Italian, all day|open|2026-11
The Cat's Whiskers|food|3532 Balboa St|New. Small plates and wine|open|2026-11
Lady Falcon Coffee Club|coffee|3620 Wawona St|New. The famous truck finally has walls|open|2026-11
Jandii Cafe|coffee|3499 16th St|New. Coffee and matcha in the Castro|open|2026-11
Pera Bakery|sweet|1599 Howard St|New. Turkish bakery and breakfast|open|2026-11
Smashed NYC|food|1200 Market St|New. Smashburgers to go|open|2026-11
Julius' Castle|food|302 Greenwich St|Back open. Old-school dinner with bay views|open|2026-11
Hed Verythai|food|1800 Sutter St|New. Thai set meals|open|2026-11
Diary of Matcha|sweet|214 Sutter St|New. Matcha dressed up as dessert|open|2026-11
Kamari Coffee|coffee|680 Folsom St|New. Matcha and espresso in SoMa|open|2026-11
Yabani|bar|1779 Folsom St|New. Arab and Japanese cocktails|open|2026-11
Boda|food|201 Halleck St|New. Korean street food in the Presidio|open|2026-11
Perilla|food|4109 24th St|New. Vietnamese garlic noodles|open|2026-10
Lillie Coit's|food|1707 Powell St|New. French seafood on Washington Square|open|2026-10
Franko & Friends|coffee|2055 Union St|New. Coffee by day, wine by night|open|2026-10
Nori Mori|food|1 California St|New. Quick Japanese lunch counter|open|2026-10
Bare Bones|food|2325 Taraval St|New. Rotisserie chicken in the Sunset|open|2026-10
Compton's Coffee House|coffee|359 Grant Ave|New. Espresso by the Chinatown gate|open|2026-10
Flour & Branch|sweet|155 South Park St|New. Bakery cafe on the oval|open|2026-10
Black Jet Luncheonette|sweet|4033 Judah St|New. Pastries to carry to the beach|open|2026-10
Torino|bar|2360 Van Ness Ave|New. Italian aperitivo bar|open|2026-10
Paku|food|1250 Ocean Ave|New. Japanese cafe with poke|open|2026-10
Woods Grotto|bar|2847 Taylor St|New. Beer and wine on the wharf|open|2026-10
Olde Fashioned|bar|1548 California St|New. The classics, done right|open|2026-10
Bruma|bar|600 Stockton St|New. Hotel cocktail lounge|open|2026-10
Thaicocoa|sweet|1737 Post St|New. Thai tea and cocoa desserts|open|2026-10
'''
