'use strict';
// Vista points, nature routes, landmarks and the good-weather ideas. Also used by tools/alerts.js to build the calendar.
// Vistas: id, name, coordinates, best light (sunset, sunrise, night, day), and what you get for the climb.
const VISTAS=[
['twin','Twin Peaks',37.7553,-122.4468,'night',"The whole city at once, 900-odd feet up. Market Street runs away from you like a runway. Bring a jacket. No, a warmer one."],
['tank','Tank Hill',37.7601,-122.4477,'sunset',"Nearly the Twin Peaks view with almost nobody on it. A water tank used to sit here, and the concrete ring is still in the ground."],
['corona','Corona Heights',37.7652,-122.4388,'sunset',"A red rock knuckle above the Castro. It was a brick quarry once, and the bare chert is what they left. Skyline dead ahead."],
['grandview','Grandview Park',37.7563,-122.4717,'sunset',"Locals call it Turtle Hill. Old dune, tall stairs, and the best seat in town for the sun going into the ocean."],
['bernalhill','Bernal Heights summit',37.7432,-122.4141,'sunrise',"Bald, windy, full of dogs. You can see downtown, both bridges on a good day, and weather arriving in real time."],
['dolorestop','The top of Dolores Park',37.7583,-122.428,'day',"The southwest corner, right where the J train squeaks past. Palm trees, skyline, and several hundred people pretending it's Saturday."],
['alamo','Alamo Square',37.7763,-122.4346,'sunset',"Painted houses in front, towers behind. Yes, it's the postcard. It earned it."],
['buenav','Buena Vista Park',37.7682,-122.4412,'day',"The city's oldest official park, and it's steep. Look at the gutters on the way up: some are lined with broken Victorian headstones."],
['pioneer','Pioneer Park, Coit Tower',37.8024,-122.4058,'day',"Telegraph Hill's front porch. The bay, Alcatraz, and if you're lucky, the wild parrots shouting about it."],
['ina','Ina Coolbrith Park',37.7986,-122.4134,'day',"A pocket park stitched to the side of Russian Hill, named for California's first poet laureate. Pyramid, bay, bench. Done."],
['landsend','Lands End Lookout',37.78,-122.5116,'sunset',"The city just stops here and the Pacific takes over. Ruined baths below, ships going by, sun going down."],
['eagle',"Eagle's Point",37.7872,-122.4951,'sunset',"A wooden deck over the cliffs at the quiet end of Lands End, with the Golden Gate framed like somebody arranged it."],
['ggover','Golden Gate Overlook',37.8035,-122.4775,'sunset',"From the old gun batteries the two bridge towers line up into one. Photographers know. Now you do."],
['baker','Baker Beach',37.7936,-122.4836,'sunset',"Sand, surf, and the bridge from its good side. The north end is clothing-optional, so now you've been told."],
['crissy','Crissy Field, East Beach',37.806,-122.449,'day',"Flat, breezy, and pointed straight at the bridge. An airfield for the biplane years, now mostly kites and wet dogs."],
['inspire','Inspiration Point',37.792,-122.458,'day',"A stone terrace in the Presidio looking down over the trees to the Palace of Fine Arts and the bay."],
['tops','Presidio Tunnel Tops',37.8021,-122.4572,'sunset',"They buried a highway and put a park on it. Big lawn, big bridge view, food trucks more days than not."],
['davidsonv','Mount Davidson summit',37.7383,-122.4546,'sunrise',"The highest natural point in the city, through a dripping eucalyptus forest. The clearing on the east side is the payoff."],
['treasure','Treasure Island',37.8165,-122.3712,'night',"Get off the island you live on and look back at it. The skyline from across the water, lights and all."],
['funston','Fort Funston overlook',37.7143,-122.5025,'sunset',"Two hundred feet of sandy cliff, hang gliders at eye level, and wind that means it."],
['sutroh','Sutro Heights Park',37.7782,-122.5112,'sunset',"The front garden of a mansion that's gone. The parapet is still here, and so is all of Ocean Beach."],
['pier14','Pier 14',37.7934,-122.3908,'night',"A skinny pier, swivel chairs, and the Bay Bridge going off to Oakland right over your head."],
['strawberry','Strawberry Hill',37.7686,-122.4756,'day',"An island in a lake in a park. Climb past the waterfall, which is fake, and lovely, for a peek over the trees."],
['billy','Billy Goat Hill',37.7416,-122.433,'sunrise',"A grassy slope in Glen Park with downtown at the bottom of it. There's sometimes a rope swing. There's sometimes not."],
['tiles','The 16th Avenue Tiled Steps',37.7562,-122.4731,'sunset',"One hundred sixty-three steps of mosaic, sea at the bottom, sun at the top. Your knees will remember it. So will you."],
].map(([id,n,a,b,best,t])=>({id:'v-'+id,kind:'vista',n,a:'Vista point',c:[a,b],th:'Lay of the land',best,t}));
// Nature routes: id, name, difficulty, loop, waypoints the path follows, description.
const TRAILS=[
['lands','Lands End Coastal Trail','Moderate, some stairs',0,[[37.7803,-122.5118],[37.7855,-122.5057],[37.7873,-122.4949]],"Cliffs, cypress, shipwrecks at low tide, and the Golden Gate turning up around every other corner. This is the one to do if you only do one."],
['batteries','Batteries to Bluffs','Steep stairs',0,[[37.8035,-122.4772],[37.7985,-122.4793],[37.7948,-122.4817]],"Short, steep and wild. Old gun batteries up top, serpentine bluffs below, and a beach most people only see from the bridge."],
['crissyt','Crissy Field to Fort Point','Easy, flat',0,[[37.806,-122.4483],[37.8056,-122.4605],[37.8079,-122.4707],[37.8099,-122.4764]],"A restored marsh, a long beach, and then you're standing directly under the Golden Gate Bridge. Touch the plaque at the end. Runners call it Hopper's Hands."],
['sutrof','Mount Sutro Forest','Moderate, muddy in winter',1,[[37.7606,-122.4508],[37.7583,-122.4572],[37.7613,-122.4555]],"A cloud forest in the middle of the city. Eucalyptus a hundred feet tall, combing water out of the fog. You'll forget there's a hospital next door."],
['glen','Glen Canyon and Islais Creek','Easy to moderate',1,[[37.7368,-122.4417],[37.7407,-122.4425],[37.7446,-122.4452]],"Red rock, coyotes if you're early, and one of the last creeks in the city still running in daylight."],
['mclaren',"McLaren Park, Philosopher's Way",'Easy to moderate',1,[[37.7187,-122.419],[37.7205,-122.4235],[37.7168,-122.4252],[37.7152,-122.418]],"The second-biggest city park, and half of San Francisco has never been. A loop made for thinking, with stone markers to keep you honest."],
['blueheron','Blue Heron Lake and Strawberry Hill','Easy',1,[[37.7705,-122.4772],[37.7686,-122.4756],[37.7683,-122.4738],[37.7695,-122.4742]],"Once around the lake, over the stone bridge, up past the waterfall. Turtles on the logs, herons in spring."],
['funstont','Fort Funston Sunset Trail','Easy, sandy',0,[[37.7143,-122.5025],[37.719,-122.5032],[37.7225,-122.5038]],"Dunes, ice plant, and more happy dogs per acre than anywhere in the city."],
['merced','Lake Merced loop','Easy, paved, 4 and a half miles',1,[[37.7268,-122.4998],[37.7138,-122.4962],[37.7118,-122.4853],[37.7197,-122.4838],[37.7299,-122.4853]],"The long flat one. Good for running, good for a bike, good for clearing your head."],
['bernalt','Bernal Hill loop','Easy, one big hill',1,[[37.7432,-122.4141],[37.7424,-122.4178],[37.7437,-122.4169],[37.7443,-122.412]],"One lap around the top of the world. Red-tailed hawks at eye level."],
['davidt','Mount Davidson Forest','Moderate',1,[[37.7401,-122.4565],[37.7383,-122.4546],[37.7374,-122.4558]],"Ivy, blackberries, dripping trees, then the summit and a very large cross."],
['heron',"Heron's Head Park",'Easy, flat',0,[[37.7392,-122.3795],[37.7381,-122.3752],[37.7372,-122.3722]],"An unfinished shipping terminal that quietly turned into a marsh. More than a hundred kinds of birds have checked in."],
['lovers',"Lovers' Lane to Inspiration Point",'Easy, some hill',0,[[37.7978,-122.4498],[37.7945,-122.4513],[37.792,-122.458]],"The oldest footpath in the Presidio. Off-duty soldiers wore it in, walking to town to see their sweethearts."],
['dunest','Ocean Beach and Sunset Dunes','Easy, flat',0,[[37.7694,-122.5108],[37.7535,-122.5077],[37.7365,-122.5058]],"Two miles of car-free coast that used to be a highway. Walk the road, or the sand if you like it harder."],
].map(([id,n,lv,loop,w,t])=>({id:'t-'+id,kind:'trail',n,a:lv,c:w[0],w,loop:!!loop,th:'Nature',t}));
// Landmarks that show from a bird's eye view. Ids point at stories; the rest are places in their own right.
const SPOTS=[
['ggb','Golden Gate Bridge',37.8078,-122.475,"Architecture","Opened in 1937, painted a color called International Orange because the primer looked too good to cover up. The foghorns are out there on the south pier and under midspan. That sound you know me by? That's them."],
['ferry','Ferry Building',37.7955,-122.3937,"Food & drink","Before the bridges, tens of millions of people a year came into the city through this one building. The clock tower rode out both big earthquakes. Come on a Saturday morning for the farmers market."],
['wharf',"Fisherman's Wharf",37.8087,-122.4169,"History","Tourist central, sure. But walk behind the restaurants on Jefferson in the early morning and there's still a working fleet hauling in crab."],
['deyoung','de Young Museum',37.7715,-122.4687,"Public art","Wrapped in copper that was meant to turn green like the trees around it. The tower's observation floor has been free to visit, and it's one of the best views in the park."],
['academy','California Academy of Sciences',37.7699,-122.4661,"Nature","A rainforest, a planetarium, an aquarium and an albino alligator, all under a living roof with hills in it."],
['sfmoma','SFMOMA',37.7857,-122.4011,"Public art","Seven floors of modern art. The ground-floor galleries have been free to walk into, no ticket needed."],
['gate','The Dragon Gate',37.7907,-122.4056,"Community","The front door to the oldest Chinatown in North America. Go through it, then get off Grant and into the alleys as soon as you can."],
['cablem','Cable Car Museum',37.7947,-122.4115,"History","It's free, and it's not a replica. Those giant wheels are pulling every cable car in the city, right now, in front of you."],
['mecanique','Musée Mécanique',37.8093,-122.4158,"Community","A shed full of hundred-year-old arcade machines, and they all still work. Bring quarters. Laffing Sal will haunt you."],
['yerba','Yerba Buena Gardens',37.7852,-122.4025,"Public art","A lawn, a waterfall you can walk behind, and a memorial to Dr. King cut into the stone."],
['japantown','Japantown Peace Plaza',37.7851,-122.4298,"Community","One of only a few Japantowns left in the country. The pagoda was a gift from Osaka. The mall next to it is where you eat."],
['grace','Grace Cathedral',37.7919,-122.4129,"Architecture","The doors are casts of Ghiberti's in Florence. Inside there's a labyrinth on the floor you can walk, and a chapel with a Keith Haring altarpiece."],
].map(([id,n,a,b,th,t])=>({id:'p-'+id,kind:'spot',n,a:'Landmark',c:[a,b],th,t}));
const BIGS=['lombard','coit','pfa','sutro','ladies','castro','dolores','cityhall','oracle','monkey','citylights','conservatory','sutrotower','balmy','alcatraz'];

// ---------- Good weather for something ----------
// h: one hour of forecast {t: °F, rain: %, low, cloud: %, wind: mph, vis: miles, hr, sunset (hour as a decimal), wet: inches so far today}
const OUTINGS=[
{id:'sunset',n:'A clear sunset',ask:'Clear sunsets',at:h=>h.hr===Math.floor(h.sunset),ok:h=>h.low<35&&h.cloud>8&&h.cloud<75&&h.rain<20,why:h=>`The horizon looks clear and there's just enough cloud to catch the color. Sun's down at ${tm(h.sunset)}.`,go:['v-landsend','v-grandview','v-corona','v-tank','v-sutroh','v-baker','v-ggover'],lead:1.2,stop:'bar'},
{id:'views',n:'You can see forever',ask:'Crystal-clear views',at:h=>h.hr>=10&&h.hr<=16,ok:h=>h.vis>12&&h.low<15&&h.cloud<40&&h.rain<10,why:()=>'No fog, no haze. This is a day for the tall places.',go:['v-twin','v-bernalhill','v-ggover','v-inspire','v-pioneer','t-lands'],stop:'coffee'},
{id:'warm',n:'An actual warm day',ask:'Warm days',at:h=>h.hr>=11&&h.hr<=17,ok:h=>h.t>=70&&h.rain<15&&h.wind<17,why:h=>`${Math.round(h.t)} degrees. In this city that's a holiday. Don't spend it inside.`,go:['v-dolorestop','v-baker','t-dunest','v-crissy','t-blueheron'],stop:'sweet'},
{id:'fog',n:'Walk into the fog',ask:'Good fog',at:h=>h.hr>=17&&h.hr<=21||h.hr>=7&&h.hr<9,ok:h=>h.low>85&&h.rain<25&&h.wind<20,why:()=>'Karl is in town. Streetlights with halos, horns on the water. It never looks more like itself.',go:['t-sutrof','falcon','v-ina','v-buenav','p-ggb'],stop:'bar'},
{id:'night',n:'City lights',ask:'Clear nights',at:h=>h.hr>=19&&h.hr<=22,ok:h=>h.low<25&&h.cloud<45&&h.rain<10&&h.wind<18,why:()=>'A clear night. The whole grid is lit up like somebody plugged it in. Bring a friend and a jacket.',go:['v-twin','v-pier14','v-treasure','v-tank','v-corona'],stop:'bar'},
{id:'rain',n:'Rainy-day plan',ask:'Cozy rain',at:h=>h.hr>=10&&h.hr<=20,ok:h=>h.rain>=60,why:()=>'It wants to rain. Good. Everything indoors is cozier, and nobody else is out.',go:['p-cablem','p-mecanique','citylights','p-grace','p-ferry','p-sfmoma','conservatory'],stop:'coffee',in:true},
{id:'kite',n:'Kite weather',ask:'Kite weather',at:h=>h.hr>=11&&h.hr<=17,ok:h=>h.wind>=14&&h.wind<25&&h.rain<10&&h.low<60,why:h=>`${Math.round(h.wind)} mile an hour wind and dry. Stop fighting it and go fly something.`,go:['v-crissy','v-funston','v-bernalhill','t-funstont'],stop:'coffee'},
{id:'washed',n:'After the rain',ask:'After the rain',at:h=>h.hr>=9&&h.hr<=17,ok:h=>h.wet>.12&&h.rain<20&&h.low<50,why:()=>'It rained, and now it isn\'t. The air is scrubbed and the woods smell incredible.',go:['t-sutrof','t-glen','t-davidt','t-lovers','v-bernalhill'],stop:'coffee'},
{id:'run',n:'Perfect for a run',ask:'Running weather',at:h=>h.hr>=6&&h.hr<=10,ok:h=>h.t>=46&&h.t<=60&&h.rain<15&&h.wind<10,why:h=>`${Math.round(h.t)} degrees and hardly any wind. Your legs will never have it easier.`,go:['t-crissyt','t-merced','t-dunest','t-bernalt'],stop:'coffee'},
{id:'fine',n:'Good enough to go',ask:'',at:()=>true,ok:h=>h.rain<40,why:h=>`${Math.round(h.t)} degrees and ${h.rain<15?'dry':'probably dry'}. You've gone out for less.`,go:['t-lands','v-pioneer','t-blueheron','v-alamo','t-lovers','p-ferry','v-tops','citylights','fillmore','v-pier14'],stop:'food'},
];
const tm=x=>{let h=Math.floor(x),m=Math.round((x-h)*60);if(m===60){h++;m=0}return`${h%12||12}:${String(m).padStart(2,'0')} ${h%24<12?'am':'pm'}`};
const FORECAST='https://api.open-meteo.com/v1/forecast?latitude=37.765&longitude=-122.445&hourly=temperature_2m,precipitation_probability,precipitation,cloud_cover,cloud_cover_low,wind_speed_10m,visibility&daily=sunrise,sunset&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FLos_Angeles&forecast_days=7';
// Turns the raw forecast into a flat list of hours, in San Francisco time.
function hoursOf(j){const H=j.hourly,sun={},rise={};const dec=s=>+s.slice(11,13)+s.slice(14,16)/60;j.daily.time.forEach((d,i)=>{sun[d]=dec(j.daily.sunset[i]);rise[d]=dec(j.daily.sunrise[i])});let wet=0,day='';
  return H.time.map((t,i)=>{const d=t.slice(0,10);if(d!==day){day=d;wet=0}wet+=H.precipitation[i]||0;return{day:d,hr:+t.slice(11,13),t:H.temperature_2m[i],rain:H.precipitation_probability[i]??0,cloud:H.cloud_cover[i],low:H.cloud_cover_low[i],wind:H.wind_speed_10m[i],vis:(H.visibility?.[i]??16000)/1609,sunset:sun[d],rise:rise[d],wet}})}
// The best coming moments, at most one of each kind a day.
function moments(hours,from){const o=[];for(const h of hours){if(from&&(h.day<from.day||h.day===from.day&&h.hr<from.hr))continue;for(const k of OUTINGS)if(k.id!=='fine'&&k.at(h)&&k.ok(h)&&!o.some(x=>x.k===k&&x.h.day===h.day))o.push({k,h})}return o}
if(typeof module!=='undefined')module.exports={VISTAS,TRAILS,SPOTS,OUTINGS,FORECAST,hoursOf,moments,tm};
