

export const wedding = {
  groom: "Nishant Gupta",
  bride: "Shalini Gupta",
  groomFirst: "Nishant",
  brideFirst: "Shalini",
  dates: "30 January to 1 February 2027",
  places: "Datia, Madhya Pradesh",
  firstDay: "2027-01-30",
  lastDay: "2027-02-01",
};


const garden = "Veer Singh Garden, Datia";
export const events = [
  { id: "haldi", name: "Haldi", note: "A play of love and colours", day: "30", month: "January", weekday: "Saturday", time: "10 am onwards", place: garden },
  { id: "mamabhaat", name: "Mama Bhaat", day: "30", month: "January", weekday: "Saturday", time: "3 pm onwards", place: garden },
  { id: "sangeet", name: "Sangeet Night", day: "30", month: "January", weekday: "Saturday", time: "6 pm onwards", place: garden },
  { id: "wedding", name: "Engagement & Wedding", day: "31", month: "January", weekday: "Sunday", place: "Gayatri Garden, Datia, MP" },
  { id: "vidai", name: "Vidai", day: "1", month: "February", weekday: "Monday" },
];


const tab = (id, env) => ({ ...events.find((e) => e.id === id), env, folder: events.find((e) => e.id === id).name });
export const functions = [
  tab("haldi", "DRIVE_FOLDER_HALDI"),
  tab("mamabhaat", "DRIVE_FOLDER_MAMABHAAT"),
  tab("sangeet", "DRIVE_FOLDER_SANGEET"),
  tab("wedding", "DRIVE_FOLDER_WEDDING"),
  tab("vidai", "DRIVE_FOLDER_VIDAI"),
];


export const family = [
  { photo: "father", name: "Mr. Vinod kumar gupta", relation: "Bride's Father", art: "elder" },
  { photo: "mother", name: "Mrs. Uma gupta", relation: "Bride's Mother", art: "lady" },
  { photo: "sister", name: "Ms. Ashi gupta", relation: "Bride's Sister", art: "woman" },
  { photo: "didi-jiju", name: "Mr. Mayank Gupta - Mrs. Shivani Gupta", relation: "Bride's Didi-Jiju", art: "lady" },
  { photo: "Tauji-Taiji", name: "Mr. Rakesh gupta - Mrs. Anita gupta", relation: "Bride's Tauji-Taiji", art: "man" },
  { photo: "uncle-aunty", name: "Mr.Manoj gupta - Mrs. Jyoti gupta", relation: "Bride's uncle-aunty", art: "lady" },
  { photo: "elder-brother", name: "Mr. Amit kumar gupta", relation: "Bride's Elder Brother", art: "man" },
  { photo: "bhabhi", name: "Mrs. Anushri gupta", relation: "Bride's Bhabhi", art: "woman" },
  { photo: "brother", name: "Mr. Ayush gupta", relation: "Bride's Younger Brother", art: "man" },
  { photo: "elder-didi-jiju", name: "Mr. Deepak Gupta - Mrs. Neetu Gupta", relation: "Bride's Didi-Jiju", art: "lady" },
  { photo: "younger-sister", name: "Ms. Ayushi gupta", relation: "Bride's Younger Sister", art: "woman" },
];


export const contact = {
  address: "",
  town: "Datia, Madhya Pradesh",
  people: [
    { name: "Bride's Father", phone: "9755657540" },
    // { name: "Bride's Elder Brother", phone: "" },
    // { name: "Bride's Uncle", phone: "" },
  ],
};

export const MAX_UPLOAD = 100;
export const MAX_FILE_MB = 50;
