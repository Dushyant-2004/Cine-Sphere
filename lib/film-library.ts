import type { Movie } from "./catalog";

// Stills, posters, and film metadata come from each title's movies.disney.com page.
const titles = [
  {
    "id": "avengers-doomsday",
    "title": "Avengers: Doomsday",
    "genre": "Superhero",
    "minutes": 150,
    "rating": "PG-13",
    "cast": "Robert Downey Jr., Chris Hemsworth",
    "synopsis": "Heroes from three universes face Doctor Doom as their worlds collide.",
    "hero": "pp_avengersdoomsday_marvel_banner_desktop_3c5198a2.jpeg",
    "poster": "p_disneymovies_avengers_doomsday_final_poster_6418ce17.jpeg"
  },
  {
    "id": "avengers-infinity-war",
    "title": "Avengers: Infinity War",
    "genre": "Superhero",
    "minutes": 149,
    "rating": "PG-13",
    "cast": "Josh Brolin, Zoe Saldaña",
    "synopsis": "Across Earth and space, unlikely allies race Thanos to the last Infinity Stones.",
    "hero": "pp_avengersinfinitywar_herobanner_19871_bd17a892.jpeg",
    "poster": "p_avengersinfinitywar_19871_cb171514.jpeg"
  },
  {
    "id": "avengers-endgame",
    "title": "Avengers: Endgame",
    "genre": "Superhero",
    "minutes": 181,
    "rating": "PG-13",
    "cast": "Robert Downey Jr., Chris Evans",
    "synopsis": "The surviving Avengers piece together one last chance to bring back the people they lost.",
    "hero": "h_avengersendgame_19751_b8067b68.jpeg",
    "poster": "p_avengersendgame_19751_e14a0104.jpeg"
  },
  {
    "id": "black-panther",
    "title": "Black Panther",
    "genre": "Superhero",
    "minutes": 134,
    "rating": "PG-13",
    "cast": "Chadwick Boseman, Michael B. Jordan",
    "synopsis": "A new king returns to Wakanda and meets a challenger with a claim on its future.",
    "hero": "h_blackpanther_19754_2f6270c7.jpeg",
    "poster": "p_blackpanther_19754_4ac13f07.jpeg"
  },
  {
    "id": "doctor-strange",
    "title": "Doctor Strange",
    "genre": "Fantasy",
    "minutes": 115,
    "rating": "PG-13",
    "cast": "Benedict Cumberbatch, Tilda Swinton",
    "synopsis": "An injured surgeon follows a lead to Kathmandu and discovers a hidden world of sorcery.",
    "hero": "h_doctorstrange_19918_5a373d3f.jpeg",
    "poster": "p_doctorstrange_19918_516f94d3.jpeg"
  },
  {
    "id": "guardians-of-the-galaxy",
    "title": "Guardians of the Galaxy",
    "genre": "Sci-Fi",
    "minutes": 121,
    "rating": "PG-13",
    "cast": "Chris Pratt, Zoe Saldaña",
    "synopsis": "A stolen orb brings a thief, an assassin and three dangerous strangers into the same orbit.",
    "hero": "pp_guardiansofthegalaxy_herobanner_21001_a2ae721e.jpeg",
    "poster": "p_guardiansofthegalaxy_21001_0bc56a15.jpeg"
  },
  {
    "id": "coco",
    "title": "Coco",
    "genre": "Fantasy",
    "minutes": 105,
    "rating": "PG",
    "cast": "Anthony Gonzalez, Gael García Bernal",
    "synopsis": "A young guitarist visits the Land of the Dead to uncover a secret in his family's musical past.",
    "hero": "image_6da7b6e8.jpeg",
    "poster": "p_coco_19736_fd5fa537.jpeg"
  },
  {
    "id": "ratatouille",
    "title": "Ratatouille",
    "genre": "Comedy",
    "minutes": 111,
    "rating": "G",
    "cast": "Patton Oswalt, Lou Romano",
    "synopsis": "A rat with an exceptional palate finds an unlikely partner in a Paris kitchen.",
    "hero": "pp_ratatouille_herobanner_19736_2190749d.jpeg",
    "poster": "p_ratatouille_19736_0814231f.jpeg"
  },
  {
    "id": "wall-e",
    "title": "WALL·E",
    "genre": "Sci-Fi",
    "minutes": 98,
    "rating": "G",
    "cast": "Ben Burtt, Elissa Knight",
    "synopsis": "A trash-compacting robot leaves his quiet post on Earth to follow a visitor into space.",
    "hero": "h_walle_19753_b0861801.jpeg",
    "poster": "p_walle_19753_69f7ff00.jpeg"
  },
  {
    "id": "the-incredibles",
    "title": "The Incredibles",
    "genre": "Superhero",
    "minutes": 115,
    "rating": "PG",
    "cast": "Craig T. Nelson, Holly Hunter",
    "synopsis": "A retired superhero accepts a secret assignment that draws his whole family back into action.",
    "hero": "h_theincredibles_19751_493aad32.jpeg",
    "poster": "p_theincredibles_19751_52f1f47a.jpeg"
  },
  {
    "id": "finding-nemo",
    "title": "Finding Nemo",
    "genre": "Adventure",
    "minutes": 100,
    "rating": "G",
    "cast": "Albert Brooks, Ellen DeGeneres",
    "synopsis": "A cautious clownfish crosses the ocean with a forgetful companion to find his missing son.",
    "hero": "pp_findingnemo_herobanner_19752_eb5648d2.jpeg",
    "poster": "p_findingnemo_19752_05271d3f.jpeg"
  },
  {
    "id": "big-hero-6",
    "title": "Big Hero 6",
    "genre": "Superhero",
    "minutes": 102,
    "rating": "PG",
    "cast": "Ryan Potter, Scott Adsit",
    "synopsis": "A young inventor and a medical robot investigate a masked figure in San Fransokyo.",
    "hero": "h_bighero6_19753_bc380f9f.jpeg",
    "poster": "p_bighero6_19753_20bd6206.jpeg"
  },
  {
    "id": "moana",
    "title": "Moana",
    "genre": "Adventure",
    "minutes": 107,
    "rating": "PG",
    "cast": "Auliʻi Cravalho, Dwayne Johnson",
    "synopsis": "An islander sets sail to find a wayward demigod and restore life to her home.",
    "hero": "pp_moana_herobanner_20530_13033e09.jpeg",
    "poster": "p_moana_20530_214883e3.jpeg"
  },
  {
    "id": "zootopia",
    "title": "Zootopia",
    "genre": "Mystery",
    "minutes": 108,
    "rating": "PG",
    "cast": "Ginnifer Goodwin, Jason Bateman",
    "synopsis": "A rookie rabbit officer teams with a fox to crack her first missing-mammal case.",
    "hero": "pp_zootopia_herobanner_19736_65e255b5.jpeg",
    "poster": "p_disneymovies_zootopia_poster_v2_a1e31204.jpeg"
  },
  {
    "id": "inside-out",
    "title": "Inside Out",
    "genre": "Comedy",
    "minutes": 95,
    "rating": "PG",
    "cast": "Amy Poehler, Phyllis Smith",
    "synopsis": "A family's move sends Joy and Sadness on a journey through a young girl's memories.",
    "hero": "h_insideout_19751_b7afa4f9.jpeg",
    "poster": "p_insideout_19751_af12286c.jpeg"
  },
  {
    "id": "soul",
    "title": "Soul",
    "genre": "Drama",
    "minutes": 100,
    "rating": "PG",
    "cast": "Jamie Foxx, Tina Fey",
    "synopsis": "On the brink of a dream gig, a jazz pianist finds himself mentoring a soul who's never lived.",
    "hero": "pp_soul_herobanner_20901_3ec716f8.jpeg",
    "poster": "p_soul_disneyplus_v2_20907_764da65d.jpeg"
  }
];

const cdn = "https://lumiere-a.akamaihd.net/v1/images/";

const galleries: Record<string, string[]> = {
  "avengers-doomsday": [
    "g_disneymovies_avengersdoomsday_dr_doom_6cc246af.jpeg",
    "g_disneymovies_avengers_doomsday_16_b40acf56.jpeg"
  ],
  "black-panther": [
    "g_blackpanther_01_68bbfb0f.jpeg",
    "g_blackpanther_02_e99059b8.jpeg"
  ],
  "wall-e": [
    "open-uri20150608-27674-1s04yl0_1745d202.jpeg",
    "gallery_walle__0011_12_72bf2194.jpeg"
  ],
  "the-incredibles": [
    "open-uri20150608-27674-1lsfvvq_a4183d46.jpeg",
    "open-uri20150608-27674-jbvk2d_3053787f.jpeg"
  ],
  "finding-nemo": [
    "open-uri20150608-27674-g4yosh_2f62d739.jpeg",
    "open-uri20150608-27674-18vqsrd_562644fe.jpeg"
  ],
  "big-hero-6": [
    "character_bighero6_baymax_5aa2754b_14cc5b05.jpeg",
    "open-uri20150608-27674-wz1zmk_d5f15927.jpeg"
  ],
  "inside-out": [
    "open-uri20150608-27674-tmdzi9_37ae98b2.jpeg",
    "image_c6cf9f34.jpeg"
  ],
  "soul": [
    "g_soul_galleryimages_joe_20553_87bc6968.jpeg",
    "g_soul_galleryimages_dorothea_20553_d198634d.jpeg"
  ],
  "avengers-endgame": [
    "g_avengersendgame_06_17734_c39369b6.jpeg",
    "g_avengersendgame_08_17734_3fc6fbb0.jpeg"
  ],
  "avengers-infinity-war": [
    "g_avengers_infinitywar_01_37a8c538.jpeg",
    "g_avengers_infinitywar_06_8355f3d7.jpeg"
  ],
  "doctor-strange": [
    "g_doctorstrange_14_363ae0ab.jpeg",
    "g_doctorstrange_01_7a3bc057.jpeg"
  ],
  "guardians-of-the-galaxy": [
    "open-uri20150608-27674-24j22c_4d0ba6c7.jpeg",
    "open-uri20150608-27674-18t2mx6_dfde54ac.jpeg"
  ]
};

export const libraryMovies: Movie[] = titles.map(film => ({
  id: film.id, title: film.title, minutes: film.minutes, cast: film.cast, genre: film.genre,
  synopsis: film.synopsis, rating: film.rating, art: film.id, language: "English", active: true, status: "Film library",
}));

export const filmImages: Record<string, {hero: string; poster: string; stills: string[]}> =
  Object.fromEntries(titles.map(film => [film.id, {
    hero: cdn + film.hero + "?width=1600",
    poster: cdn + film.poster + "?width=500",
    stills: (galleries[film.id] ?? []).map(file => cdn + file + "?width=1600"),
  }]));
