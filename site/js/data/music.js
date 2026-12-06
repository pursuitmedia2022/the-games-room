// Every question here needs its own drawing in lib/qpics.js (keyed by its exact text); tests/pictures.mjs checks it.
// Sound Check extras. Multiple-choice music questions come from questions.js (subject "music").

// Name the Decade: song or music moment -> decade it came out.
export const DECADES = [
  { q: "Elvis Presley, 'Hound Dog'", y: 1956 },
  { q: "Chuck Berry, 'Johnny B. Goode'", y: 1958 },
  { q: "The Beatles, 'Hey Jude'", y: 1968 },
  { q: "The Rolling Stones, '(I Can't Get No) Satisfaction'", y: 1965 },
  { q: "Simon & Garfunkel, 'Bridge over Troubled Water'", y: 1970 },
  { q: "Queen, 'Bohemian Rhapsody'", y: 1975 },
  { q: "ABBA, 'Dancing Queen'", y: 1976 },
  { q: "Bee Gees, 'Stayin' Alive'", y: 1977 },
  { q: "AC/DC, 'Highway to Hell'", y: 1979 },
  { q: "Michael Jackson, 'Billie Jean'", y: 1983 },
  { q: "Men at Work, 'Down Under' hits number one in the US", y: 1983 },
  { q: "Madonna, 'Like a Prayer'", y: 1989 },
  { q: "Midnight Oil, 'Beds Are Burning'", y: 1987 },
  { q: "Nirvana, 'Smells Like Teen Spirit'", y: 1991 },
  { q: "Spice Girls, 'Wannabe'", y: 1996 },
  { q: "Britney Spears, '...Baby One More Time'", y: 1998 },
  { q: "OutKast, 'Hey Ya!'", y: 2003 },
  { q: "Beyoncé, 'Single Ladies (Put a Ring on It)'", y: 2008 },
  { q: "Gotye, 'Somebody That I Used to Know'", y: 2011 },
  { q: "Adele, 'Rolling in the Deep'", y: 2010 },
  { q: "Pharrell Williams, 'Happy'", y: 2013 },
  { q: "Ed Sheeran, 'Shape of You'", y: 2017 },
  { q: "The Weeknd, 'Blinding Lights'", y: 2019 },
  { q: "Olivia Rodrigo, 'drivers license'", y: 2021 },
  { q: "Frank Sinatra, 'My Way'", y: 1969 },
  { q: "Whitney Houston, 'I Will Always Love You'", y: 1992 },
  { q: "Kylie Minogue, 'Can't Get You Out of My Head'", y: 2001 },
];

// Who's That? Three clues, vaguest first. Guess early for more points.
export const ARTISTS = [
  { a: "David Bowie", w: ["Elton John", "Mick Jagger", "Rod Stewart"], clues: [
    "This English singer kept reinventing himself across five decades.",
    "One of his alter egos fronted the Spiders from Mars.",
    "His songs include 'Heroes', 'Space Oddity' and 'Let's Dance'."] },
  { a: "Taylor Swift", w: ["Katy Perry", "Adele", "Ariana Grande"], clues: [
    "She started out in country music in Nashville as a teenager.",
    "She has re-recorded several of her earlier albums.",
    "Her record-breaking tour was called The Eras Tour."] },
  { a: "Elton John", w: ["Billy Joel", "Freddie Mercury", "Stevie Wonder"], clues: [
    "This pianist was born Reginald Dwight.",
    "He's famous for flamboyant glasses and costumes.",
    "He rewrote 'Candle in the Wind' in 1997."] },
  { a: "Bob Marley", w: ["Jimmy Cliff", "Peter Tosh", "Desmond Dekker"], clues: [
    "He was born in the Jamaican village of Nine Mile.",
    "His band was called the Wailers.",
    "His 1984 best-of album 'Legend' is one of the best-selling ever."] },
  { a: "Kylie Minogue", w: ["Delta Goodrem", "Natalie Imbruglia", "Dannii Minogue"], clues: [
    "Before pop stardom she was a soap opera actor.",
    "She played mechanic Charlene Robinson.",
    "Her hits include 'Spinning Around' and 'Can't Get You Out of My Head'."] },
  { a: "Beyoncé", w: ["Rihanna", "Alicia Keys", "Mariah Carey"], clues: [
    "She first found fame in a girl group from Houston.",
    "That group was Destiny's Child.",
    "Her 2016 visual album was called 'Lemonade'."] },
  { a: "Johnny Cash", w: ["Willie Nelson", "Kris Kristofferson", "Merle Haggard"], clues: [
    "This singer was known as 'The Man in Black'.",
    "He famously recorded live albums inside prisons.",
    "His hits include 'Ring of Fire' and 'I Walk the Line'."] },
  { a: "Prince", w: ["Michael Jackson", "Lionel Richie", "Rick James"], clues: [
    "He played most of the instruments on his own records.",
    "For years he used an unpronounceable symbol as his name.",
    "His 1984 film and album shared the title 'Purple Rain'."] },
  { a: "Adele", w: ["Amy Winehouse", "Florence Welch", "Duffy"], clues: [
    "This London singer names her albums after her age at the time.",
    "She sang the theme for the Bond film 'Skyfall'.",
    "Her hits include 'Someone Like You' and 'Hello'."] },
  { a: "Freddie Mercury", w: ["Brian May", "Roger Daltrey", "Robert Plant"], clues: [
    "He was born Farrokh Bulsara in Zanzibar.",
    "He famously led a stadium sing-along at Live Aid in 1985.",
    "He was Queen's lead singer."] },
  { a: "Dolly Parton", w: ["Shania Twain", "Reba McEntire", "Loretta Lynn"], clues: [
    "She grew up one of twelve children in the Tennessee mountains.",
    "She has a theme park named after her.",
    "She wrote both 'Jolene' and 'I Will Always Love You'."] },
  { a: "Ed Sheeran", w: ["Lewis Capaldi", "Sam Smith", "James Blunt"], clues: [
    "This English singer-songwriter is known for using a loop pedal on stage.",
    "His album titles are maths symbols.",
    "His hits include 'Shape of You' and 'Perfect'."] },
  { a: "John Farnham", w: ["Jimmy Barnes", "Daryl Braithwaite", "Glenn Shorrock"], clues: [
    "He started as a teen pop star in late-1960s Australia.",
    "He was lead singer of the Little River Band for a few years.",
    "His 1986 anthem is 'You're the Voice'."] },
  { a: "Madonna", w: ["Cyndi Lauper", "Janet Jackson", "Gwen Stefani"], clues: [
    "She's often called the 'Queen of Pop'.",
    "She starred as Eva Perón in the film 'Evita'.",
    "Her hits include 'Vogue' and 'Material Girl'."] },
  { a: "Ludwig van Beethoven", w: ["Wolfgang Amadeus Mozart", "Franz Schubert", "Johannes Brahms"], clues: [
    "This composer was born in Bonn in 1770.",
    "He kept composing after going deaf.",
    "His Ninth Symphony ends with the 'Ode to Joy'."] },
];
