// The board of Rich Pickings (games/table/rich-pickings.js). One category a block: its name, then five clues from easy to hard.
// A clue is "what is on the screen | the answer | other ways to say it; ... | three wrong ones; ..." (the wrong ones are for whoever plays at the TV, and for the computer players).
// Spelling, plurals, capitals and "the" don't matter (lib/bumsrules.js), so only list answers that are really different. Clues are at most 104 letters, categories 26.
const B = `
Things That Bite
This stripy big cat is the largest cat in the world|Tiger|siberian tiger|Lion;Leopard;Jaguar
Only the female of this tiny insect bites. She needs the blood for her eggs|Mosquito|mozzie|Flea;Bed bug;Tick
The biggest lizard in the world lives on a few islands in Indonesia|Komodo dragon|komodo|Goanna;Iguana;Gila monster
This Tasmanian animal has one of the strongest bites for its size of any mammal|Tasmanian devil|devil|Wombat;Quoll;Echidna
This American lizard, orange and black, is one of the few with a poisonous bite|Gila monster|gila|Chuckwalla;Iguana;Thorny devil

Big Cheeses
Traditionally, this stretchy cheese goes on a pizza Margherita|Mozzarella|mozarella|Cheddar;Brie;Gouda
This Swiss cheese is famous for its holes|Emmental|emmenthal;emmentaler;swiss|Gruyère;Raclette;Gouda
This Greek cheese is crumbled into a Greek salad|Feta|fetta|Halloumi;Ricotta;Parmesan
Named after an English village, this blue cheese is often eaten at Christmas|Stilton||Cheddar;Wensleydale;Red Leicester
This salty Cypriot cheese squeaks, and goes brown in the pan without melting|Halloumi|haloumi|Feta;Paneer;Manchego

Royal Pains
This English king had six wives|Henry VIII|henry the eighth;henry 8;henry the 8th;king henry viii|Charles I;Richard III;George III
She was Queen of France when the Revolution came, and lost her head in 1793|Marie Antoinette|antoinette|Josephine;Catherine the Great;Mary Tudor
This king's skeleton turned up under a car park in Leicester in 2012|Richard III|richard the third;richard 3;king richard iii;richard the 3rd|Henry V;King John;Edward II
This queen died in 1901, after more than 63 years on the throne|Victoria|queen victoria|Anne;Mary I;Elizabeth I
This French king was called the Sun King, and built the palace at Versailles|Louis XIV|louis the fourteenth;louis 14;louis the 14th|Louis XVI;Napoleon;Henry IV

Down Under
This big red rock stands in the middle of Australia|Uluru|ayers rock|Kata Tjuta;The Olgas;Mount Kosciuszko
This city is the capital of Australia|Canberra||Sydney;Melbourne;Perth
This salty black spread for toast was invented in Melbourne in the 1920s|Vegemite||Marmite;Promite;Nutella
This stretch of water separates Tasmania from the mainland|Bass Strait|the bass strait|Torres Strait;Tasman Sea;Cook Strait
This 1956 host city was the first in Australia to hold the Olympics|Melbourne||Sydney;Brisbane;Adelaide

What's in the Fridge?
This Japanese dish is often raw fish on a little pillow of rice|Sushi|nigiri|Ramen;Tempura;Miso
Guacamole is made by mashing up this fruit|Avocado|avo|Lime;Kiwi fruit;Mango
Hummus is mostly made from this|Chickpeas|chickpea;garbanzo beans;garbanzo|Lentils;Broad beans;Sesame oil
These three little letters are a flavour enhancer often found in instant noodles|MSG|monosodium glutamate|BLT;GMO;PVC
This pricey orange spice is picked by hand from crocus flowers|Saffron||Turmeric;Paprika;Cumin

Hair Today
This princess let down her very long hair from a tower|Rapunzel||Cinderella;Snow White;Belle
In Greek myth, this woman had snakes for hair|Medusa||Athena;Hera;Pandora
This strong man in the Bible lost his strength when his hair was cut|Samson|sampson|Goliath;Solomon;Noah
This stuff, also found in fingernails, is what hair is made of|Keratin||Collagen;Calcium;Melanin
This Mexican painter is known for self-portraits with one long eyebrow|Frida Kahlo|kahlo;frida;frida carlo|Diego Rivera;Georgia O'Keeffe;Salma Hayek

Space Cadets
He was the first person to walk on the Moon|Neil Armstrong|armstrong|Buzz Aldrin;Yuri Gagarin;John Glenn
This is the biggest planet in our solar system|Jupiter||Saturn;Neptune;Earth
In 2006 this world was told it wasn't a proper planet any more|Pluto||Mercury;Ceres;Uranus
In 1961 this Soviet pilot became the first person in space|Yuri Gagarin|gagarin|Neil Armstrong;Alexei Leonov;Alan Shepard
This dog was sent into orbit by the Soviet Union in 1957|Laika||Belka;Strelka;Lassie

Bits of You
This is the largest organ of the human body|Skin|the skin|Liver;Lungs;Brain
Your femur is the longest bone you have. This is the everyday name for it|Thigh bone|thigh|Shin bone;Collarbone;Backbone
Grown-ups normally have this many teeth, wisdom teeth included|32|thirty two;thirty-two|28;30;36
This organ makes insulin|Pancreas||Liver;Kidney;Spleen
This is the only bone in your body that isn't joined to another one|Hyoid|hyoid bone|Kneecap;Coccyx;Collarbone

Sink or Swim
This ship hit an iceberg in April 1912|Titanic|the titanic|Lusitania;Mary Celeste;Bismarck
This is the largest ocean in the world|Pacific|pacific ocean|Atlantic;Indian;Arctic
You can float easily in this very salty lake between Israel and Jordan|Dead Sea|the dead sea|Red Sea;Caspian Sea;Black Sea
Fish use these to breathe under water|Gills|gill|Fins;Lungs;Scales
This is the deepest part of any ocean, in the western Pacific|Mariana Trench|challenger deep;marianas trench;mariana|Puerto Rico Trench;Tonga Trench;Bermuda Triangle

Men in Tights
This outlaw robbed the rich to feed the poor in Sherwood Forest|Robin Hood||Dick Turpin;Ned Kelly;William Tell
This superhero grew up as Clark Kent|Superman||Batman;Spider-Man;The Flash
Lycra is a brand name for this stretchy stuff|Spandex|elastane|Nylon;Polyester;Velcro
This Russian composer wrote the ballet Swan Lake|Tchaikovsky|chaikovsky;tchaikovski;pyotr tchaikovsky|Mozart;Beethoven;Rachmaninoff
This Mexican style of wrestling is famous for its masks|Lucha libre|lucha|Sumo;Judo;Capoeira

Going, Going, Gone
This giant sea animal is the largest animal alive today|Blue whale|whale|Megalodon;Giant squid;Elephant
This fat bird from Mauritius died out in the 1600s|Dodo|the dodo|Emu;Great auk;Moa
A volcano buried this Roman town in AD 79|Pompeii|pompei|Rome;Carthage;Troy
The last known one of these stripy Tasmanian animals died in Hobart in 1936|Thylacine|tasmanian tiger;tassie tiger|Quagga;Quoll;Numbat
This hairy relative of the elephant died out about 4,000 years ago|Woolly mammoth|mammoth;wooly mammoth|Mastodon;Woolly rhino;Giant sloth

Number Crunchers
A spider has this many legs|8|eight|6;10;12
There are this many minutes in two hours|120|one hundred and twenty;hundred and twenty|100;140;200
A hexagon has this many sides|6|six|5;7;8
This is the only even prime number|2|two|4;6;0
This is the square root of 144|12|twelve|14;11;16

Nice Work If You Can
This person looks after your teeth|Dentist||Optician;Chiropodist;Butcher
This person puts shoes on horses|Farrier|blacksmith|Cobbler;Jockey;Saddler
This person makes barrels|Cooper||Thatcher;Tanner;Fletcher
This person stuffs dead animals for display|Taxidermist||Undertaker;Vet;Upholsterer
This person studies earthquakes|Seismologist||Volcanologist;Meteorologist;Geographer

Around the World
This city has the Eiffel Tower|Paris||Rome;Berlin;Brussels
This country is shaped like a boot|Italy||Spain;Greece;Portugal
Machu Picchu is in this country|Peru||Mexico;Chile;Bolivia
This is the smallest country in the world|Vatican City|the vatican;vatican|Monaco;San Marino;Malta
This country has the most people in Africa|Nigeria||Egypt;Ethiopia;South Africa

Capital Letters
This is the capital of Japan|Tokyo||Kyoto;Osaka;Beijing
This is the capital of Canada|Ottawa||Toronto;Vancouver;Montreal
This is the capital of New Zealand|Wellington||Auckland;Christchurch;Hamilton
This is the capital of Turkey|Ankara||Istanbul;Izmir;Antalya
This is the capital of Mongolia|Ulaanbaatar|ulan bator;ulanbator;ulan batar|Astana;Tashkent;Bishkek

Once Upon a Time
She lost a glass slipper on her way home from a ball|Cinderella||Snow White;Rapunzel;Sleeping Beauty
He sold the family cow for some magic beans|Jack|jack and the beanstalk|Hansel;Tom Thumb;Aladdin
His nose grew when he told lies|Pinocchio|pinochio|Rumpelstiltskin;Geppetto;Humpty Dumpty
This Danish writer gave us The Ugly Duckling and The Little Mermaid|Hans Christian Andersen|andersen;hans andersen;hans christian anderson;anderson|Lewis Carroll;Roald Dahl;Aesop
These German brothers collected Hansel and Gretel and Rapunzel|The Brothers Grimm|grimm;brothers grimm;grimm brothers;jacob and wilhelm grimm|The Montgolfiers;Hans Christian Andersen;The Von Trapps

Loud Music
This band sang We Will Rock You|Queen||Led Zeppelin;Kiss;The Who
This band from Sydney sang Highway to Hell|AC/DC|acdc;ac dc|INXS;Cold Chisel;Midnight Oil
You hit this set of instruments with sticks at the back of the band|Drums|drum;drum kit|Bagpipes;Keyboard;Cello
This member of Black Sabbath was called the Prince of Darkness|Ozzy Osbourne|ozzy;osbourne;ozzy osborne|Alice Cooper;Tony Iommi;Gene Simmons
This guitarist played with his teeth, and set fire to his guitar at Monterey in 1967|Jimi Hendrix|hendrix;jimmy hendrix|Eric Clapton;Pete Townshend;Keith Richards

Pop Goes the Sofa
This Swedish group won Eurovision in 1974 with Waterloo|ABBA||Roxette;Ace of Base;Europe
She was the Queen of Pop, and sang Like a Virgin|Madonna||Cher;Cyndi Lauper;Kylie Minogue
This singer had a hit with Purple Rain|Prince||Michael Jackson;Stevie Wonder;George Michael
He played piano, wore big glasses and sang Rocket Man|Elton John|elton|Billy Joel;David Bowie;Stevie Wonder
This Icelandic singer wore a dress shaped like a swan to the 2001 Oscars|Björk|bjork|Enya;Dido;Annie Lennox

Lights, Camera
This 1975 film made people scared to go in the sea|Jaws||Piranha;The Birds;Alien
Leonardo DiCaprio and Kate Winslet were on a sinking ship in this 1997 film|Titanic|the titanic|The Poseidon Adventure;Pearl Harbor;Romeo and Juliet
This director made Psycho and The Birds|Alfred Hitchcock|hitchcock|Stanley Kubrick;Steven Spielberg;Orson Welles
In The Wizard of Oz, this is the name of Dorothy's dog|Toto||Lassie;Benji;Rover
This 1941 film by Orson Welles begins with the word Rosebud|Citizen Kane||Casablanca;The Third Man;Vertigo

Telly Addicts
This yellow family lives at 742 Evergreen Terrace|The Simpsons|simpson;simpsons|The Flintstones;The Griffins;The Jetsons
In Friends, this is the name of the coffee shop|Central Perk|central park|Monk's;Cheers;MacLaren's
This time traveller flies about in a blue police box|Doctor Who|dr who;the doctor|Sherlock Holmes;Captain Kirk;Marty McFly
In Fawlty Towers, the hotel is in this English seaside town|Torquay||Blackpool;Brighton;Bournemouth
In Breaking Bad, chemistry teacher Walter White uses this famous scientist's name|Heisenberg|werner heisenberg|Einstein;Schrödinger;Oppenheimer

Bottoms Up
This spirit is the main ingredient in a mojito|Rum|white rum|Vodka;Gin;Tequila
Tequila is made from this spiky plant|Agave|blue agave|Aloe vera;Cactus;Pineapple
Real Champagne only comes from this country|France||Italy;Spain;Germany
This berry gives gin its flavour|Juniper|juniper berry|Elderberry;Blackberry;Cranberry
This green spirit was nicknamed the green fairy|Absinthe|absinth|Chartreuse;Crème de menthe;Midori

Old Bones
This dinosaur's name means tyrant lizard king|Tyrannosaurus rex|t rex;trex;tyrannosaurus|Velociraptor;Stegosaurus;Triceratops
This dinosaur had three horns on its face|Triceratops||Stegosaurus;Diplodocus;Ankylosaurus
Someone who studies fossils is called this|Palaeontologist|paleontologist|Archaeologist;Geologist;Zoologist
This is the hard golden tree sap that insects get stuck in for millions of years|Amber||Jade;Jet;Opal
This Jurassic dinosaur had big plates down its back and spikes on its tail|Stegosaurus||Diplodocus;Triceratops;Iguanodon

Man's Best Friend
This tiny dog is named after a state in Mexico|Chihuahua||Pug;Pomeranian;Maltese
This spotty dog starred in a Disney film, a hundred and one times|Dalmatian|dalmation|Beagle;Pointer;Great Dane
This big Swiss dog is famous for rescuing people in the snow|St Bernard|saint bernard|Husky;Newfoundland;Rottweiler
This African dog is known for not barking|Basenji||Whippet;Ridgeback;Saluki
In Greek myth, this three-headed dog guards the underworld|Cerberus||Argos;Anubis;Fenrir

On the Ball
This sport has a shuttlecock|Badminton||Squash;Tennis;Lacrosse
In golf, one under par on a hole is called this|Birdie|a birdie|Eagle;Bogey;Albatross
Tennis players eat strawberries and wear white at this tournament|Wimbledon||The US Open;The French Open;The Australian Open
In ten-pin bowling, a perfect game scores this|300|three hundred|100;250;500
This country won the first football World Cup, in 1930|Uruguay||Brazil;Argentina;Italy

Olympic Efforts
The Olympic flag has this many rings|5|five|4;6;7
This country held the first modern Olympics, in 1896|Greece||France;Italy;England
This Jamaican ran 100 metres in 9.58 seconds|Usain Bolt|bolt|Yohan Blake;Asafa Powell;Carl Lewis
This Australian lit the flame at Sydney in 2000, then won the 400 metres|Cathy Freeman|freeman;kathy freeman|Dawn Fraser;Betty Cuthbert;Raelene Boyle
This American swimmer won eight gold medals at Beijing in 2008|Michael Phelps|phelps|Mark Spitz;Ian Thorpe;Ryan Lochte

Rude Vegetables
Halloween lanterns are carved out of these|Pumpkins|pumpkin|Turnips;Melons;Marrows
This vegetable makes you cry when you cut it|Onion||Leek;Garlic;Radish
This purple vegetable is also called an aubergine|Eggplant||Beetroot;Turnip;Red cabbage
Sauerkraut is made from this|Cabbage||Cucumber;Cauliflower;Lettuce
This hot green paste comes with sushi. The real plant is hard to grow|Wasabi||Horseradish;Mustard;Pesto

Bright Sparks
He came up with E = mc²|Albert Einstein|einstein|Isaac Newton;Stephen Hawking;Galileo
An apple is said to have helped him work out gravity|Isaac Newton|newton;sir isaac newton|Charles Darwin;Galileo;Albert Einstein
He discovered penicillin in 1928|Alexander Fleming|fleming|Louis Pasteur;Joseph Lister;Edward Jenner
She won Nobel Prizes in both physics and chemistry|Marie Curie|curie;madame curie|Rosalind Franklin;Ada Lovelace;Jane Goodall
This naturalist sailed on HMS Beagle, then wrote On the Origin of Species|Charles Darwin|darwin|Joseph Banks;James Cook;Alfred Wallace

It's Elementary
H is the letter for this gas, the lightest there is|Hydrogen||Helium;Oxygen;Nitrogen
Au is short for this shiny metal|Gold||Silver;Aluminium;Copper
This metal is liquid at room temperature|Mercury|quicksilver|Lead;Tin;Zinc
Diamonds are made of this|Carbon||Quartz;Silicon;Calcium
Na is the symbol for this|Sodium|natrium|Nitrogen;Nickel;Neon

Arty Types
He painted the Mona Lisa|Leonardo da Vinci|da vinci;leonardo;davinci|Michelangelo;Raphael;Rembrandt
He painted Starry Night, and lost an ear|Vincent van Gogh|van gogh;vangogh;van gough|Claude Monet;Paul Gauguin;Paul Cézanne
This American artist painted cans of Campbell's soup|Andy Warhol|warhol|Jackson Pollock;Roy Lichtenstein;David Hockney
This Norwegian painted The Scream|Edvard Munch|munch;edward munch|Gustav Klimt;Henrik Ibsen;Salvador Dalí
This Spaniard painted Guernica, about the bombing of a town|Pablo Picasso|picasso|Salvador Dalí;Joan Miró;Francisco Goya

Between the Covers
This boy wizard has a scar shaped like lightning|Harry Potter|potter|Ron Weasley;Frodo;Percy Jackson
She wrote about Hercule Poirot and Miss Marple|Agatha Christie|christie|Enid Blyton;P. D. James;Ruth Rendell
This captain hunted a white whale called Moby Dick|Captain Ahab|ahab|Captain Nemo;Captain Hook;Ishmael
He wrote A Christmas Carol and Oliver Twist|Charles Dickens|dickens|Thomas Hardy;Oscar Wilde;Mark Twain
This George Orwell book has a pig in charge called Napoleon|Animal Farm||Nineteen Eighty-Four;Charlotte's Web;Lord of the Flies

Shakespeare in Shorts
These two teenagers from Verona fell in love, and it went badly|Romeo and Juliet|romeo juliet;romeo & juliet|Antony and Cleopatra;Hamlet and Ophelia;Beatrice and Benedick
"To be, or not to be" is from this play|Hamlet||Macbeth;Othello;King Lear
Three witches stir a cauldron in this Scottish play|Macbeth||Hamlet;The Tempest;King Lear
In A Midsummer Night's Dream, Bottom is given the head of this animal|Donkey|ass|Horse;Pig;Goat
This moneylender demands a pound of flesh in The Merchant of Venice|Shylock||Iago;Antonio;Falstaff

Myths and Mrs
This Greek hero had a weak spot in his heel|Achilles||Hercules;Odysseus;Perseus
This Norse god of thunder carried a hammer|Thor||Odin;Loki;Freyr
This half man, half bull lived in a maze on Crete|Minotaur|the minotaur|Centaur;Cyclops;Satyr
She opened a jar, or a box, and let out all the troubles of the world|Pandora||Medusa;Persephone;Helen of Troy
This king wished that everything he touched would turn to gold|Midas|king midas|Croesus;Minos;Priam

Walk Like an Egyptian
This boy king's tomb was found by Howard Carter in 1922|Tutankhamun|king tut;tutankhamen;tut|Ramesses II;Khufu;Akhenaten
This is the river that runs through Egypt|Nile|the nile;river nile|Congo;Tigris;Jordan
This queen of Egypt loved Julius Caesar, then Mark Antony|Cleopatra||Nefertiti;Hatshepsut;Isis
This stone helped people read hieroglyphs|Rosetta Stone|rosetta;the rosetta stone|Blarney Stone;Philosopher's stone;Stone of Scone
This Egyptian god of the dead had the head of a jackal|Anubis||Horus;Ra;Thoth

When in Rome
Gladiators fought in this huge building in Rome|Colosseum|coliseum;the colosseum|Pantheon;Parthenon;Circus Maximus
Mount Vesuvius is one of these|Volcano|a volcano|Glacier;Temple;Desert
In Roman numerals, this letter means fifty|L||C;D;V
He was stabbed on the Ides of March|Julius Caesar|caesar|Nero;Augustus;Caligula
This general crossed the Alps with elephants to attack Rome|Hannibal||Spartacus;Attila the Hun;Alexander the Great

Toy Box
You jump over this while two people turn it|Skipping rope|rope;jump rope;skip rope|Kite;Hula hoop;Stilts
This toy rolls up and down a string tied to your finger|Yo-yo|yoyo;yo yo|Spinning top;Kite;Pogo stick
Look into this tube and turn it to see changing patterns|Kaleidoscope|kaliedoscope|Telescope;Periscope;Microscope
This toy bear is named after a US president|Teddy bear|teddy;ted|Paddington;Rupert;Care Bear
These wooden dolls from Russia fit one inside another|Matryoshka dolls|matryoshka;russian dolls;nesting dolls;babushka dolls;babushka;stacking dolls|Rag dolls;Marionettes;Peg dolls

Fur and Feathers
This is the tallest animal in the world|Giraffe||Elephant;Ostrich;Camel
This is the fastest animal on land|Cheetah|cheeta|Lion;Greyhound;Horse
This Australian animal has a beak like a duck, and lays eggs|Platypus|duck billed platypus|Echidna;Pelican;Wombat
A group of crows is called this|Murder|a murder|Parliament;Gaggle;Pride
A baby hedgehog is called this|Hoglet||Kit;Pup;Pricklet

Bugs and Hisses
This insect starts life as a caterpillar|Butterfly|moth|Ladybird;Beetle;Dragonfly
Bees make this out of nectar|Honey||Wax;Silk;Pollen
King, Indian and spitting are all kinds of this snake|Cobra||Python;Viper;Mamba
Cochineal, a red food colouring, comes from this|Insects|insect;bugs;bug;beetles|Beetroot;Roses;Red clay
This is the world's heaviest snake, from South America|Green anaconda|anaconda|Boa constrictor;Reticulated python;King cobra

Ups and Downs
This is the highest mountain in the world|Mount Everest|everest;mt everest|K2;Mont Blanc;Kilimanjaro
This leaning tower is in Italy|Tower of Pisa|pisa;leaning tower of pisa|Big Ben;Giotto's Tower;Blackpool Tower
This is the highest mountain in Africa|Kilimanjaro|mount kilimanjaro;mt kilimanjaro|Mount Kenya;Table Mountain;Mount Sinai
The world's tallest building is in this city|Dubai||Shanghai;New York;Kuala Lumpur
In 1953 this New Zealander and Tenzing Norgay were first to the top of Everest|Edmund Hillary|hillary;sir edmund hillary;hilary|George Mallory;Reinhold Messner;Peter Snell

Eighties Ladies and Gents
In the 1980s people wore these knitted tubes round their ankles to dance|Leg warmers|legwarmers|Garters;Spats;Moon boots
This wall came down in November 1989|Berlin Wall|berlin;the berlin wall|Hadrian's Wall;The Great Wall;The Western Wall
This woman was Britain's prime minister all through the 1980s|Margaret Thatcher|thatcher;maggie thatcher|Theresa May;Indira Gandhi;Angela Merkel
This sports car was the time machine in Back to the Future|DeLorean|de lorean|Ferrari;Corvette;Lotus
This was the first video ever shown on MTV, by The Buggles|Video Killed the Radio Star||Money for Nothing;Take On Me;Thriller

Money, Money, Money
This is the money they use in Japan|Yen||Yuan;Won;Baht
This is the money they use in Germany|Euro|euros|Mark;Franc;Pound
This is the currency of India|Rupee|rupees|Rial;Dinar;Taka
This is the money they use in South Africa|Rand|rands|Naira;Shilling;Krone
This is the money they use in Poland|Zloty|zlotys|Forint;Koruna;Leu

Christmas Leftovers
This reindeer has a very shiny nose|Rudolph|rudolf|Dasher;Blitzen;Comet
People kiss under this at Christmas|Mistletoe||Holly;Ivy;The tree
In the song, my true love gave me this on the first day of Christmas|A partridge in a pear tree|partridge|Two turtle doves;Three French hens;Five gold rings
Norway sends a giant Christmas tree to this London square every year|Trafalgar Square|trafalgar|Leicester Square;Sloane Square;Covent Garden
This country gave us the Christmas song Silent Night|Austria||Germany;Switzerland;England

Words of Wisdom
This word reads the same forwards and backwards, and is what you call your mother|Mum|mom|Nan;Dad;Pop
A word that means the opposite of another is called this|Antonym||Synonym;Homonym;Acronym
"Bonjour" is hello in this language|French||Spanish;Italian;German
Speech marks, commas and full stops are all kinds of this|Punctuation|punctuation marks|Grammar;Vowels;Verbs
This word for a fear of spiders comes from Greek|Arachnophobia||Claustrophobia;Agoraphobia;Entomophobia

Breakfast in Bed
Bees make this, and you can spread it on toast|Honey||Jam;Marmalade;Butter
Marmalade is usually made from this fruit|Oranges|orange;seville oranges|Apricots;Lemons;Peaches
This flaky, curved pastry goes with coffee in France|Croissant|crossant|Baguette;Brioche;Crumpet
This Swiss mix of oats, nuts and fruit was invented by a doctor|Muesli|bircher muesli;bircher|Granola;Porridge;Corn flakes
Eggs Benedict comes with this buttery yellow sauce|Hollandaise|hollandaise sauce|Béarnaise;Béchamel;Mayonnaise

Kids' Stuff
This bear lives in the Hundred Acre Wood and loves honey|Winnie the Pooh|pooh;winnie;pooh bear|Paddington;Baloo;Rupert
Mike and Sulley work at a scary factory in this Pixar film|Monsters, Inc.|monsters inc;monsters incorporated|Inside Out;Toy Story;Up
This clownfish gets lost, and his dad crosses the ocean to get him back|Nemo|finding nemo|Dory;Flounder;Bubbles
This nanny floated in with an umbrella and a very big bag|Mary Poppins|poppins|Nanny McPhee;Mrs Doubtfire;Maria von Trapp
He wrote Matilda, The Twits and The BFG|Roald Dahl|dahl|Dr. Seuss;David Walliams;C. S. Lewis

Planes and Trains
These brothers made the first powered aeroplane flight, in 1903|The Wright brothers|wright;wright brothers;orville and wilbur wright|The Montgolfiers;The Marx Brothers;The Lumières
This supersonic passenger jet made its last flight in 2003|Concorde|concord|Boeing 747;Spitfire;Tupolev
This train tunnel joins England and France|Channel Tunnel|chunnel;the channel tunnel;eurotunnel|Gotthard Tunnel;Severn Tunnel;Mont Blanc Tunnel
This luxury train is the scene of an Agatha Christie murder|Orient Express|the orient express|Flying Scotsman;Blue Train;The Ghan
This American woman flew the Atlantic alone in 1932, then vanished in 1937|Amelia Earhart|earhart;amelia airhart|Amy Johnson;Bessie Coleman;Sally Ride

What a Card
There are this many cards in a pack, not counting jokers|52|fifty two;fifty-two|48;54;50
Spades are one of the black suits. This is the other one|Clubs|club|Diamonds;Cups;Swords
In poker, five cards of one suit make this hand|Flush|a flush|Straight;Full house;Three of a kind
In blackjack, you want to get as close as you can to this number|21|twenty one;twenty-one|18;31;25
Motörhead's most famous song is named after this card|Ace of spades|the ace of spades|Queen of hearts;Jack of clubs;King of diamonds

World Records
This is the longest wall in the world|Great Wall of China|the great wall;great wall;china|Hadrian's Wall;Berlin Wall;Walls of Troy
This is the hottest planet in our solar system|Venus||Mercury;Mars;Jupiter
This is the largest country in the world|Russia||Canada;China;USA
This big flightless bird lays the largest eggs of any living bird|Ostrich||Emu;Cassowary;Albatross
This is the largest hot desert in the world|Sahara|the sahara|Gobi;Kalahari;Simpson

Smells Like Victory
This general was beaten at Waterloo in 1815|Napoleon|napoleon bonaparte;bonaparte|Wellington;Nelson;Robespierre
The Trojan War was won with a giant wooden one of these|Horse|trojan horse|Ship;Bull;Ladder
This admiral won the Battle of Trafalgar, and stands on a column in London|Nelson|horatio nelson;lord nelson;admiral nelson|Wellington;Drake;Raleigh
This French teenager led an army, and was burned at the stake in 1431|Joan of Arc|jeanne d arc|Marie Antoinette;Eleanor of Aquitaine;Catherine de' Medici
William the Conqueror won this battle in 1066|Hastings|battle of hastings|Agincourt;Bosworth;Stamford Bridge
`;
// The last question: a category you see while you decide what to risk, then a harder one.
const F = `
Famous Last Words|This Roman is said to have cried "Et tu, Brute?" at the end, thanks to Shakespeare|Julius Caesar|caesar|Mark Antony;Nero;Augustus
Flags|This is the only country whose flag isn't a rectangle or a square|Nepal||Switzerland;Bhutan;Tonga
Islands|This is the largest island in the world, not counting Australia|Greenland||New Guinea;Madagascar;Borneo
Inventors|He is credited with the first telephone patent, in 1876|Alexander Graham Bell|bell;graham bell|Thomas Edison;Guglielmo Marconi;Nikola Tesla
Animals|This is the only mammal that can truly fly|Bat||Flying squirrel;Sugar glider;Lemur
Deserts|This cold place is the largest desert in the world|Antarctica|antarctic;the antarctic;south pole|The Sahara;The Gobi;The Arctic
Explorers|In 1911 this Norwegian led the first team to reach the South Pole|Roald Amundsen|amundsen|Robert Scott;Ernest Shackleton;Edmund Hillary
The Body|The smallest bone in your body is found here|The ear|ear;middle ear;inner ear|The nose;The little toe;The wrist
Composers|He went on writing music after he had gone deaf, including his Ninth Symphony|Beethoven|ludwig van beethoven|Mozart;Bach;Handel
The Bible|This is the first book of the Bible|Genesis||Exodus;Matthew;Psalms
Rivers|This river runs through Vienna, Budapest and Belgrade|Danube|the danube|Rhine;Volga;Elbe
Board Games|Two players race fifteen pieces each around 24 narrow triangles in this ancient game|Backgammon||Mancala;Draughts;Chess
Planets|This planet spins on its side, and people giggle at its name|Uranus||Saturn;Neptune;Venus
Clothes|This piece of swimwear is named after an island where atom bombs were tested|Bikini|the bikini|Bermuda shorts;Sarong;Tankini
`;
const split = (s) => s.split(";").filter(Boolean), clue = ([q, text, say, no]) => ({ q, a: [{ text, say: split(say) }], no: split(no) });
export const BOARD = B.trim().split("\n\n").map((b) => { const [name, ...l] = b.split("\n"); return { name, clues: l.map((x) => clue(x.split("|"))) }; });
export const LAST = F.trim().split("\n").map((l) => { const [name, ...x] = l.split("|"); return { name, ...clue(x) }; });
