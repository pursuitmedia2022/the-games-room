// Phony (Party hub): the secret words. Each topic has 16 words that everyone in a room will know.
// Kept general and family friendly. The Phony sees only the topic (if that's switched on), never the word.
export const TOPICS = [
  { id: "food", name: "Food", words: ["Pizza", "Sushi", "Pancakes", "Curry", "Burger", "Lasagne", "Tacos", "Porridge", "Omelette", "Fish and chips", "Spaghetti", "Toast", "Soup", "Doughnut", "Popcorn", "Sandwich"] },
  { id: "animals", name: "Animals", words: ["Penguin", "Giraffe", "Kangaroo", "Octopus", "Hedgehog", "Elephant", "Shark", "Owl", "Crocodile", "Panda", "Camel", "Squirrel", "Flamingo", "Tortoise", "Bat", "Zebra"] },
  { id: "jobs", name: "Jobs", words: ["Firefighter", "Dentist", "Pilot", "Chef", "Teacher", "Plumber", "Astronaut", "Lifeguard", "Hairdresser", "Farmer", "Judge", "Magician", "Postman", "Vet", "Builder", "Nurse"] },
  { id: "places", name: "Places", words: ["Airport", "Hospital", "Library", "Beach", "Cinema", "Gym", "Supermarket", "Zoo", "Church", "Prison", "Casino", "Museum", "Campsite", "Petrol station", "Funfair", "Car wash"] },
  { id: "house", name: "Around the house", words: ["Toaster", "Bath", "Sofa", "Fridge", "Washing machine", "Doorbell", "Kettle", "Pillow", "Mirror", "Vacuum cleaner", "Curtains", "Remote control", "Light switch", "Stairs", "Bin", "Wardrobe"] },
  { id: "sport", name: "Sport", words: ["Football", "Tennis", "Golf", "Boxing", "Swimming", "Darts", "Skiing", "Cricket", "Snooker", "Surfing", "Bowling", "Cycling", "Rugby", "Ice hockey", "Basketball", "Marathon"] },
  { id: "transport", name: "Getting around", words: ["Bicycle", "Submarine", "Helicopter", "Taxi", "Hot air balloon", "Tractor", "Cruise ship", "Skateboard", "Train", "Ambulance", "Rocket", "Canoe", "Double-decker bus", "Motorbike", "Scooter", "Cable car"] },
  { id: "body", name: "The body", words: ["Elbow", "Eyebrow", "Knee", "Tongue", "Belly button", "Thumb", "Heart", "Teeth", "Ear", "Ankle", "Hair", "Nose", "Shoulder", "Lungs", "Toenail", "Skeleton"] },
  { id: "clothes", name: "Clothes", words: ["Wellies", "Tuxedo", "Pyjamas", "Bikini", "Scarf", "Onesie", "Flip-flops", "Top hat", "Raincoat", "Socks", "Wedding dress", "Tie", "Hoodie", "Sunglasses", "Apron", "Gloves"] },
  { id: "music", name: "Music", words: ["Guitar", "Drums", "Piano", "Violin", "Trumpet", "Karaoke", "Bagpipes", "Harp", "Microphone", "Orchestra", "Choir", "Headphones", "Saxophone", "DJ", "Accordion", "Triangle"] },
  { id: "party", name: "Party time", words: ["Balloon", "Birthday cake", "Fancy dress", "Disco ball", "Confetti", "Fireworks", "Piñata", "Party hat", "Limbo", "Musical chairs", "Champagne", "Wedding", "Hangover", "Bouncy castle", "Conga", "Candles"] },
  { id: "space", name: "Space", words: ["Moon", "Alien", "Black hole", "Telescope", "Mars", "Comet", "Space station", "Sun", "Saturn", "UFO", "Spacesuit", "Shooting star", "Gravity", "Eclipse", "Satellite", "Milky Way"] },
  { id: "seaside", name: "At the seaside", words: ["Sandcastle", "Seagull", "Ice cream", "Pier", "Crab", "Deckchair", "Lighthouse", "Sunburn", "Rock pool", "Donkey", "Bucket and spade", "Arcade", "Surfboard", "Jellyfish", "Sun cream", "Waves"] },
  { id: "christmas", name: "Christmas", words: ["Reindeer", "Mince pie", "Snowman", "Stocking", "Mistletoe", "Tinsel", "Turkey", "Santa", "Cracker", "Carol singers", "Advent calendar", "Sleigh", "Elf", "Panto", "Wrapping paper", "Brussels sprout"] },
  { id: "school", name: "School", words: ["Homework", "Detention", "Playground", "Calculator", "School bus", "Headteacher", "Lunchbox", "Exam", "Blackboard", "Sports day", "Uniform", "Pencil case", "Assembly", "School trip", "Spelling test", "Ruler"] },
  { id: "kitchen", name: "In the kitchen", words: ["Frying pan", "Rolling pin", "Microwave", "Whisk", "Oven glove", "Blender", "Tin opener", "Teapot", "Colander", "Cheese grater", "Chopsticks", "Corkscrew", "Spatula", "Ice cube", "Cookbook", "Sink"] },
  { id: "garden", name: "The garden", words: ["Lawnmower", "Trampoline", "Shed", "Barbecue", "Sunflower", "Garden gnome", "Hose", "Wheelbarrow", "Worm", "Bird feeder", "Hammock", "Pond", "Rose", "Swing", "Compost", "Scarecrow"] },
  { id: "holidays", name: "On holiday", words: ["Passport", "Suitcase", "Swimming pool", "Postcard", "Sunbed", "Hotel", "Jet lag", "Souvenir", "Map", "Tent", "Caravan", "Cruise", "Snorkel", "Theme park", "Ski lift", "Duty free"] },
  { id: "fairy", name: "Fairy tales", words: ["Dragon", "Castle", "Witch", "Glass slipper", "Giant", "Mermaid", "Unicorn", "Magic wand", "Troll", "Pumpkin carriage", "Poisoned apple", "Beanstalk", "Wolf", "Tower", "Fairy godmother", "Frog prince"] },
  { id: "weather", name: "Weather", words: ["Rainbow", "Thunder", "Snowflake", "Hurricane", "Fog", "Hailstones", "Heatwave", "Puddle", "Lightning", "Umbrella", "Tornado", "Frost", "Drizzle", "Icicle", "Weather forecast", "Breeze"] },
  { id: "games", name: "Games and toys", words: ["Chess", "Yo-yo", "Jigsaw", "Teddy bear", "Hide and seek", "Kite", "Spinning top", "Dominoes", "Marbles", "Video game", "Building blocks", "Doll's house", "Skipping rope", "Hopscotch", "Playing cards", "Water pistol"] },
  { id: "drinks", name: "Drinks", words: ["Coffee", "Milkshake", "Lemonade", "Cocktail", "Hot chocolate", "Orange juice", "Beer", "Smoothie", "Cup of tea", "Cola", "Wine", "Energy drink", "Tap water", "Prosecco", "Iced tea", "Coconut water"] },
];

export const topicOf = (id) => TOPICS.find((t) => t.id === id);
