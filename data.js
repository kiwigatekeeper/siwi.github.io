// Market data by country
const countries = [
{"country": "Argentina", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 125228, "forearm": 166971, "elbow": 6385, "ankle": 20570}},
{"country": "Australia", "prices": {"wrist": null, "elbow": null, "forearm": "Clinic: S$248,44 (Cast21)", "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 117955, "forearm": 157273, "elbow": 8512, "ankle": 25834}},
{"country": "Bahrain", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 5725, "forearm": 7633, "elbow": null, "ankle": null}},
{"country": "Belgium", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$795,21 · 649574 / 649585 (INAMI)", "elbow": null, "forearm": "S$795,21 · 649574 / 649585 (INAMI)", "ankle": "S$1 060,28 · 647010 / 647021 (INAMI)"}, "fractures": {"wrist": 40314, "forearm": 53752, "elbow": 3134, "ankle": 10236}},
{"country": "Brazil", "prices": {"wrist": "Patient: S$45,00 (Fix it 3D)", "elbow": "Patient: S$93,06 (Fix it 3D)", "forearm": "Patient: S$66,94 (Fix it 3D)", "ankle": "Patient: S$60,14 (Fix it 3D)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 927045, "forearm": 1236060, "elbow": 27927, "ankle": 104716}},
{"country": "China", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 4242468, "forearm": 5656624, "elbow": 414975, "ankle": 1190266}},
{"country": "Colombia", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 195969, "forearm": 261292, "elbow": 13397, "ankle": 33035}},
{"country": "Croatia", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 26582, "forearm": 35443, "elbow": 855, "ankle": 3728}},
{"country": "Cyprus", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 4629, "forearm": 6172, "elbow": 346, "ankle": 958}},
{"country": "Czech Republic", "prices": {"wrist": "Patient: S$58,40 (Sporlastic)", "elbow": "Patient: S$237,06 (OPENCAST)", "forearm": "Patient: S$144,55 (OPENCAST)", "ankle": "Patient: S$289,09 (OPENCAST)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 73754, "forearm": 98338, "elbow": 2809, "ankle": 9253}},
{"country": "Denmark", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 20472, "forearm": 27297, "elbow": 1505, "ankle": 4269}},
{"country": "France", "prices": {"wrist": "Unclear: S$118,64 (Generic 3D-printed orthoses)", "elbow": null, "forearm": "Unclear: S$42,37 (Skincasts)", "ankle": null}, "codes": {"wrist": "S$80,00 · LPP 2159526", "elbow": null, "forearm": "S$80,00 · LPP 2159526", "ankle": null}, "fractures": {"wrist": 228671, "forearm": 304894, "elbow": 20750, "ankle": 63085}},
{"country": "Germany", "prices": {"wrist": "Clinic: S$92,24 (OrthoHeal FlexiOH) · Patient: S$119,77 (Sporlastic)", "elbow": null, "forearm": "Clinic: S$82,33 (OrthoHeal FlexiOH) · Patient: S$176,23 (Enovis Exos)", "ankle": "Clinic: S$149,57 (OrthoHeal FlexiOH)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 291000, "forearm": 388000, "elbow": 18991, "ankle": 62417}},
{"country": "Hong Kong", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 22196, "forearm": 29595, "elbow": null, "ankle": null}},
{"country": "India", "prices": {"wrist": null, "elbow": "Clinic: S$126,27 (OrthoHeal FlexiOH)", "forearm": "Clinic: S$147,16 (OrthoHeal FlexiOH)", "ankle": "Clinic: S$132,79 (OrthoHeal FlexiOH)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 4450538, "forearm": 5934050, "elbow": 186572, "ankle": 640815}},
{"country": "Israel", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 31859, "forearm": 42478, "elbow": 4327, "ankle": 5195}},
{"country": "Italy", "prices": {"wrist": null, "elbow": null, "forearm": "Clinic: S$82,33 (OrthoHeal FlexiOH) · Patient: S$451,97 (PlayCast)", "ankle": null}, "codes": {"wrist": "S$487,28 · 06.06.13.009 (SSN)", "elbow": "S$713,69 · 06.06.15.015 (SSN)", "forearm": "S$626,82 · 06.06.12.003 (SSN)", "ankle": "S$692,08 · 06.12.06.003 (SSN)"}, "fractures": {"wrist": 204787, "forearm": 273049, "elbow": 7526, "ankle": 32516}},
{"country": "Japan", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 292371, "forearm": 389828, "elbow": 12619, "ankle": 62015}},
{"country": "Kazakhstan", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 78598, "forearm": 104798, "elbow": 3883, "ankle": 8935}},
{"country": "Kuwait", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 17648, "forearm": 23531, "elbow": 742, "ankle": 2494}},
{"country": "Lithuania", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$87,74 · RT1-9 (VLK)", "elbow": "S$147,99 · RT4 (VLK)", "forearm": "S$87,74 · RT1-9 (VLK)", "ankle": "S$182,52 · KT1 (VLK)"}, "fractures": {"wrist": 20192, "forearm": 26922, "elbow": 543, "ankle": 2714}},
{"country": "Malta", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 1834, "forearm": 2446, "elbow": 103, "ankle": 350}},
{"country": "Mexico", "prices": {"wrist": "Clinic: S$269,36 (OrthoHeal FlexiOH)", "elbow": "Clinic: S$538,72 (OrthoHeal FlexiOH)", "forearm": "Clinic: S$430,98 (OrthoHeal FlexiOH)", "ankle": "Clinic: S$861,95 (OrthoHeal FlexiOH)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 485940, "forearm": 647920, "elbow": 50588, "ankle": 124718}},
{"country": "Mongolia", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 13268, "forearm": 17691, "elbow": 603, "ankle": 1323}},
{"country": "Morocco", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 137544, "forearm": 183392, "elbow": 5062, "ankle": 12508}},
{"country": "Netherlands", "prices": {"wrist": "Patient: S$98,87 (Xpert Handtherapie)", "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 62271, "forearm": 83028, "elbow": 6494, "ankle": 19558}},
{"country": "Oman", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 18416, "forearm": 24554, "elbow": null, "ankle": null}},
{"country": "Palestine", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 19728, "forearm": 26304, "elbow": null, "ankle": 4901}},
{"country": "Poland", "prices": {"wrist": "Patient: S$77,59 (Sporlastic)", "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$237,52 · I.01.01 (NFZ)", "elbow": "S$712,55 · I.02.01 (NFZ)", "forearm": "S$237,52 · I.01.01 (NFZ)", "ankle": "S$316,69 · G.01.01 (NFZ)"}, "fractures": {"wrist": 264475, "forearm": 352633, "elbow": 6921, "ankle": 30871}},
{"country": "Portugal", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 35901, "forearm": 47868, "elbow": 1505, "ankle": 5763}},
{"country": "Qatar", "prices": {"wrist": null, "elbow": null, "forearm": "Patient: S$369,66 (Enovis Exos)", "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 10865, "forearm": 14487, "elbow": null, "ankle": null}},
{"country": "Russia", "prices": {"wrist": "Patient: S$62,80 (Zdravprint)", "elbow": null, "forearm": null, "ankle": "Patient: S$130,32 (Zdravprint)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 1028944, "forearm": 1371926, "elbow": null, "ankle": 131484}},
{"country": "Saudi Arabia", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 121321, "forearm": 161761, "elbow": null, "ankle": null}},
{"country": "Slovakia", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 43828, "forearm": 58437, "elbow": 1226, "ankle": 4877}},
{"country": "South Africa", "prices": {"wrist": null, "elbow": null, "forearm": "Patient: S$220,31 (ActivArmor)", "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": null, "forearm": null, "elbow": null, "ankle": null}},
{"country": "Spain", "prices": {"wrist": "Patient: S$70,61 (FIIXIT (Xkelet technology))", "elbow": null, "forearm": "Patient: S$84,74 (Younext)", "ankle": "Patient: S$211,86 (FIIXIT (Xkelet technology))"}, "codes": {"wrist": "S$238,67 · OSU 000B (SNS)", "elbow": "S$290,64 · OSC 000B (SNS)", "forearm": "S$239,09 · OSA 000B (SNS)", "ankle": null}, "fractures": {"wrist": 164903, "forearm": 219871, "elbow": 11651, "ankle": 31135}},
{"country": "Sri Lanka", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 53552, "forearm": 71403, "elbow": 2799, "ankle": 8764}},
{"country": "Switzerland", "prices": {"wrist": "Patient: S$166,15 (Sporlastic)", "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$918,38 · 2303.022 (SVOT, 2022 tariff)", "elbow": "S$1 014,77 · 2304.023 (SVOT, 2022 tariff)", "forearm": "S$769,54 · 2303.021 (SVOT, 2022 tariff)", "ankle": "S$1 529,54 · 2102.020 (SVOT, 2022 tariff)"}, "fractures": {"wrist": 30531, "forearm": 40708, "elbow": 2540, "ankle": 8157}},
{"country": "Turkey", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$7,01 · OP1143 (SGK)", "elbow": "S$12,37 · OP1150 (SGK)", "forearm": "S$7,01 · OP1143 (SGK)", "ankle": null}, "fractures": {"wrist": 318291, "forearm": 424388, "elbow": 16938, "ankle": 39292}},
{"country": "Ukraine", "prices": {"wrist": "Patient: S$106,69 (Sporlastic)", "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": "S$98,81 · 06 06 12 (MSP)", "elbow": "S$62,24 · 06 06 15 (MSP)", "forearm": "S$63,67 · 06 06 20 (MSP)", "ankle": "S$109,65 · 06 12 06 (MSP)"}, "fractures": {"wrist": 266948, "forearm": 355930, "elbow": null, "ankle": 26255}},
{"country": "United Arab Emirates", "prices": {"wrist": "Distributor: S$32,13 (OrthoHeal FlexiOH)", "elbow": "Distributor: S$67,15 (OPENCAST) · Distributor: S$47,55 (OrthoHeal FlexiOH)", "forearm": "Distributor: S$41,96 (OPENCAST) · Patient: S$347,23 (Enovis Exos) · Distributor: S$32,13 (OrthoHeal FlexiOH)", "ankle": "Distributor: S$69,07 (OPENCAST) · Distributor: S$57,83 (OrthoHeal FlexiOH)"}, "codes": {"wrist": "S$141,10 to S$225,36 · 29075", "elbow": "S$154,96 to S$247,76 · 29065", "forearm": "S$141,10 to S$225,36 · 29075", "ankle": null}, "fractures": {"wrist": 38814, "forearm": 51751, "elbow": 975, "ankle": 4936}},
{"country": "United Kingdom", "prices": {"wrist": null, "elbow": null, "forearm": "Unclear: S$141,24 (CastPrint)", "ankle": "Patient: S$233,05 (CastPrint)"}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 236395, "forearm": 315193, "elbow": 13353, "ankle": 41102}},
{"country": "United States", "prices": {"wrist": "Clinic: S$256,97 (Spentys) · Patient: S$144,57 (Sporlastic)", "elbow": null, "forearm": "Clinic: S$147,79 (OrthoHeal FlexiOH) · Patient: S$512,78 (Cast21)", "ankle": "Clinic: S$321,23 (Spentys)"}, "codes": {"wrist": "S$609,66 · L3906 (Medicare)", "elbow": "S$1 020,81 · L3763 (Medicare)", "forearm": "S$609,66 · L3906 (Medicare)", "ankle": "S$1 035,01 · L2106 (Medicare)"}, "fractures": {"wrist": 789826, "forearm": 1053101, "elbow": 63962, "ankle": 409148}},
{"country": "Venezuela", "prices": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "codes": {"wrist": null, "elbow": null, "forearm": null, "ankle": null}, "fractures": {"wrist": 106001, "forearm": 141334, "elbow": 6590, "ankle": 13861}}
];

// Every competitor price we found: who sells what, where, and for how much (SGD)
const competitorOffers = [
  {
    "competitor": "Cast21",
    "part": "forearm",
    "price": "248,44",
    "type": "clinic",
    "product": "short arm",
    "country": "Australia",
    "priceNumber": 248.44
  },
  {
    "competitor": "Fix it 3D",
    "part": "forearm",
    "price": "66,94",
    "type": "patient",
    "product": "ABPFix forearm-palm orthosis (forearm)",
    "country": "Brazil",
    "priceNumber": 66.94
  },
  {
    "competitor": "Fix it 3D",
    "part": "wrist",
    "price": "45,00",
    "type": "patient",
    "product": "FastFix / PunhoFix wrist",
    "country": "Brazil",
    "priceNumber": 45.0
  },
  {
    "competitor": "Fix it 3D",
    "part": "wrist",
    "price": "54,87",
    "type": "patient",
    "product": "wrist orthosis at licensed clinics",
    "country": "Brazil",
    "priceNumber": 54.87
  },
  {
    "competitor": "Fix it 3D",
    "part": "ankle",
    "price": "60,14",
    "type": "patient",
    "product": "TornoFix ankle orthosis",
    "country": "Brazil",
    "priceNumber": 60.14
  },
  {
    "competitor": "Fix it 3D",
    "part": "ankle",
    "price": "113,92",
    "type": "patient",
    "product": "TzFix ankle-foot orthosis (custom)",
    "country": "Brazil",
    "priceNumber": 113.92
  },
  {
    "competitor": "Fix it 3D",
    "part": "elbow",
    "price": "93,06",
    "type": "patient",
    "product": "AXPFix long-arm orthosis (axilla to palm, includes elbow)",
    "country": "Brazil",
    "priceNumber": 93.06
  },
  {
    "competitor": "OPENCAST",
    "part": "forearm",
    "price": "144,55",
    "type": "patient",
    "product": "OPENCAST (openM, Korea), wrist",
    "country": "Czech Republic",
    "priceNumber": 144.55
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "58,40",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic",
    "country": "Czech Republic",
    "priceNumber": 58.4
  },
  {
    "competitor": "OPENCAST",
    "part": "ankle",
    "price": "289,09",
    "type": "patient",
    "product": "OPENCAST (openM, Korea), leg / ankle (hlezno)",
    "country": "Czech Republic",
    "priceNumber": 289.09
  },
  {
    "competitor": "OPENCAST",
    "part": "elbow",
    "price": "237,06",
    "type": "patient",
    "product": "OPENCAST (openM, Korea), long arm (forearm + elbow)",
    "country": "Czech Republic",
    "priceNumber": 237.06
  },
  {
    "competitor": "Skincasts",
    "part": "forearm",
    "price": "42,37",
    "type": "unclear",
    "product": "3D-printed splint",
    "country": "France",
    "priceNumber": 42.37
  },
  {
    "competitor": "Generic 3D-printed orthoses",
    "part": "wrist",
    "price": "118,64",
    "type": "unclear",
    "product": "3D-printed wrist orthosis (generic, FDM)",
    "country": "France",
    "priceNumber": 118.64
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "82,33",
    "type": "clinic",
    "product": "short arm",
    "country": "Germany",
    "priceNumber": 82.33
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "93,64",
    "type": "clinic",
    "product": "short arm",
    "country": "Germany",
    "priceNumber": 93.64
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "101,17",
    "type": "clinic",
    "product": "short arm promo bundle (S, M, L + free RizyCure light)",
    "country": "Germany",
    "priceNumber": 101.17
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "119,77",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic FX, wrist",
    "country": "Germany",
    "priceNumber": 119.77
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "wrist",
    "price": "108,03",
    "type": "clinic",
    "product": "ulnar gutter (wrist/hand)",
    "country": "Germany",
    "priceNumber": 108.03
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "175,14",
    "type": "clinic",
    "product": "short leg (padded)",
    "country": "Germany",
    "priceNumber": 175.14
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "149,57",
    "type": "clinic",
    "product": "short leg XXS",
    "country": "Germany",
    "priceNumber": 149.57
  },
  {
    "competitor": "Enovis Exos",
    "part": "forearm",
    "price": "176,23",
    "type": "patient",
    "product": "Enovis Exos Manu Advance, short arm (wrist/forearm)",
    "country": "Germany",
    "priceNumber": 176.23
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "wrist",
    "price": "92,24",
    "type": "clinic",
    "product": "radial gutter (wrist/hand)",
    "country": "Germany",
    "priceNumber": 92.24
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "147,16",
    "type": "clinic",
    "product": "short arm",
    "country": "India",
    "priceNumber": 147.16
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "132,79",
    "type": "clinic",
    "product": "short leg XXS",
    "country": "India",
    "priceNumber": 132.79
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "elbow",
    "price": "126,27",
    "type": "clinic",
    "product": "full arm (elbow)",
    "country": "India",
    "priceNumber": 126.27
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "82,33",
    "type": "clinic",
    "product": "short arm",
    "country": "Italy",
    "priceNumber": 82.33
  },
  {
    "competitor": "PlayCast",
    "part": "forearm",
    "price": "451,97",
    "type": "patient",
    "product": "forearm cast",
    "country": "Italy",
    "priceNumber": 451.97
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "430,98",
    "type": "clinic",
    "product": "short arm",
    "country": "Mexico",
    "priceNumber": 430.98
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "wrist",
    "price": "269,36",
    "type": "clinic",
    "product": "thumb spica (wrist + thumb)",
    "country": "Mexico",
    "priceNumber": 269.36
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "861,95",
    "type": "clinic",
    "product": "short leg",
    "country": "Mexico",
    "priceNumber": 861.95
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "elbow",
    "price": "538,72",
    "type": "clinic",
    "product": "full arm (elbow)",
    "country": "Mexico",
    "priceNumber": 538.72
  },
  {
    "competitor": "Xpert Handtherapie",
    "part": "wrist",
    "price": "98,87",
    "type": "patient",
    "product": "3D-printed hand splint",
    "country": "Netherlands",
    "priceNumber": 98.87
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "77,59",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic, wrist",
    "country": "Poland",
    "priceNumber": 77.59
  },
  {
    "competitor": "Enovis Exos",
    "part": "forearm",
    "price": "369,66",
    "type": "patient",
    "product": "short arm fracture brace",
    "country": "Qatar",
    "priceNumber": 369.66
  },
  {
    "competitor": "AS3DM",
    "part": "wrist",
    "price": "14,13",
    "type": "patient",
    "product": "AS3DM wrist immobilisation orthosis",
    "country": "Russia",
    "priceNumber": 14.13
  },
  {
    "competitor": "Zdravprint",
    "part": "wrist",
    "price": "14,13",
    "type": "patient",
    "product": "Zdravprint wrist splint (NNIITO hospital, Nizhny Novgorod)",
    "country": "Russia",
    "priceNumber": 14.13
  },
  {
    "competitor": "Zdravprint",
    "part": "wrist",
    "price": "62,80",
    "type": "patient",
    "product": "Zdravprint wrist orthosis",
    "country": "Russia",
    "priceNumber": 62.8
  },
  {
    "competitor": "Zdravprint",
    "part": "ankle",
    "price": "130,32",
    "type": "patient",
    "product": "ankle orthosis",
    "country": "Russia",
    "priceNumber": 130.32
  },
  {
    "competitor": "ActivArmor",
    "part": "forearm",
    "price": "220,31",
    "type": "patient",
    "product": "ActivArmor Southern Africa",
    "country": "South Africa",
    "priceNumber": 220.31
  },
  {
    "competitor": "Younext",
    "part": "forearm",
    "price": "84,74",
    "type": "patient",
    "product": "Younext (Podoactiva), splint",
    "country": "Spain",
    "priceNumber": 84.74
  },
  {
    "competitor": "Younext",
    "part": "forearm",
    "price": "127,12",
    "type": "patient",
    "product": "Younext (Podoactiva), splint (current price)",
    "country": "Spain",
    "priceNumber": 127.12
  },
  {
    "competitor": "FIIXIT (Xkelet technology)",
    "part": "forearm",
    "price": "254,23",
    "type": "patient",
    "product": "FIIXIT, forearm splint FXT-OSN (forearm)",
    "country": "Spain",
    "priceNumber": 254.23
  },
  {
    "competitor": "FIIXIT (Xkelet technology)",
    "part": "ankle",
    "price": "211,86",
    "type": "patient",
    "product": "FIIXIT, ankle immobilisation splint (FXT-OIC / FXT-OIL)",
    "country": "Spain",
    "priceNumber": 211.86
  },
  {
    "competitor": "Xkelet",
    "part": "forearm",
    "price": "536,71",
    "type": "unclear",
    "product": "upper-limb splint",
    "country": "Spain",
    "priceNumber": 536.71
  },
  {
    "competitor": "FIIXIT (Xkelet technology)",
    "part": "wrist",
    "price": "70,61",
    "type": "patient",
    "product": "FIIXIT off-the-shelf 3D wrist brace (S/M/L, Amazon.es)",
    "country": "Spain",
    "priceNumber": 70.61
  },
  {
    "competitor": "FIIXIT (Xkelet technology)",
    "part": "wrist",
    "price": "141,24",
    "type": "patient",
    "product": "FIIXIT Orthotic Lab, upper-limb splint",
    "country": "Spain",
    "priceNumber": 141.24
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "166,15",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic P, wrist + thumb",
    "country": "Switzerland",
    "priceNumber": 166.15
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "106,69",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic, wrist",
    "country": "Ukraine",
    "priceNumber": 106.69
  },
  {
    "competitor": "Enovis Exos",
    "part": "forearm",
    "price": "347,23",
    "type": "patient",
    "product": "short arm fracture brace",
    "country": "United Arab Emirates",
    "priceNumber": 347.23
  },
  {
    "competitor": "OPENCAST",
    "part": "forearm",
    "price": "41,96",
    "type": "distributor",
    "product": "OPENCAST short arm, size S, 0–299 units (300–999: S$39,00, 1000+: S$36,30)",
    "country": "United Arab Emirates",
    "priceNumber": 41.96
  },
  {
    "competitor": "OPENCAST",
    "part": "forearm",
    "price": "44,91",
    "type": "distributor",
    "product": "OPENCAST short arm, size M, 0–299 units (300–999: S$41,70, 1000+: S$39,13)",
    "country": "United Arab Emirates",
    "priceNumber": 44.91
  },
  {
    "competitor": "OPENCAST",
    "part": "forearm",
    "price": "53,65",
    "type": "distributor",
    "product": "OPENCAST short arm, size L, 0–299 units (300–999: S$50,05, 1000+: S$46,71)",
    "country": "United Arab Emirates",
    "priceNumber": 53.65
  },
  {
    "competitor": "OPENCAST",
    "part": "elbow",
    "price": "67,15",
    "type": "distributor",
    "product": "OPENCAST long arm (forearm + elbow), size S, 0–299 units (300–999: S$62,39, 1000+: S$58,41)",
    "country": "United Arab Emirates",
    "priceNumber": 67.15
  },
  {
    "competitor": "OPENCAST",
    "part": "elbow",
    "price": "74,09",
    "type": "distributor",
    "product": "OPENCAST long arm (forearm + elbow), size M, 0–299 units (300–999: S$68,82, 1000+: S$64,45)",
    "country": "United Arab Emirates",
    "priceNumber": 74.09
  },
  {
    "competitor": "OPENCAST",
    "part": "elbow",
    "price": "84,75",
    "type": "distributor",
    "product": "OPENCAST long arm (forearm + elbow), size L, 0–299 units (300–999: S$76,53, 1000+: S$71,39)",
    "country": "United Arab Emirates",
    "priceNumber": 84.75
  },
  {
    "competitor": "OPENCAST",
    "part": "ankle",
    "price": "69,07",
    "type": "distributor",
    "product": "OPENCAST short leg, size S, 0–299 units (300–999: S$64,19, 1000+: S$60,08)",
    "country": "United Arab Emirates",
    "priceNumber": 69.07
  },
  {
    "competitor": "OPENCAST",
    "part": "ankle",
    "price": "75,50",
    "type": "distributor",
    "product": "OPENCAST short leg, size M, 0–299 units (300–999: S$70,23, 1000+: S$65,73)",
    "country": "United Arab Emirates",
    "priceNumber": 75.5
  },
  {
    "competitor": "OPENCAST",
    "part": "ankle",
    "price": "83,47",
    "type": "distributor",
    "product": "OPENCAST short leg, size L, 0–299 units (300–999: S$77,43, 1000+: S$72,67)",
    "country": "United Arab Emirates",
    "priceNumber": 83.47
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "32,13",
    "type": "distributor",
    "product": "short arm, all sizes (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 32.13
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "wrist",
    "price": "32,13",
    "type": "distributor",
    "product": "radial gutter, ulnar gutter or long thumb spica, all sizes (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 32.13
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "elbow",
    "price": "47,55",
    "type": "distributor",
    "product": "full arm, sizes 2XS to S (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 47.55
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "elbow",
    "price": "56,54",
    "type": "distributor",
    "product": "full arm, sizes M to L (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 56.54
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "57,83",
    "type": "distributor",
    "product": "short leg, sizes 2XS to M (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 57.83
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "ankle",
    "price": "64,25",
    "type": "distributor",
    "product": "short leg, sizes L to XL (2026 sample price list, ex-works India)",
    "country": "United Arab Emirates",
    "priceNumber": 64.25
  },
  {
    "competitor": "CastPrint",
    "part": "ankle",
    "price": "233,05",
    "type": "patient",
    "product": "ankle cast",
    "country": "United Kingdom",
    "priceNumber": 233.05
  },
  {
    "competitor": "CastPrint",
    "part": "forearm",
    "price": "141,24",
    "type": "unclear",
    "product": "CastPrint",
    "country": "United Kingdom",
    "priceNumber": 141.24
  },
  {
    "competitor": "OrthoHeal FlexiOH",
    "part": "forearm",
    "price": "147,79",
    "type": "clinic",
    "product": "short arm",
    "country": "United States",
    "priceNumber": 147.79
  },
  {
    "competitor": "Xkelet",
    "part": "forearm",
    "price": "257,03",
    "type": "unclear",
    "product": "Xkelet (via Exiom), custom cast",
    "country": "United States",
    "priceNumber": 257.03
  },
  {
    "competitor": "Cast21",
    "part": "forearm",
    "price": "512,78",
    "type": "patient",
    "product": "short arm (Elevated Health clinic)",
    "country": "United States",
    "priceNumber": 512.78
  },
  {
    "competitor": "Sporlastic",
    "part": "wrist",
    "price": "144,57",
    "type": "patient",
    "product": "Sporlastic Manu-Cast Organic, wrist",
    "country": "United States",
    "priceNumber": 144.57
  },
  {
    "competitor": "Spentys",
    "part": "wrist",
    "price": "256,97",
    "type": "clinic",
    "product": "wrist-hand orthosis",
    "country": "United States",
    "priceNumber": 256.97
  },
  {
    "competitor": "ActivArmor",
    "part": "wrist",
    "price": "653,61",
    "type": "clinic",
    "product": "wrist-hand cast",
    "country": "United States",
    "priceNumber": 653.61
  },
  {
    "competitor": "ActivArmor",
    "part": "ankle",
    "price": "1 670,33",
    "type": "clinic",
    "product": "ankle-foot cast (non-weight-bearing)",
    "country": "United States",
    "priceNumber": 1670.33
  },
  {
    "competitor": "ActivArmor",
    "part": "ankle",
    "price": "2 490,72",
    "type": "clinic",
    "product": "ankle-foot walking boot (weight-bearing)",
    "country": "United States",
    "priceNumber": 2490.72
  },
  {
    "competitor": "Spentys",
    "part": "ankle",
    "price": "321,23",
    "type": "clinic",
    "product": "ankle-foot walking boot (weight-bearing)",
    "country": "United States",
    "priceNumber": 321.23
  }
];
